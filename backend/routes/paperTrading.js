const express = require("express");
const mongoose = require("mongoose");
const { randomUUID } = require("node:crypto");
const { UsersModel } = require("../model/UsersModels");
const { HoldingsModel } = require("../model/HoldingsModels");
const { PositionsModel } = require("../model/PositionsModels");
const { OrdersModel } = require("../model/OrdersModels");
const MarketQuotes = require("../model/MarketQuotesModel");
const { instruments } = require("../paperInstruments");
const {
  marketSession, advanceMarket, changePercent, percent, previewSession, toQuote,
} = require("../marketSimulator");
const { maximumBalancePaise } = require("../paperFunds");

const router = express.Router();
const referencePattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const supportedSymbols = new Set(instruments.map((stock) => stock.name));

const quoteFields = "pricePaise previousClosePaise previousTickPaise openingPricePaise sessionDate updatedAt";

async function readQuotes(session = null) {
  const stocks = await MarketQuotes.find({}, quoteFields).session(session).lean();
  return new Map(stocks.map((stock) => [stock._id, stock]));
}

function costBasis(holding) {
  return holding.costBasisPaise ?? Math.round(holding.qty * holding.avg * 100);
}

function markHolding(holding, quotes) {
  const stock = quotes.get(holding.name);
  if (!stock || holding.qty <= 0) return holding;
  const price = stock.pricePaise / 100;
  const cost = costBasis(holding);
  const performance = cost > 0 ? ((stock.pricePaise * holding.qty - cost) / cost) * 100 : 0;
  const change = changePercent(stock);
  return {
    ...holding, price, net: percent(performance), day: percent(change), isLoss: change < 0,
    tickChange: stock.pricePaise - (stock.previousTickPaise ?? stock.previousClosePaise),
  };
}

router.get("/instruments", async (_req, res) => {
  const market = marketSession();
  const quotes = await readQuotes();
  res.json(instruments.map(({ name }) => toQuote(quotes.get(name), market.isOpen)));
});

router.get("/instruments/:symbol/history", async (req, res) => {
  if (!supportedSymbols.has(req.params.symbol)) return res.status(404).json({ message: "Instrument not found." });
  const stock = await MarketQuotes.findById(req.params.symbol, `${quoteFields} history`).lean();
  if (!stock) return res.status(404).json({ message: "Instrument not found." });
  const sessionPoints = new Map();
  for (const point of stock.history) {
    const { date } = marketSession(point.at);
    if (!sessionPoints.has(date)) sessionPoints.set(date, []);
    sessionPoints.get(date).push({ at: point.at, price: point.pricePaise / 100 });
  }
  const sessions = [...sessionPoints.keys()].reverse().slice(0, 5);
  const requested = req.query.date;
  const parsed = typeof requested === "string" && /^\d{4}-\d{2}-\d{2}$/.test(requested)
    ? new Date(`${requested}T00:00:00Z`) : null;
  if (requested !== undefined && (!parsed || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== requested)) {
    return res.status(400).json({ message: "Choose a valid trading date." });
  }
  const market = marketSession();
  const date = requested ?? sessions[0] ?? null;
  const recorded = sessionPoints.get(date);
  const preview = date === market.previousDate && !recorded;
  const referenceClose = stock.sessionDate === market.date ? stock.previousClosePaise : stock.pricePaise;
  const points = preview ? previewSession(stock._id, date, referenceClose) : recorded ?? [];
  res.json({ date, previousDate: market.previousDate, sessions, points, preview });
});

router.get("/allHoldings", async (req, res) => {
  const [holdings, quotes] = await Promise.all([
    HoldingsModel.find({ userId: req.user.id, qty: { $gt: 0 } }).lean(),
    readQuotes(),
  ]);
  res.json(holdings.map((holding) => markHolding(holding, quotes)));
});

router.get("/allPositions", async (req, res) => {
  const userId = req.user.id;
  // Read the position and its fills from the same snapshot so a concurrent trade can't split them.
  const positions = await mongoose.connection.transaction(async (session) => {
    const quotes = await readQuotes(session);
    const holdings = await HoldingsModel.find({ userId, qty: { $gt: 0 } }).session(session).lean();
    const stored = await PositionsModel.find({ userId }).session(session).lean();
    const fills = await OrdersModel.aggregate([
      { $match: { userId: req.user._id, filled: true } },
      {
        $group: {
          _id: "$name",
          bought: { $sum: { $cond: [{ $eq: ["$mode", "BUY"] }, "$qty", 0] } },
          sold: { $sum: { $cond: [{ $eq: ["$mode", "SELL"] }, "$qty", 0] } },
          realizedPaise: { $sum: "$realizedPaise" },
        },
      },
      { $sort: { _id: 1 } },
    ]).session(session);

    const traded = new Set(fills.map((fill) => fill._id));
    const open = new Map(holdings.map((holding) => [holding.name, holding]));
    const existing = new Set(stored.map((position) => position.name));
    return [
      ...fills.map(({ _id: name, bought, sold, realizedPaise }) => {
        const holding = open.get(name);
        const marked = holding && markHolding(holding, quotes);
        const stock = quotes.get(name);
        return {
          _id: name, name, product: "CNC", qty: holding?.qty ?? 0, bought, sold,
          avg: holding?.avg ?? null,
          price: marked?.price ?? (stock ? stock.pricePaise / 100 : null),
          tickChange: marked?.tickChange ?? 0,
          day: marked?.day ?? (stock ? percent(changePercent(stock)) : null),
          unrealizedProfit: holding ? (Math.round(marked.price * 100) * holding.qty - costBasis(holding)) / 100 : 0,
          realizedProfit: realizedPaise / 100,
        };
      }),
      ...stored.filter((position) => !traded.has(position.name)).map((position) => markHolding(position, quotes)),
      ...holdings.filter((holding) => !traded.has(holding.name) && !existing.has(holding.name))
        .map((holding) => markHolding(holding, quotes)),
    ];
  }, { readConcern: { level: "snapshot" } });
  res.json(positions);
});

