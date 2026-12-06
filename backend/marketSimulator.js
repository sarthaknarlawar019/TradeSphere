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

function marketSession(now = new Date(Date.now())) {
  const local = new Date(now.getTime() + indiaOffsetMs);
  const date = local.toISOString().slice(0, 10);
  const weekday = local.getUTCDay();
  const previousOffset = weekday === 1 ? 3 : weekday === 0 ? 2 : 1;
  const previousDate = new Date(local.getTime() - previousOffset * dayMs).toISOString().slice(0, 10);
  const elapsed = local.getTime() % dayMs;
  const isOpen = weekday >= 1 && weekday <= 5 && elapsed >= openOffsetMs && elapsed < closeOffsetMs;
  const tickAt = Math.floor(now.getTime() / tickMs) * tickMs;

  return { date, previousDate, isOpen, tickAt };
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

function getAfterHoursQuote(quote) {
  const afterHours = quote.afterHours;
  return afterHours?.updatedAt && (!quote.updatedAt || afterHours.updatedAt > quote.updatedAt) ? afterHours : null;
}

function nextAfterHoursQuote(quote, instrument, session, random = Math.random) {
  if (session.isOpen || quote.afterHours?.updatedAt?.getTime() >= session.tickAt) return null;
  const current = getAfterHoursQuote(quote);
  const previousTickPaise = current?.pricePaise ?? quote.pricePaise;
  const limit = quote.pricePaise;
  const lower = Math.max(1, Math.ceil(limit * 0.90));
  const upper = Math.floor(limit * 1.10);
  const movement = (random() * 2 - 1) * instrument.volatility;
  const step = Math.max(1, Math.ceil(limit / 10_000), Math.round(previousTickPaise * Math.abs(movement)));
  const direction = previousTickPaise >= upper ? -1 : previousTickPaise <= lower || movement >= 0 ? 1 : -1;
  const pricePaise = Math.min(upper, Math.max(lower, previousTickPaise + direction * step));
  const updatedAt = new Date(session.tickAt);
  const point = { at: updatedAt, pricePaise };
  return { pricePaise, previousTickPaise, updatedAt, point, continuing: Boolean(current) };
}

function displayQuote(quote, isOpen) {
  const afterHours = !isOpen && getAfterHoursQuote(quote);
  return afterHours ? {
    ...quote,
    pricePaise: afterHours.pricePaise,
    previousTickPaise: afterHours.previousTickPaise,
    updatedAt: afterHours.updatedAt,
  } : quote;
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
  const quotes = await MarketQuotes.find({}, "-history -afterHours.history").lean();
  const operations = [];
  for (const quote of quotes) {
    const instrument = instrumentsByName.get(quote._id);
    if (!instrument) continue;
    if (!session.isOpen) {
      const next = nextAfterHoursQuote(quote, instrument, session, random);
      if (!next) continue;
      const fields = {
        "afterHours.pricePaise": next.pricePaise,
        "afterHours.previousTickPaise": next.previousTickPaise,
        "afterHours.updatedAt": next.updatedAt,
      };
      const update = next.continuing
        ? { $set: fields, $push: { "afterHours.history": { $each: [next.point], $slice: -120 } } }
        : { $set: { ...fields, "afterHours.history": [next.point] } };
      operations.push({
        updateOne: {
          filter: { _id: quote._id, updatedAt: quote.updatedAt ?? null, "afterHours.updatedAt": quote.afterHours?.updatedAt ?? null },
          update,
        },
      });
      continue;
    }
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
    if (session.tickAt === updatedSlot || running) return;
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
  };
}

module.exports = {
  marketSession, nextQuote, nextAfterHoursQuote, getAfterHoursQuote, displayQuote, initializeMarket,
  advanceMarket, startMarket, changePercent, previewSession, toQuote, percent,
};
