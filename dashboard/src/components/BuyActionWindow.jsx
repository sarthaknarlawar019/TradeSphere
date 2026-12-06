import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { formatAmount } from "../holdingsTotals";
import useDashboardData from "../useDashboardData";
import GeneralContext from "./GeneralContext";
import "./BuyActionWindow.css";

const BuyActionWindow = ({ stock, mode }) => {
  const { closeBuyWindow } = useContext(GeneralContext);
  const navigate = useNavigate();
  const dialog = useRef(null);
  const orderReference = useRef(null);
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const buying = mode === "BUY";
  const action = buying ? "Buy" : "Sell";
  const account = useDashboardData(buying ? "/funds" : "/allHoldings");
  const quotePaise = Math.round(stock.price * 100);
  const owned = !buying && account.data
    ? account.data.filter((holding) => holding.name === stock.name).reduce((sum, holding) => sum + holding.qty, 0)
    : 0;
  const maximum = buying && account.data ? Math.floor(account.data.balancePaise / quotePaise) : owned;
  const shares = Number(quantity);
  const validQuantity = Number.isSafeInteger(shares) && shares >= 1 && shares <= maximum;
  const pending = orderReference.current !== null;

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
      orderReference.current ??= crypto.randomUUID();
      await api.post("/newOrder", {
        name: stock.name, qty: shares, mode, clientOrderId: orderReference.current,
      });
      closeBuyWindow();
      navigate("/orders");
    } catch (err) {
      const response = err.response;
      if (response && [400, 409, 422].includes(response.status)) {
        orderReference.current = null;
        account.retry();
      }
      setError(response?.data?.message || "Unable to confirm your order. Retry to check its status.");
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
            Price (₹)
            <input className="workspace-input" readOnly value={formatAmount(stock.price)} />
          </label>
        </div>
        {account.loading && <p className="workspace-muted" role="status">Checking {buying ? "available balance" : "holdings"}...</p>}
        {account.error && (
          <p role="alert">Couldn’t check {buying ? "available balance" : "holdings"}.{" "}
            <button type="button" className="workspace-text-button" onClick={account.retry}>Retry</button>
          </p>
        )}
        {account.data && (
          <p className="workspace-muted">
            {buying ? `Available balance ₹${formatAmount(account.data.balancePaise / 100)}` : `Shares available ${owned}`}
            {shares > maximum && (buying ? " · Insufficient funds" : " · Insufficient shares")}
          </p>
        )}
        {Number.isSafeInteger(shares) && shares > 0 && Number.isSafeInteger(shares * quotePaise) && (
          <p className="order-ticket__value">{buying ? "Order cost" : "Sale proceeds"} <strong>₹{formatAmount(shares * quotePaise / 100)}</strong></p>
        )}
        {error && <p role="alert" className="portfolio-value--loss">{error}</p>}
        <div className="portfolio-page__actions">
          <button className={`portfolio-button order-ticket__submit ${buying ? "buy" : "sell"}`} type="submit"
            disabled={submitting || (!validQuantity && !pending)}>
            {submitting ? "Placing order..." : pending ? "Retry order" : `${action} shares`}
          </button>
          <button className="portfolio-button portfolio-button--secondary" type="button" onClick={closeBuyWindow} disabled={submitting}>Cancel</button>
        </div>
      </form>
    </dialog>
  );
};

export default BuyActionWindow;
