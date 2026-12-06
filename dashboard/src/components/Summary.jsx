import React from "react";
import { Link } from "react-router-dom";
import useDashboardData, { quoteRefreshMs } from "../useDashboardData";
import { getHoldingsTotals, formatAmount, valueTone } from "../holdingsTotals";
import OrderTable from "./OrderTable";
import "./PortfolioPages.css";

const Summary = ({ user }) => {
  const holdings = useDashboardData("/allHoldings", true, quoteRefreshMs);
  const funds = useDashboardData("/funds");
  const orders = useDashboardData("/orders?limit=5");
  const { invested, currentValue, profit, change } = getHoldingsTotals(holdings.data || []);

  return (
    <section className="original-overview" aria-labelledby="overview-title">
      <h1 id="overview-title">Hi, {user.name}!</h1>

      <section className="original-overview__section" aria-labelledby="overview-funds">
        <h2 id="overview-funds">Funds</h2>
        <div className="original-overview__data">
          <div>
            {funds.data && <strong>₹{formatAmount(funds.data.balancePaise / 100)}</strong>}
            {funds.loading && <p role="status">Loading balance...</p>}
            {funds.error && <p role="alert">Balance unavailable. <button type="button" className="workspace-text-button" onClick={funds.retry}>Retry</button></p>}
            <p>Available balance</p>
          </div>
          <Link to="/funds" className="workspace-text-link">Manage funds</Link>
        </div>
      </section>

      <section className="original-overview__section" aria-labelledby="overview-holdings">
        <h2 id="overview-holdings">Holdings{holdings.data && ` (${holdings.data.length})`}</h2>
        {holdings.loading && <p role="status">Loading holdings...</p>}
        {holdings.stale && <p className="workspace-muted" role="status">Showing the last available prices.</p>}
        {holdings.error && <p role="alert">Holdings unavailable. <button type="button" className="workspace-text-button" onClick={holdings.retry}>Retry</button></p>}
        {holdings.data && (
          <div className="original-overview__data">
            <div>
              <strong className={valueTone(profit)}>
                {profit < 0 ? "−" : profit > 0 ? "+" : ""}₹{formatAmount(Math.abs(profit))} <small>{change}</small>
              </strong>
              <p title="Uses prices from the latest 30-second market tick">Unrealized P&amp;L</p>
            </div>
            <dl>
              <div><dt>Current value</dt><dd>₹{formatAmount(currentValue)}</dd></div>
              <div><dt>Investment</dt><dd>₹{formatAmount(invested)}</dd></div>
            </dl>
          </div>
        )}
      </section>

      <section className="original-overview__section portfolio-page" aria-labelledby="activity-title">
        <div className="original-overview__activity">
          <h2 id="activity-title">Recent orders</h2>
          <Link to="/orders" className="workspace-text-link">View all orders</Link>
        </div>
        {orders.loading && <p role="status">Loading orders...</p>}
        {orders.error && <p role="alert">Orders unavailable. <button type="button" className="workspace-text-button" onClick={orders.retry}>Retry</button></p>}
        {orders.data?.length > 0 && <OrderTable orders={orders.data} label="Recent orders" />}
        {orders.data?.length === 0 && <p className="workspace-muted">Your orders will appear here.</p>}
      </section>
    </section>
  );
};

export default Summary;