router.get("/orders", async (req, res) => {
  const query = OrdersModel.find({ userId: req.user.id })
    .select("name qty price mode status rejectionReason filled createdAt")
    .sort({ _id: -1 });
  const limit = Number(req.query.limit);
  if (Number.isSafeInteger(limit) && limit > 0) query.limit(Math.min(limit, 100));
  res.json(await query);
});

class TradeError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function executeOrder({ userId, name: symbol, qty: quantity, mode }, stock, session) {
  const buying = mode === "BUY";
  const tradeValue = quantity * stock.pricePaise;
  if (!Number.isSafeInteger(tradeValue) || tradeValue > maximumBalancePaise) {
    throw new TradeError(422, "The order exceeds the maximum order value.");
  }
  const price = stock.pricePaise / 100;
  const change = changePercent(stock);

  const user = await UsersModel.findById(userId).select("paperFunds.balancePaise").session(session).lean();
  if (!user) throw new TradeError(401, "Account not found.");
  const cash = user.paperFunds?.balancePaise ?? 0;
  const nextCash = cash + (buying ? -tradeValue : tradeValue);
  if (nextCash < 0) throw new TradeError(422, "Your available balance is insufficient for this buy order.");
  if (nextCash > maximumBalancePaise) throw new TradeError(422, "The sale proceeds would exceed your account balance limit.");

  const matching = await HoldingsModel.find({ userId, name: symbol, qty: { $gt: 0 } })
    .sort({ _id: 1 }).session(session).lean();
  const owned = matching.reduce((sum, holding) => sum + holding.qty, 0);
  const existingCost = matching.reduce((sum, holding) => sum + costBasis(holding), 0);
  if (!Number.isSafeInteger(owned) || !Number.isSafeInteger(existingCost) || existingCost < 0) {
    throw new TradeError(422, "The existing holding has an invalid quantity or cost.");
  }
  if (!buying && quantity > owned) {
    throw new TradeError(422, `Insufficient shares for this sell order. Your available quantity for ${symbol} is ${owned}.`);
  }

  const nextQuantity = owned + (buying ? quantity : -quantity);
  const soldCost = buying ? 0 : Number(
    (BigInt(existingCost) * BigInt(quantity) + BigInt(owned) / 2n) / BigInt(owned)
  );
  const nextCost = buying ? existingCost + tradeValue : existingCost - soldCost;
  if (!Number.isSafeInteger(nextQuantity) || !Number.isSafeInteger(nextCost)) {
    throw new TradeError(422, "This buy exceeds the holding limit.");
  }

  await UsersModel.updateOne(
    { _id: userId },
    { $set: { "paperFunds.balancePaise": nextCash }, $inc: { "paperFunds.version": 1 } },
    { session }
  );

  const [first, ...duplicates] = matching;
  if (nextQuantity === 0) {
    await HoldingsModel.deleteMany({ _id: { $in: matching.map((holding) => holding._id) } }, { session });
  } else {
    const holding = {
      userId, name: symbol, qty: nextQuantity, avg: nextCost / nextQuantity / 100, price,
      costBasisPaise: nextCost, day: percent(change), isLoss: change < 0,
    };
    if (first) {
      await HoldingsModel.updateOne({ _id: first._id }, { $set: holding }, { session });
      if (duplicates.length) {
        await HoldingsModel.deleteMany({ _id: { $in: duplicates.map((duplicate) => duplicate._id) } }, { session });
      }
    } else {
      await HoldingsModel.create([holding], { session });
    }
  }
  return { status: "Executed", filled: true, price, realizedPaise: buying ? 0 : tradeValue - soldCost };
}

async function fillOrder(order, stock, session) {
  try {
    return await executeOrder(order, stock, session);
  } catch (error) {
    if (!(error instanceof TradeError)) throw error;
    return { status: "Rejected", filled: false, rejectionReason: error.message };
  }
}

