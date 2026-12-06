import React, { useContext, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { formatAmount } from "../holdingsTotals";

import GeneralContext from "./GeneralContext";

import "./BuyActionWindow.css";

const BuyActionWindow = ({ stock, mode }) => {
  const { closeBuyWindow } = useContext(GeneralContext);
  const navigate = useNavigate();
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockPrice, setStockPrice] = useState(stock.price);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const orderReference = useRef(null);
  const action = mode === "SELL" ? "Sell" : "Buy";

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);

    try {
      orderReference.current ??= crypto.randomUUID();
      await api.post("/newOrder", {
        name: stock.name,
        qty: Number(stockQuantity),
        price: Number(stockPrice),
        mode,
        clientOrderId: orderReference.current,
      });
      closeBuyWindow();
      navigate("/orders");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save your order. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form className="container" id="buy-window" onSubmit={handleSubmit} aria-label={`${action} ${stock.name}`}>
      <div className="regular-order">
        <div className="inputs">
          <fieldset>
            <legend>Qty.</legend>
            <input
              type="number"
              name="qty"
              id="qty"
              aria-label="Quantity"
              min="1"
              required
              disabled={submitting}
              onChange={(e) => {
                orderReference.current = null;
                setStockQuantity(e.target.value);
              }}
              value={stockQuantity}
            />
          </fieldset>
          <fieldset>
            <legend>Price</legend>
            <input
              type="number"
              name="price"
              id="price"
              aria-label="Price"
              min="0.01"
              step="0.01"
              required
              disabled={submitting}
              onChange={(e) => {
                orderReference.current = null;
                setStockPrice(e.target.value);
              }}
              value={stockPrice}
            />
          </fieldset>
        </div>
      </div>

      <div className="buttons">
        <span>{stock.name} · Order value ₹{formatAmount(stockQuantity * stockPrice)}</span>
        <div>
          <button className="btn btn-blue" type="submit" disabled={submitting}>
            {submitting ? "Saving…" : action}
          </button>
          <button className="btn btn-grey" type="button" onClick={closeBuyWindow} disabled={submitting}>
            Cancel
          </button>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  );
};

export default BuyActionWindow;
