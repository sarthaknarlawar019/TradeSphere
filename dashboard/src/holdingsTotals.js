const amountFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatAmount = (amount) => amountFormatter.format(amount);

export function valueTone(value) {
  if (value > 0) return "portfolio-value--profit";
  if (value < 0) return "portfolio-value--loss";
}

export const formatProfit = (value) => Number.isFinite(value)
  ? `${value > 0 ? "+" : ""}${formatAmount(value)}` : "—";

export function getHoldingValues(holding) {
  const investedPaise = holding.costBasisPaise ?? Math.round(holding.qty * holding.avg * 100);
  const valuePaise = holding.qty * Math.round(holding.price * 100);
  return { investedPaise, valuePaise, profit: (valuePaise - investedPaise) / 100 };
}

export function getHoldingsTotals(holdings) {
  let investedPaise = 0;
  let valuePaise = 0;

  for (const holding of holdings) {
    const row = getHoldingValues(holding);
    investedPaise += row.investedPaise;
    valuePaise += row.valuePaise;
  }

  const profit = (valuePaise - investedPaise) / 100;
  const percentage = investedPaise ? ((valuePaise - investedPaise) / investedPaise) * 100 : 0;
  const change = `${percentage > 0 ? "+" : ""}${percentage.toFixed(2)}%`;
  return { invested: investedPaise / 100, currentValue: valuePaise / 100, profit, change };
}
