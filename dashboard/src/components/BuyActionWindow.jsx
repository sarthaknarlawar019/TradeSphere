import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { formatAmount } from "../holdingsTotals";
import useDashboardData from "../useDashboardData";
import GeneralContext from "./GeneralContext";
import "./BuyActionWindow.css";

const BuyActionWindow = ({ stock, mode, quotesUnavailable, refreshQuotes }) => {
  const { closeBuyWindow } = useContext(GeneralContext);
  const navigate = useNavigate();
  const dialog = useRef(null);
  const pendingOrder = useRef(null);
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const buying = mode === "BUY";
  const action = buying ? "Buy" : "Sell";
  const account = useDashboardData(buying ? "/funds" : "/allHoldings");
  const quotePaise = pendingOrder.current?.expectedPricePaise ?? stock.pricePaise;
  const owned = !buying && account.data
    ? account.data.filter((holding) => holding.name === stock.name).reduce((sum, holding) => sum + holding.qty, 0)
    : 0;
  const maximum = buying && account.data ? Math.floor(account.data.balancePaise / quotePaise) : owned;
  const shares = Number(quantity);
  const validQuantity = Number.isSafeInteger(shares) && shares >= 1;
  const pending = pendingOrder.current !== null;

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => modal.close();
  }, []);

  const submitOrder = async (event) => {
    event.preventDefault();
    if (submitting || (!validQuantity && !pending)) return;
    setError("");
    setSubmitting(true);

    try {
      pendingOrder.current ??= {
        name: stock.name, qty: shares, mode, clientOrderId: crypto.randomUUID(),
        expectedPricePaise: stock.marketOpen && !quotesUnavailable ? quotePaise : undefined,
      };
      await api.post("/newOrder", pendingOrder.current);
      closeBuyWindow();
      navigate("/orders");
    } catch (err) {
      const response = err.response;
      if (response && [400, 409, 422].includes(response.status)) {
        pendingOrder.current = null;
        account.retry();
        if (response.status === 409) refreshQuotes();
      }
      setError(response?.data?.message || "Order submission could not be confirmed. Select Retry order to check its status.");
      setSubmitting(false);
    }
  };

  return (
    <dialog ref={dialog} className="order-ticket" aria-labelledby="order-ticket-title" onCancel={(event) => {
      event.preventDefault();
      if (!submitting) closeBuyWindow();
    }}>
      <form onSubmit={submitOrder}>
        <h2 id="order-ticket-title">{action} {stock.name}</h2>
        <p className="workspace-muted">Simulated order</p>
        <div className="order-ticket__inputs">
          <label>
            Quantity
            <input className="workspace-input" type="number" min="1" step="1" required value={quantity}
              disabled={submitting || pending} onChange={(event) => {
                setError("");
                setQuantity(event.target.value);
              }}
            />
          </label>
          <label>
            Estimated price per share (₹)
            <input className="workspace-input" readOnly value={formatAmount(quotePaise / 100)} />
          </label>
        </div>
        {account.loading && <p className="workspace-muted" role="status">Checking {buying ? "available balance" : "available shares"}…</p>}
        {account.error && (
          <p role="alert">Unable to verify {buying ? "your available balance" : "your available shares"}.{" "}
            <button type="button" className="workspace-text-button" onClick={account.retry}>Try again</button>
          </p>
        )}
        {account.data && (
          <p className="workspace-muted">
            {buying ? `Available balance ₹${formatAmount(account.data.balancePaise / 100)}` : `Shares available ${owned}`}
            {shares > maximum && (buying ? " · Insufficient funds at the estimated price" : " · Insufficient shares for this order")}
          </p>
        )}
        {Number.isSafeInteger(shares) && shares > 0 && Number.isSafeInteger(shares * quotePaise) && (
          <p className="order-ticket__value">{buying ? "Estimated cost" : "Estimated proceeds"} <strong>₹{formatAmount(shares * quotePaise / 100)}</strong></p>
        )}
        {error && <p role="alert" className="portfolio-value--loss">{error}</p>}
        {!stock.marketOpen && (
          <p className="workspace-muted">
            The market is closed. Your order will be queued for the next trading session. If eligible, it will execute at the prevailing simulated price.
          </p>
        )}
        {quotesUnavailable && <p className="workspace-muted">The estimate uses the last available simulated quote.</p>}
        <div className="portfolio-page__actions">
          <button className={`portfolio-button order-ticket__submit ${buying ? "buy" : "sell"}`} type="submit"
            disabled={submitting || (!validQuantity && !pending)}>
            {submitting ? "Submitting order…" : pending ? "Retry order" : `Place ${action.toLowerCase()} order`}
          </button>
          <button className="portfolio-button portfolio-button--secondary" type="button" onClick={closeBuyWindow} disabled={submitting}>Cancel</button>
        </div>
      </form>
    </dialog>
  );
};

export default BuyActionWindow;
