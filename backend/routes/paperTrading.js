const express = require("express");
const mongoose = require("mongoose");
const { randomUUID } = require("node:crypto");
const { UsersModel } = require("../model/UsersModels");
const { HoldingsModel } = require("../model/HoldingsModels");
const { PositionsModel } = require("../model/PositionsModels");
const { OrdersModel } = require("../model/OrdersModels");
const { instruments, quotes, percent, toQuote, sessionPrices } = require("../paperInstruments");
const { maximumBalancePaise } = require("../paperFunds");

const router = express.Router();
const referencePattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

function costBasis(holding) {
  return holding.costBasisPaise ?? Math.round(holding.qty * holding.avg * 100);
}

function markHolding(holding) {
  const stock = quotes.get(holding.name);
  if (!stock || holding.qty <= 0) return holding;
  const price = stock.pricePaise / 100;
  const cost = costBasis(holding);
  const performance = cost > 0 ? ((stock.pricePaise * holding.qty - cost) / cost) * 100 : 0;
  return { ...holding, price, net: percent(performance), day: percent(stock.change), isLoss: stock.change < 0 };
}

router.get("/instruments", (_req, res) => res.json(instruments.map(toQuote)));

router.get("/instruments/:symbol/history", (req, res) => {
  const stock = quotes.get(req.params.symbol);
  if (!stock) return res.status(404).json({ message: "Instrument not found." });
  res.json(sessionPrices(stock));
});

router.get("/allHoldings", async (req, res) => {
  const holdings = await HoldingsModel.find({ userId: req.user.id, qty: { $gt: 0 } }).lean();
  res.json(holdings.map(markHolding));
});

router.get("/allPositions", async (req, res) => {
  const userId = req.user.id;
  // Read the position and its fills from the same snapshot so a concurrent trade can't split them.
  const positions = await mongoose.connection.transaction(async (session) => {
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
        const marked = holding && markHolding(holding);
        const stock = quotes.get(name);
        return {
          _id: name, name, product: "CNC", qty: holding?.qty ?? 0, bought, sold,
          avg: holding?.avg ?? null,
          price: marked?.price ?? (stock ? stock.pricePaise / 100 : null),
          day: marked?.day ?? (stock ? percent(stock.change) : null),
          unrealizedProfit: holding ? (Math.round(marked.price * 100) * holding.qty - costBasis(holding)) / 100 : 0,
          realizedProfit: realizedPaise / 100,
        };
      }),
      ...stored.filter((position) => !traded.has(position.name)),
      ...holdings.filter((holding) => !traded.has(holding.name) && !existing.has(holding.name)).map(markHolding),
    ];
  }, { readConcern: { level: "snapshot" } });
  res.json(positions);
});

router.get("/orders", async (req, res) => {
  const query = OrdersModel.find({ userId: req.user.id })
    .select("name qty price mode filled createdAt")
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

router.post("/newOrder", async (req, res) => {
  const { name, qty, mode, clientOrderId = randomUUID() } = req.body || {};
  const quantity = typeof qty === "number" || typeof qty === "string" ? Number(qty) : NaN;
  const stock = typeof name === "string" ? quotes.get(name.trim().toUpperCase()) : undefined;
  const tradeValue = quantity * stock?.pricePaise;

  if (!stock || !["BUY", "SELL"].includes(mode) || !Number.isSafeInteger(quantity) || quantity < 1 ||
      !Number.isSafeInteger(tradeValue) || tradeValue > maximumBalancePaise) {
    return res.status(400).json({ message: "Choose a valid instrument, side, and whole-share quantity." });
  }
  if (typeof clientOrderId !== "string" || !referencePattern.test(clientOrderId)) {
    return res.status(400).json({ message: "Invalid order reference." });
  }

  const { id: userId } = req.user;
  const filter = { userId, clientOrderId };
  const buying = mode === "BUY";
  const price = stock.pricePaise / 100;
  const readPrevious = (saved) => {
    if (!saved.filled || saved.name !== stock.name || saved.mode !== mode || saved.qty !== quantity) {
      throw new TradeError(409, "This order reference is already in use.");
    }
    return { id: saved._id, name: saved.name, qty: saved.qty, price: saved.price, mode: saved.mode };
  };

  try {
    const order = await mongoose.connection.transaction(async (session) => {
      const previous = await OrdersModel.findOne(filter).session(session).lean();
      if (previous) return readPrevious(previous);

      const user = await UsersModel.findById(userId).select("paperFunds.balancePaise").session(session).lean();
      if (!user) throw new TradeError(401, "Account not found.");
      const cash = user.paperFunds?.balancePaise ?? 0;
      const nextCash = cash + (buying ? -tradeValue : tradeValue);
      if (nextCash < 0) throw new TradeError(422, "Insufficient funds for this buy order.");
      if (nextCash > maximumBalancePaise) throw new TradeError(422, "This sale would exceed your wallet balance limit.");

      const matching = await HoldingsModel.find({ userId, name: stock.name, qty: { $gt: 0 } })
        .sort({ _id: 1 }).session(session).lean();
      const owned = matching.reduce((sum, holding) => sum + holding.qty, 0);
      const existingCost = matching.reduce((sum, holding) => sum + costBasis(holding), 0);
      if (!Number.isSafeInteger(owned) || !Number.isSafeInteger(existingCost) || existingCost < 0) {
        throw new TradeError(422, "The existing holding has an invalid quantity or cost.");
      }
      if (!buying && quantity > owned) throw new TradeError(422, `You own ${owned} shares of ${stock.name}.`);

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
          userId, name: stock.name, qty: nextQuantity, avg: nextCost / nextQuantity / 100, price,
          costBasisPaise: nextCost, day: percent(stock.change), isLoss: stock.change < 0,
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

      const [saved] = await OrdersModel.create([{
        userId, clientOrderId, name: stock.name, qty: quantity, price, mode, filled: true,
        realizedPaise: buying ? 0 : tradeValue - soldCost, createdAt: new Date(),
      }], { session });
      return readPrevious(saved);
    });
    res.json(order);
  } catch (error) {
    if (error instanceof TradeError) return res.status(error.status).json({ message: error.message });
    throw error;
  }
});

module.exports = router;
