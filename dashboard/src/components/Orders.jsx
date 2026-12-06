import React, { useState } from "react";
import api from "../api";
import useDashboardData, { quoteRefreshMs } from "../useDashboardData";
import OrderTable from "./OrderTable";
import "./PortfolioPages.css";

const Orders = () => {
  const { data: orders, loading, error, retry } = useDashboardData("/orders", true, quoteRefreshMs);
  const [query, setQuery] = useState("");
  const [side, setSide] = useState("");
  const [cancelling, setCancelling] = useState(null);
  const [cancelError, setCancelError] = useState("");
  const results = orders?.filter((order) =>
    (!side || order.mode === side) && order.name.toUpperCase().includes(query.trim().toUpperCase()));

  const cancelOrder = async (id) => {
    setCancelling(id);
    setCancelError("");
    try {
      await api.post(`/orders/${id}/cancel`);
    } catch (err) {
      setCancelError(err.response?.data?.message || "Cancellation could not be confirmed. Check the order status before trying again.");
    } finally {
      retry();
      setCancelling(null);
    }
  };

  return (
    <section className="portfolio-page" aria-labelledby="orders-title">
      <header className="portfolio-page__header">
        <div>
          <h1 id="orders-title">Orders</h1>
          <p>Track order status and cancel pending orders. Pending orders show estimated prices.</p>
        </div>
      </header>
      {loading && <p className="portfolio-page__notice" role="status">Loading orders…</p>}
      {cancelError && <p className="portfolio-page__notice" role="alert">{cancelError}</p>}
      {error && (
        <p className="portfolio-page__notice" role="alert">
          Unable to load orders. <button className="workspace-text-button" type="button" onClick={retry}>Try again</button>
        </p>
      )}
      {orders?.length === 0 && (
        <div className="workspace-panel workspace-empty">
          <h2>No orders yet</h2>
          <p>Select an instrument from your watchlist to place a buy or sell order.</p>
          <a className="workspace-text-link" href="#watchlist">View watchlist</a>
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
          {results.length ? (
            <OrderTable orders={results} label="Order history" onCancel={cancelOrder} cancelling={cancelling} />
          ) : <p className="workspace-empty">No orders match these filters.</p>}
        </div>
      )}
    </section>
  );
};

export default Orders;
