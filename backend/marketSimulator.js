const { createHash } = require("node:crypto");
const { instruments } = require("./paperInstruments");
const MarketQuotes = require("./model/MarketQuotesModel");

const minuteMs = 60_000;
const dayMs = 24 * 60 * minuteMs;
const indiaOffsetMs = (5 * 60 + 30) * minuteMs;
const openOffsetMs = (9 * 60 + 15) * minuteMs;
const closeOffsetMs = (15 * 60 + 30) * minuteMs;
const tickMs = 30_000;
const historySize = 3750;
const instrumentsByName = new Map(instruments.map((stock) => [stock.name, stock]));
const percent = (value) => `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;

// NSE Capital Market circulars CMTR71775 and CMTR72260.
// Add newly announced holidays with MARKET_HOLIDAYS (comma-separated YYYY-MM-DD dates).
const holidays = new Set([
  "2026-01-15", "2026-01-26", "2026-03-03", "2026-03-26", "2026-03-31",
  "2026-04-03", "2026-04-14", "2026-05-01", "2026-05-28", "2026-06-26",
  "2026-09-14", "2026-10-02", "2026-10-20", "2026-11-10", "2026-11-24", "2026-12-25",
  ...(process.env.MARKET_HOLIDAYS ?? "").split(",").map((date) => date.trim()),
]);

const dateKey = (local) => local.toISOString().slice(0, 10);
const isTradingDay = (local) => {
  const weekday = local.getUTCDay();
  return weekday >= 1 && weekday <= 5 && !holidays.has(dateKey(local));
};

function marketSession(now = new Date(Date.now())) {
  const local = new Date(now.getTime() + indiaOffsetMs);
  const previous = new Date(local.getTime() - dayMs);
  while (!isTradingDay(previous)) previous.setUTCDate(previous.getUTCDate() - 1);
  const elapsed = local.getTime() % dayMs;
  const isOpen = isTradingDay(local) && elapsed >= openOffsetMs && elapsed < closeOffsetMs;
  const tickAt = Math.floor(now.getTime() / tickMs) * tickMs;

  return { date: dateKey(local), previousDate: dateKey(previous), isOpen, tickAt };
}

function nextQuote(quote, instrument, session, random = Math.random) {
  if (!session.isOpen || (quote.updatedAt && quote.updatedAt.getTime() >= session.tickAt)) return null;

  const opening = quote.sessionDate !== session.date;
  const previousClosePaise = opening ? quote.pricePaise : quote.previousClosePaise;
  // The first opening uses the configured starting price. Later openings can gap within three ordinary ticks.
  const movement = (random() * 2 - 1) * instrument.volatility * (opening ? 3 : 1);
  const step = Math.max(1, Math.ceil(previousClosePaise / 10_000), Math.round(quote.pricePaise * Math.abs(movement)));
  const moved = !quote.sessionDate ? quote.pricePaise : quote.pricePaise + (movement < 0 ? -step : step);
  const lower = Math.max(1, Math.ceil(previousClosePaise * 0.90));
  const upper = Math.floor(previousClosePaise * 1.10);
  const pricePaise = Math.min(upper, Math.max(lower, moved));
  const updatedAt = new Date(session.tickAt);
  return {
    pricePaise,
    previousClosePaise,
    previousTickPaise: quote.pricePaise,
    openingPricePaise: opening ? pricePaise : quote.openingPricePaise,
    sessionDate: session.date,
    updatedAt,
    history: [{ at: updatedAt, pricePaise }],
  };
}

async function initializeMarket() {
  await MarketQuotes.init();
  await MarketQuotes.bulkWrite(instruments.map(({ name, pricePaise }) => ({
    updateOne: {
      filter: { _id: name },
      update: { $setOnInsert: { pricePaise, previousClosePaise: pricePaise, history: [] } },
      upsert: true,
    },
  })));
}

async function advanceMarket(now = new Date(Date.now()), random = Math.random) {
  const session = marketSession(now);
  if (!session.isOpen) return;
  const quotes = await MarketQuotes.find({}, "pricePaise previousClosePaise openingPricePaise sessionDate updatedAt").lean();
  const operations = [];
  for (const quote of quotes) {
    const instrument = instrumentsByName.get(quote._id);
    if (!instrument) continue;
    const next = nextQuote(quote, instrument, session, random);
    if (!next) continue;

    const { history, ...fields } = next;
    operations.push({
      updateOne: {
        filter: { _id: quote._id, updatedAt: quote.updatedAt ?? null },
        update: {
          $set: fields,
          $push: { history: { $each: history, $slice: -historySize } },
        },
      },
    });
  }
  if (operations.length) await MarketQuotes.bulkWrite(operations, { ordered: false });
}

async function startMarket() {
  await initializeMarket();
  let updatedSlot;
  let running = false;

  const refresh = async () => {
    const now = new Date(Date.now());
    const session = marketSession(now);
    if (!session.isOpen || session.tickAt === updatedSlot || running) return;
    running = true;
    try {
      await advanceMarket(now);
      updatedSlot = session.tickAt;
    } catch (error) {
      console.error("Market price update failed:", error.name);
    } finally {
      running = false;
    }
  };

  await refresh();
  const timer = setInterval(refresh, 5_000);
  timer.unref();
  return () => clearInterval(timer);
}

function changePercent(quote) {
  return ((quote.pricePaise - quote.previousClosePaise) / quote.previousClosePaise) * 100;
}

function previewSession(symbol, date, closingPaise) {
  const { volatility } = instrumentsByName.get(symbol);
  const interval = 15 * minuteMs;
  const count = (closeOffsetMs - openOffsetMs) / interval + 1;
  const closeAt = Date.parse(`${date}T00:00:00Z`) + closeOffsetMs - indiaOffsetMs;
  const seed = createHash("sha256").update(`${symbol}:${date}`).digest();
  const low = Math.max(1, Math.ceil(closingPaise * 0.90));
  const high = Math.floor(closingPaise * 1.10);
  let price = closingPaise;

  // Build a repeatable, display-only path ending at the reference close.
  return Array.from({ length: count }, (_, index) => {
    const point = { at: new Date(closeAt - index * interval), price: price / 100 };
    const movement = (seed[index] / 255 * 2 - 1) * volatility * 3;
    price = Math.min(high, Math.max(low, Math.round(price * (1 + movement))));
    return point;
  }).reverse();
}

function toQuote(quote, isOpen) {
  const { displayName, volatility } = instrumentsByName.get(quote._id);
  const change = changePercent(quote);
  return {
    name: quote._id,
    displayName,
    price: quote.pricePaise / 100,
    pricePaise: quote.pricePaise,
    previousClose: quote.previousClosePaise / 100,
    openingPrice: quote.openingPricePaise == null ? null : quote.openingPricePaise / 100,
    volatility,
    sessionDate: quote.sessionDate ?? null,
    updatedAt: quote.updatedAt ?? null,
    change,
    tickChange: quote.pricePaise - (quote.previousTickPaise ?? quote.previousClosePaise),
    percent: percent(change),
    isDown: change < 0,
    marketOpen: isOpen,
    simulated: true,
  };
}

module.exports = {
  marketSession, nextQuote, initializeMarket,
  advanceMarket, startMarket, changePercent, previewSession, toQuote, percent,
};
