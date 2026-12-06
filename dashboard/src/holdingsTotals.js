const amountFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatAmount = (amount) => amountFormatter.format(amount);

export function getHoldingsTotals(holdings) {
  let invested = 0;
  let currentValue = 0;

  for (const holding of holdings) {
    invested += holding.qty * holding.avg;
    currentValue += holding.qty * holding.price;
  }

  const profit = currentValue - invested;
  const percentage = invested ? (profit / invested) * 100 : 0;
  const change = `${percentage > 0 ? "+" : ""}${percentage.toFixed(2)}%`;
  return { invested, currentValue, profit, change };
}
