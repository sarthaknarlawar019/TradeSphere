import React from "react";
import useDashboardData, { quoteRefreshMs } from "../useDashboardData";
import {
  getHoldingValues,
  getHoldingsTotals,
  formatAmount,
  formatProfit,
  valueTone,
} from "../holdingsTotals";
import { VerticalGraph } from "./VerticalGraph";
import "./PortfolioPages.css";

const Holdings = () => {
  const {
    data: allHoldings,
    loading,
    error,
    stale,
  } = useDashboardData("/allHoldings", true, quoteRefreshMs);

  if (loading) return <p role="status">Loading holdings…</p>;
  if (error)
    return (
      <p role="alert">
        Unable to load holdings. Refresh the page to try again.
      </p>
    );
  if (!allHoldings.length) return <h3 className="title">Holdings (0)</h3>;

  const { invested, currentValue, profit, change } =
    getHoldingsTotals(allHoldings);
  const labels = allHoldings.map((subArray) => subArray["name"]);

  const data = {
    labels,
    datasets: [
      {
        label: "Simulated price (₹)",
        data: allHoldings.map((stock) => stock.price),
        backgroundColor: allHoldings.map(({ tickChange }) =>
          tickChange > 0
            ? "#16734c99"
            : tickChange < 0
              ? "#ad302b99"
              : "#8b97a499",
        ),
      },
    ],
  };

  // export const data = {
  //   labels,
  //   datasets: [
  // {
  //   label: 'Dataset 1',
  //   data: labels.map(() => faker.datatype.number({ min: 0, max: 1000 })),
  //   backgroundColor: 'rgba(255, 99, 132, 0.5)',
  // },
  //     {
  //       label: 'Dataset 2',
  //       data: labels.map(() => faker.datatype.number({ min: 0, max: 1000 })),
  //       backgroundColor: 'rgba(53, 162, 235, 0.5)',
  //     },
  //   ],
  // };

  return (
    <>
      <h3 className="title">Holdings ({allHoldings.length})</h3>
      {stale && <p role="status">Showing the last available simulated prices.</p>}

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Avg. cost</th>
              <th>LTP</th>
              <th>Cur. val</th>
              <th>P&L</th>
              <th>Net chg.</th>
              <th>Day chg.</th>
            </tr>
          </thead>
          <tbody>
            {allHoldings.map((stock) => {
              const { valuePaise, profit: stockProfit } =
                getHoldingValues(stock);

              return (
                <tr key={stock._id}>
                  <td>{stock.name}</td>
                  <td>{stock.qty}</td>
                  <td>{stock.avg.toFixed(2)}</td>
                  <td className={valueTone(stock.tickChange)}>
                    {formatAmount(stock.price)}
                  </td>
                  <td>{formatAmount(valuePaise / 100)}</td>
                  <td className={valueTone(stockProfit)}>
                    {formatProfit(stockProfit)}
                  </td>
                  <td className={valueTone(Number.parseFloat(stock.net))}>
                    {stock.net}
                  </td>
                  <td className={valueTone(Number.parseFloat(stock.day))}>
                    {stock.day}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="row">
        <div className="col">
          <h5>{formatAmount(invested)}</h5>
          <p>Total investment</p>
        </div>
        <div className="col">
          <h5>{formatAmount(currentValue)}</h5>
          <p>Current value</p>
        </div>
        <div className="col">
          <h5 className={valueTone(profit)}>
            {formatProfit(profit)} ({change})
          </h5>
          <p>P&L</p>
        </div>
      </div>
      <VerticalGraph data={data} />
    </>
  );
};

export default Holdings;
