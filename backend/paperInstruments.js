const instruments = [
  { name: "INFY", pricePaise: 155545, change: -1.60 },
  { name: "ONGC", pricePaise: 11680, change: -0.09 },
  { name: "TCS", pricePaise: 319480, change: -0.25 },
  { name: "KPITTECH", pricePaise: 26645, change: 3.54 },
  { name: "QUICKHEAL", pricePaise: 30855, change: -0.15 },
  { name: "WIPRO", pricePaise: 57775, change: 0.32 },
  { name: "M&M", pricePaise: 77980, change: -0.01 },
  { name: "RELIANCE", pricePaise: 211240, change: 1.44 },
  { name: "HUL", pricePaise: 51240, change: 1.04 },
];

const quotes = new Map(instruments.map((stock) => [stock.name, stock]));
const percent = (value) => `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;

function toQuote(stock) {
  return {
    name: stock.name,
    price: stock.pricePaise / 100,
    percent: percent(stock.change),
    isDown: stock.change < 0,
  };
}

function sessionPrices(stock) {
  const openingPrice = stock.pricePaise / (1 + stock.change / 100);
  const seed = Array.from(stock.name).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return Array.from({ length: 26 }, (_, index) => {
    const progress = index / 25;
    const movement = (
      Math.sin(index * (0.52 + (seed % 7) / 30) + seed) +
      Math.sin(index * 2.31 + seed) * 0.3
    ) * stock.pricePaise * 0.007 * Math.sin(progress * Math.PI);
    const minutes = 9 * 60 + 15 + index * 15;
    const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    return { time, price: Math.round(openingPrice + (stock.pricePaise - openingPrice) * progress + movement) / 100 };
  });
}

module.exports = { instruments, quotes, percent, toQuote, sessionPrices };
