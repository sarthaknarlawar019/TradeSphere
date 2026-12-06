import React from "react";
import { Link } from "react-router-dom";
import { formatAmount } from "../holdingsTotals";
import useDashboardData from "../useDashboardData";
import "./PortfolioPages.css";

const formatPrice = (value) => Number.isFinite(value) ? formatAmount(value) : "—";

const formatProfit = (value) =>
  Number.isFinite(value) ? `${value > 0 ? "+" : ""}${formatAmount(value)}` : "—";

const valueClass = (value) => {
  if (value > 0) return "portfolio-value--profit";
  if (value < 0) return "portfolio-value--loss";
};

const Positions = () => {
  const { data: positions, loading, error, retry } = useDashboardData("/allPositions");
  const rows = (positions || []).map((position) => ({
    ...position,
    marketValue: Number.isFinite(position.qty) && Number.isFinite(position.price)
      ? Math.abs(position.qty * position.price) : NaN,
    profit: [position.qty, position.price, position.avg].every(Number.isFinite)
      ? position.qty * (position.price - position.avg) : NaN,
  }));
  const netProfit = rows.reduce((total, row) => total + row.profit, 0);
  const marketValue = rows.reduce((total, row) => total + row.marketValue, 0);

  return (
    <section className="portfolio-page" aria-labelledby="positions-title">
      <header className="portfolio-page__header">
        <div>
          <h1 id="positions-title">Positions</h1>
          <p>Review your stored positions and their profit and loss.</p>
        </div>
      </header>

      {loading && <p className="portfolio-page__notice" role="status">Loading positions…</p>}
      {error && (
        <p className="portfolio-page__notice" role="alert">
          Unable to load positions.{" "}
          <button className="portfolio-button portfolio-button--secondary" type="button" onClick={retry}>Try again</button>
        </p>
      )}
      {positions && !rows.length && (
        <div className="portfolio-page__notice">
          <h2>No positions to display</h2>
          <p>View your submitted orders to check your recent activity.</p>
          <Link to="/orders">View orders</Link>
        </div>
      )}
      {rows.length > 0 && (
        <>
          <div className="portfolio-stats">
            <div className="portfolio-stat">
              <span>Positions</span>
              <strong>{rows.length}</strong>
            </div>
            <div className="portfolio-stat">
              <span>Gross market value (₹)</span>
              <strong>{formatPrice(marketValue)}</strong>
            </div>
            <div className="portfolio-stat">
              <span>Net P&amp;L (₹)</span>
              <strong className={valueClass(netProfit)}>{formatProfit(netProfit)}</strong>
            </div>
          </div>
          <div className="portfolio-table order-table" role="region" aria-label="Position details" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Instrument</th>
                  <th scope="col">Product</th>
                  <th scope="col">Qty.</th>
                  <th scope="col">Avg. price (₹)</th>
                  <th scope="col">LTP (₹)</th>
                  <th scope="col">P&amp;L (₹)</th>
                  <th scope="col">Day chg.</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((stock) => (
                  <tr key={stock._id}>
                    <td>{stock.name || "—"}</td>
                    <td>{stock.product || "—"}</td>
                    <td>{stock.qty ?? "—"}</td>
                    <td>{formatPrice(stock.avg)}</td>
                    <td>{formatPrice(stock.price)}</td>
                    <td className={valueClass(stock.profit)}>{formatProfit(stock.profit)}</td>
                    <td className={valueClass(Number.parseFloat(stock.day))}>{stock.day || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
};

export default Positions;