router.post("/newOrder", async (req, res) => {
  const { name, qty, mode, expectedPricePaise, clientOrderId = randomUUID() } = req.body || {};
  const quantity = typeof qty === "number" || typeof qty === "string" ? Number(qty) : NaN;
  const symbol = typeof name === "string" ? name.trim().toUpperCase() : "";

  if (!supportedSymbols.has(symbol) || !["BUY", "SELL"].includes(mode) ||
      !Number.isSafeInteger(quantity) || quantity < 1 ||
      (expectedPricePaise !== undefined && (!Number.isSafeInteger(expectedPricePaise) || expectedPricePaise < 1))) {
    return res.status(400).json({ message: "Choose a valid instrument, side, and whole-share quantity." });
  }
  if (typeof clientOrderId !== "string" || !referencePattern.test(clientOrderId)) {
    return res.status(400).json({ message: "Invalid order reference." });
  }

  const { id: userId } = req.user;
  const filter = { userId, clientOrderId };
  const orderDetails = { ...filter, name: symbol, qty: quantity, mode };
  const response = (order) => {
    if ((!order.status && !order.filled) || order.name !== symbol || order.mode !== mode || order.qty !== quantity) {
      throw new TradeError(409, "This order reference is already in use.");
    }
    return {
      id: order._id, name: order.name, qty: order.qty, price: order.price, mode: order.mode,
      status: order.status ?? "Executed", rejectionReason: order.rejectionReason,
    };
  };

  try {
    // At the opening boundary a request can arrive ahead of the market timer.
    const market = marketSession();
    if (market.isOpen && !await MarketQuotes.exists({ _id: symbol, sessionDate: market.date })) {
      await advanceMarket();
    }

    let saved;
    try {
      saved = await mongoose.connection.transaction(async (session) => {
        const previous = await OrdersModel.findOne(filter).session(session).lean();
        if (previous) return previous;

        const stock = await MarketQuotes.findById(symbol, quoteFields).session(session).lean();
        if (!stock) throw new TradeError(503, "The simulated quote is temporarily unavailable. Try again shortly.");
        const market = marketSession();
        const ready = market.isOpen && stock.sessionDate === market.date;
        if (ready && expectedPricePaise !== undefined && expectedPricePaise !== stock.pricePaise) {
          throw new TradeError(409, "The simulated price has changed. Review the updated quote before submitting your order again.");
        }
        if (quantity * stock.pricePaise > maximumBalancePaise) {
          throw new TradeError(400, "The order exceeds the maximum order value.");
        }

        const order = {
          ...orderDetails, price: stock.pricePaise / 100, createdAt: new Date(),
          status: "Pending", filled: false,
        };
        const fill = ready ? await fillOrder(order, stock, session) : {};
        const [created] = await OrdersModel.create([{ ...order, ...fill }], { session });
        return created;
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      saved = await OrdersModel.findOne(filter).lean();
      if (!saved) throw error;
    }
    res.json(response(saved));
  } catch (error) {
    if (error instanceof TradeError) return res.status(error.status).json({ message: error.message });
    throw error;
  }
});

router.post("/orders/:id/cancel", async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid order ID." });
  }
  const filter = { _id: req.params.id, userId: req.user.id };
  const order = await OrdersModel.findOneAndUpdate(
    { ...filter, status: "Pending" },
    { $set: { status: "Cancelled" } },
    { returnDocument: "after" },
  ).lean();
  if (order) return res.json({ status: order.status });
  const saved = await OrdersModel.findOne(filter, "status").lean();
  if (saved?.status === "Cancelled") return res.json({ status: saved.status });
  if (!saved) return res.status(404).json({ message: "Order not found." });
  res.status(409).json({ message: "Only pending orders can be cancelled." });
});

async function processPendingOrders() {
  if (!marketSession().isOpen) return;
  const pending = await OrdersModel.find({ status: "Pending" }, "_id").sort({ _id: 1 }).limit(100).lean();
  for (const { _id } of pending) {
    if (!marketSession().isOpen) return;
    const filter = { _id, status: "Pending" };
    await mongoose.connection.transaction(async (session) => {
      const order = await OrdersModel.findOne(filter).session(session).lean();
      if (!order) return;
      const stock = await MarketQuotes.findById(order.name, quoteFields).session(session).lean();
      const market = marketSession();
      if (!market.isOpen || stock?.sessionDate !== market.date) return;

      const fill = await fillOrder(order, stock, session);
      await OrdersModel.updateOne(filter, { $set: fill }, { session });
    });
  }
}

function startPendingOrders() {
  let running = false;
  const refresh = async () => {
    if (running) return;
    running = true;
    try {
      await processPendingOrders();
    } catch (error) {
      console.error("Pending order processing failed:", error.name);
    } finally {
      running = false;
    }
  };
  void refresh();
  const timer = setInterval(refresh, 5_000);
  timer.unref();
}

module.exports = { router, startPendingOrders };
