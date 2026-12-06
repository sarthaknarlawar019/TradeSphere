import React from "react";
import { Link } from "react-router-dom";
import { formatAmount, formatProfit, valueTone } from "../holdingsTotals";
import useDashboardData, { quoteRefreshMs } from "../useDashboardData";
import "./PortfolioPages.css";

const formatPrice = (value) => Number.isFinite(value) ? formatAmount(value) : "—";

const Positions = () => {
  const { data: positions, loading, error, retry, stale } = useDashboardData("/allPositions", true, quoteRefreshMs);
  const rows = (positions || []).map((position) => ({
    ...position,
    unrealized: position.unrealizedProfit ?? ([position.qty, position.price, position.avg].every(Number.isFinite)
      ? position.qty * (position.price - position.avg) : NaN),
    realized: position.realizedProfit ?? 0,
  }));
  const unrealized = rows.reduce((total, row) => total + (Number.isFinite(row.unrealized) ? row.unrealized : 0), 0);
  const realized = rows.reduce((total, row) => total + row.realized, 0);

  return (
    <section className="portfolio-page" aria-labelledby="positions-title">
      <header className="portfolio-page__header">
        <div>
          <h1 id="positions-title">Positions</h1>
          <p>Unrealized P&amp;L reflects the latest simulated price. Realized P&amp;L reflects the difference between sale proceeds and the cost of the shares sold.</p>
        </div>
      </header>

      {loading && <p className="portfolio-page__notice" role="status">Loading positions…</p>}
      {stale && <p className="workspace-muted" role="status">Showing the last available simulated prices.</p>}
      {error && (
        <p className="portfolio-page__notice" role="alert">
          Unable to load positions.{" "}
          <button className="portfolio-button portfolio-button--secondary" type="button" onClick={retry}>Try again</button>
        </p>
      )}
      {positions && !rows.length && (
        <div className="portfolio-page__notice">
          <h2>No positions to display</h2>
          <p>Place a buy order from the watchlist to open a position.</p>
          <Link to="/orders">View orders</Link>
        </div>
      )}
      {rows.length > 0 && (
        <>
          <div className="portfolio-stats">
            <div className="portfolio-stat">
              <span>Open positions</span>
              <strong>{rows.filter((row) => row.qty !== 0).length}</strong>
            </div>
            <div className="portfolio-stat">
              <span>Unrealized P&amp;L (₹)</span>
              <strong className={valueTone(unrealized)}>{formatProfit(unrealized)}</strong>
            </div>
            <div className="portfolio-stat">
              <span>Realized P&amp;L (₹)</span>
              <strong className={valueTone(realized)}>{formatProfit(realized)}</strong>
            </div>
          </div>
          <div className="portfolio-table order-table" role="region" aria-label="Position details" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Instrument</th>
                  <th scope="col">Status</th>
                  <th scope="col">Bought</th>
                  <th scope="col">Sold</th>
                  <th scope="col">Open qty.</th>
                  <th scope="col">Avg. price (₹)</th>
                  <th scope="col">Price (₹)</th>
                  <th scope="col">Unrealized P&amp;L (₹)</th>
                  <th scope="col">Realized P&amp;L (₹)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((stock) => (
                  <tr key={stock._id}>
                    <td>{stock.name || "—"}</td>
                    <td>{stock.qty === 0 ? "Closed" : "Open"}</td>
                    <td>{stock.bought ?? "—"}</td>
                    <td>{stock.sold ?? "—"}</td>
                    <td>{stock.qty ?? "—"}</td>
                    <td>{formatPrice(stock.avg)}</td>
                    <td className={valueTone(stock.tickChange)}>{formatPrice(stock.price)}</td>
                    <td className={valueTone(stock.unrealized)}>{formatProfit(stock.unrealized)}</td>
                    <td className={valueTone(stock.realized)}>{formatProfit(stock.realized)}</td>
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
