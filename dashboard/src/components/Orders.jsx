import React, { useState } from "react";
import useDashboardData from "../useDashboardData";
import OrderTable from "./OrderTable";
import "./PortfolioPages.css";

const Orders = () => {
  const { data: orders, loading, error, retry } = useDashboardData("/orders");
  const [query, setQuery] = useState("");
  const [side, setSide] = useState("");
  const results = orders?.filter((order) =>
    (!side || order.mode === side) && order.name.toUpperCase().includes(query.trim().toUpperCase()));

  return (
    <section className="portfolio-page" aria-labelledby="orders-title">
      <header className="portfolio-page__header">
        <div>
          <h1 id="orders-title">Orders</h1>
          <p>Review your orders and fills.</p>
        </div>
      </header>
      {loading && <p className="portfolio-page__notice" role="status">Loading orders...</p>}
      {error && (
        <p className="portfolio-page__notice" role="alert">
          Unable to load orders. <button className="workspace-text-button" type="button" onClick={retry}>Try again</button>
        </p>
      )}
      {orders?.length === 0 && (
        <div className="workspace-panel workspace-empty">
          <h2>No orders yet</h2>
          <p>Choose an instrument from the watchlist to place an order.</p>
          <a className="workspace-text-link" href="#watchlist">Browse the watchlist</a>
        </div>
      )}
      {orders?.length > 0 && (
        <div className="workspace-panel">
          <div className="order-filters">
            <label>
              Search orders
              <input className="workspace-input" type="search" placeholder="Instrument symbol" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <label>
              Side
              <select className="workspace-input" value={side} onChange={(event) => setSide(event.target.value)}>
                <option value="">All sides</option>
                <option value="BUY">Buy</option>
                <option value="SELL">Sell</option>
              </select>
            </label>
          </div>
          <p className="order-filters__count" role="status">{results.length} of {orders.length} orders</p>
          {results.length ? <OrderTable orders={results} label="Order history" /> : <p className="workspace-empty">No orders match these filters.</p>}
        </div>
      )}
    </section>
  );
};

export default Orders;
