import React, { useRef, useState } from "react";
import api from "../api";
import { formatAmount } from "../holdingsTotals";
import useDashboardData from "../useDashboardData";
import "./PortfolioPages.css";

const transferDate = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

const Funds = () => {
  const { data, loading, error, retry } = useDashboardData("/funds");
  const [updatedFunds, setUpdatedFunds] = useState(null);
  const [type, setType] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [transferError, setTransferError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const pendingTransfer = useRef(null);
  const funds = updatedFunds || data;

  const openTransfer = (nextType) => {
    pendingTransfer.current = null;
    setType(nextType);
    setAmount("");
    setMessage("");
    setTransferError("");
  };

  const saveTransfer = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const [rupees, paise = ""] = amount.trim().replace(/^\./, "0.").split(".");
    const amountPaise = Number(rupees) * 100 + Number(paise.padEnd(2, "0"));
    if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(amount.trim()) ||
        !Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
      setTransferError("Enter a positive amount with up to two decimal places.");
      return;
    }

    setSubmitting(true);
    setTransferError("");
    setMessage("");

    try {
      pendingTransfer.current ??= {
        type, amountPaise, reference: crypto.randomUUID(), version: funds.version,
      };
      const { data: nextFunds } = await api.post("/funds/transfers", pendingTransfer.current);
      setUpdatedFunds(nextFunds);
      openTransfer("");
      setMessage(type === "deposit" ? "Paper funds added." : "Paper withdrawal recorded.");
    } catch (err) {
      const response = err.response?.data;
      if (response?.funds) {
        setUpdatedFunds(response.funds);
        pendingTransfer.current = null;
      }
      setTransferError(response?.message || "Unable to confirm the transfer. Try again to check its status.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="portfolio-page" aria-labelledby="funds-title">
      <header className="portfolio-page__header">
        <div>
          <h1 id="funds-title">Funds</h1>
          <p>Manage your paper trading balance. Transfers are simulated.</p>
        </div>
        {funds && (
          <div className="portfolio-page__actions">
            <button className="portfolio-button" type="button" disabled={submitting} onClick={() => openTransfer("deposit")}>
              Add funds
            </button>
            <button className="portfolio-button portfolio-button--secondary" type="button" disabled={submitting || funds.balancePaise === 0} onClick={() => openTransfer("withdrawal")}>
              Withdraw
            </button>
          </div>
        )}
      </header>

      {loading && <p className="portfolio-page__notice" role="status">Loading funds…</p>}
      {error && (
        <p className="portfolio-page__notice" role="alert">
          Unable to load funds.{" "}
          <button className="portfolio-button portfolio-button--secondary" type="button" onClick={retry}>Try again</button>
        </p>
      )}

      {funds && (
        <>
          <div className="portfolio-stat">
            <span>Available paper balance</span>
            <strong>₹{formatAmount(funds.balancePaise / 100)}</strong>
          </div>
          {message && <p role="status" className="portfolio-page__notice">{message}</p>}

          {type && (
            <form className="portfolio-transfer" onSubmit={saveTransfer}>
              <h2>{type === "deposit" ? "Add paper funds" : "Withdraw paper funds"}</h2>
              <label htmlFor="transfer-amount">Amount (₹)</label>
              <input
                id="transfer-amount"
                type="text"
                inputMode="decimal"
                value={amount}
                disabled={submitting}
                required
                onChange={(event) => {
                  pendingTransfer.current = null;
                  setTransferError("");
                  setAmount(event.target.value);
                }}
              />
              {transferError && <p role="alert" className="portfolio-value--loss">{transferError}</p>}
              <div className="portfolio-page__actions">
                <button className="portfolio-button" type="submit" disabled={submitting}>
                  {submitting ? "Saving…" : "Confirm transfer"}
                </button>
                <button className="portfolio-button portfolio-button--secondary" type="button" disabled={submitting} onClick={() => openTransfer("")}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          <h2 className="portfolio-page__subheading">Recent transfers</h2>
          {funds.transfers.length ? (
            <div className="portfolio-table order-table" role="region" aria-label="Recent transfers" tabIndex={0}>
              <table>
                <thead>
                  <tr><th scope="col">Transfer</th><th scope="col">Date</th><th scope="col">Amount (₹)</th></tr>
                </thead>
                <tbody>
                  {funds.transfers.map((transfer) => (
                    <tr key={transfer.reference}>
                      <td>{transfer.type === "deposit" ? "Deposit" : "Withdrawal"}</td>
                      <td><time dateTime={transfer.createdAt}>{transferDate.format(new Date(transfer.createdAt))}</time></td>
                      <td className={transfer.type === "deposit" ? "portfolio-value--profit" : undefined}>
                        {transfer.type === "deposit" ? "+" : "−"}{formatAmount(transfer.amountPaise / 100)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="portfolio-page__notice">Your paper deposits and withdrawals will appear here.</p>
          )}
        </>
      )}
    </section>
  );
};

export default Funds;
