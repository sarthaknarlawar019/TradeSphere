const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  marketSession,
  nextQuote,
  advanceMarket,
  changePercent,
  previewSession,
} = require("./marketSimulator");

const at = (dateTime) => marketSession(new Date(dateTime));
const opening = at("2026-12-07T03:45:00Z");
const quote = { pricePaise: 10000, previousClosePaise: 10000 };
const smallCap = { volatility: 0.0035 };
const largeCap = { volatility: 0.001 };

test("opens at 9:15 AM and closes at 3:30 PM IST on weekdays", () => {
  assert.equal(at("2026-12-07T03:44:59Z").isOpen, false);
  assert.equal(opening.isOpen, true);
  assert.equal(at("2026-12-07T09:59:59Z").isOpen, true);
  assert.equal(at("2026-12-07T10:00:00Z").isOpen, false);
  assert.equal(at("2026-12-06T05:00:00Z").isOpen, false);
  assert.equal(at("2026-12-06T23:00:00Z").date, "2026-12-07");
  assert.equal(at("2026-12-06T05:00:00Z").previousDate, "2026-12-04");
  assert.equal(opening.previousDate, "2026-12-04");
  assert.equal(at("2026-12-08T03:45:00Z").previousDate, "2026-12-07");
});

test("uses the starting price once and advances by volatility in later slots", () => {
  const first = nextQuote(quote, largeCap, opening, () => 0);
  assert.equal(first.pricePaise, 10000);
  assert.equal(first.openingPricePaise, 10000);
  assert.deepEqual(first.history, [
    { at: new Date("2026-12-07T03:45:00Z"), pricePaise: 10000 },
  ]);
  assert.equal(nextQuote(first, largeCap, at("2026-12-07T03:45:29Z")), null);
  const next = at("2026-12-07T03:45:30Z");
  assert.equal(next.tickAt, first.updatedAt.getTime() + 30_000);
  assert.equal(nextQuote(first, largeCap, next, () => 0).pricePaise, 9990);
  assert.equal(nextQuote(first, largeCap, next, () => 0.99).pricePaise, 10010);
  assert.equal(nextQuote(first, smallCap, next, () => 0).pricePaise, 9965);
  assert.equal(
    changePercent(nextQuote(first, largeCap, next, () => 0.99)),
    0.1,
  );
  assert.equal(
    changePercent(nextQuote(first, smallCap, next, () => 0)).toFixed(2),
    "-0.35",
  );
  assert.equal(nextQuote(first, largeCap, next, () => 0.499).pricePaise, 9999);
  assert.equal(nextQuote(first, largeCap, at("2026-12-07T10:00:01Z")), null);
});

test("carries the last close into the next session with a bounded opening gap", () => {
  const before = { ...quote, sessionDate: "2026-12-07", pricePaise: 10300 };
  const next = nextQuote(
    before,
    largeCap,
    at("2026-12-08T03:45:00Z"),
    () => 0.99,
  );
  assert.equal(next.previousClosePaise, 10300);
  assert.equal(next.openingPricePaise, 10330);
  assert.equal(next.pricePaise, next.openingPricePaise);
});

test("clips intraday prices at both circuit limits", () => {
  const next = at("2026-12-07T04:30:00Z");
  const base = { ...quote, sessionDate: next.date, openingPricePaise: 10000 };
  assert.equal(
    nextQuote({ ...base, pricePaise: 10998 }, smallCap, next, () => 0.99)
      .pricePaise,
    11000,
  );
  assert.equal(
    nextQuote({ ...base, pricePaise: 9001 }, smallCap, next, () => 0)
      .pricePaise,
    9000,
  );
});

test("previous-session previews are repeatable and end at the reference close", () => {
  const preview = previewSession("RELIANCE", "2026-12-04", 134100);
  assert.deepEqual(preview, previewSession("RELIANCE", "2026-12-04", 134100));
  assert.equal(preview[0].at.toISOString(), "2026-12-04T03:45:00.000Z");
  assert.equal(preview.at(-1).at.toISOString(), "2026-12-04T10:00:00.000Z");
  assert.equal(preview.at(-1).price, 1341);
});

test("skips price updates after close, on weekends, and on NSE holidays", async () => {
  for (const time of [
    "2026-12-24T10:00:00Z",
    "2026-12-25T05:00:00Z",
    "2026-12-26T05:00:00Z",
  ]) {
    assert.equal(at(time).isOpen, false);
    // This succeeds without a DB connection because closed sessions never access quotes.
    await advanceMarket(new Date(time));
  }

  assert.equal(at("2026-01-15T05:00:00Z").isOpen, false);
  const reopening = at("2026-12-28T03:45:00Z");
  assert.equal(reopening.isOpen, true);
  assert.equal(reopening.previousDate, "2026-12-24");
  const closing = { ...quote, sessionDate: "2026-12-24", pricePaise: 10200 };
  assert.equal(
    nextQuote(closing, largeCap, reopening, () => 0.99).previousClosePaise,
    10200,
  );
});
