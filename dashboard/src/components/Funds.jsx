import React, { useRef, useState } from "react";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import api from "../api";
import { formatAmount } from "../holdingsTotals";
import useDashboardData from "../useDashboardData";
import "./PortfolioPages.css";

const transferDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const upiMethods = [
  { id: "phonepe", label: "PhonePe", logo: "/media/images/phonepe.svg", wordmark: true },
  { id: "google-pay", label: "Google Pay", logo: "/media/images/google-pay.png" },
  { id: "paytm", label: "Paytm", logo: "/media/images/paytm.png" },
];
const presets = [1000, 5000, 10000];

const Funds = () => {
  const { data, loading, error, retry } = useDashboardData("/funds");
  const [updatedFunds, setUpdatedFunds] = useState(null);
  const [type, setType] = useState("deposit");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState(upiMethods[0].id);
  const [message, setMessage] = useState("");
  const [transferError, setTransferError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const pendingTransfer = useRef(null);
  const funds = updatedFunds || data;
  const deposit = type === "deposit";
  const locked = submitting || pendingTransfer.current !== null;

  const changeType = (nextType) => {
    setType(nextType);
    setAmount("");
    setMessage("");
    setTransferError("");
  };

  const changeAmount = (value) => {
    setAmount(value);
    setTransferError("");
    setMessage("");
  };

  const saveTransfer = async (event) => {
    event.preventDefault();
    if (submitting) return;

    if (!pendingTransfer.current) {
      const value = amount.trim();
      const [rupees, paise = ""] = value.split(".");
      const amountPaise = Number(rupees) * 100 + Number(paise.padEnd(2, "0"));
      if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(value) ||
          !Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
        setTransferError("Enter a positive amount with up to two decimal places.");
        return;
      }
      if (!deposit && amountPaise > funds.balancePaise) {
        setTransferError("The withdrawal exceeds your available balance.");
        return;
      }
      pendingTransfer.current = {
        type,
        amountPaise,
        reference: crypto.randomUUID(),
        version: funds.version,
        ...(deposit && { method }),
      };
    }

    setSubmitting(true);
    setTransferError("");
    setMessage("");

    try {
      const { data: nextFunds } = await api.post("/funds/transfers", pendingTransfer.current);
      pendingTransfer.current = null;
      setUpdatedFunds(nextFunds);
      setAmount("");
      setMessage(deposit ? "Funds added." : "Withdrawal recorded.");
    } catch (err) {
      const response = err.response;
      if (response?.data?.funds) setUpdatedFunds(response.data.funds);
      if (response && [400, 409, 422].includes(response.status)) pendingTransfer.current = null;
      setTransferError(pendingTransfer.current
        ? "The transfer could not be confirmed. Retry to check its status."
        : response?.data?.message || "Unable to complete the transfer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="portfolio-page" aria-labelledby="funds-title">
      <header className="portfolio-page__header">
        <h1 id="funds-title">Funds</h1>
      </header>

      {loading && <p className="portfolio-page__notice" role="status">Loading funds…</p>}
      {error && (
        <p className="portfolio-page__notice" role="alert">
          Unable to load funds.{" "}
          <button className="workspace-text-button" type="button" onClick={retry}>Try again</button>
        </p>
      )}

      {funds && (
        <>
          <div className="funds-layout">
            <section className="funds-balance" aria-labelledby="balance-title">
              <AccountBalanceWalletOutlined />
              <h2 id="balance-title">Available balance</h2>
              <strong>₹{formatAmount(funds.balancePaise / 100)}</strong>
            </section>

            <form className="workspace-panel funds-form" onSubmit={saveTransfer}>
              <div className="workspace-segment" role="group" aria-label="Transfer type">
                <button type="button" aria-pressed={deposit} disabled={locked} onClick={() => changeType("deposit")}>Deposit</button>
                <button type="button" aria-pressed={!deposit} disabled={locked} onClick={() => changeType("withdrawal")}>Withdraw</button>
              </div>

              <label htmlFor="transfer-amount">Amount</label>
              <div className="funds-amount">
                <span aria-hidden="true">₹</span>
                <input
                  id="transfer-amount"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  disabled={locked}
                  required
                  onChange={(event) => changeAmount(event.target.value)}
                />
              </div>

              {deposit && (
                <>
                  <div className="funds-presets" aria-label="Suggested amounts" role="group">
                    {presets.map((value) => (
                      <button key={value} type="button" disabled={locked} onClick={() => changeAmount(String(value))}>
                        ₹{value.toLocaleString("en-IN")}
                      </button>
                    ))}
                  </div>
                  <fieldset className="funds-methods" disabled={locked}>
                    <legend>UPI</legend>
                    <div className="funds-methods__grid">
                      {upiMethods.map((option) => (
                        <label key={option.id} className="funds-method">
                          <input type="radio" name="upi-method" value={option.id} checked={method === option.id} onChange={() => setMethod(option.id)} />
                          <img className={option.wordmark ? "funds-method__logo funds-method__logo--wordmark" : "funds-method__logo"} src={option.logo} alt="" />
                          <span>{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}

              {transferError && <p role="alert" className="portfolio-value--loss">{transferError}</p>}
              {message && <p role="status" className="portfolio-value--profit">{message}</p>}
              {!deposit && funds.balancePaise === 0 && <p className="workspace-muted">Add funds before withdrawing.</p>}
              <p id="transfer-disclosure" className="workspace-muted">Deposits and withdrawals use simulated funds.</p>
              <button className="portfolio-button funds-form__submit" type="submit" aria-describedby="transfer-disclosure" disabled={submitting || (!deposit && funds.balancePaise === 0 && !locked)}>
                {submitting ? "Saving..." : locked ? "Retry transfer" : deposit ? "Add funds" : "Withdraw funds"}
              </button>
            </form>
          </div>

          <section className="workspace-panel overview-activity" aria-labelledby="transfers-title">
            <div className="workspace-panel__heading">
              <h2 id="transfers-title">Recent transfers</h2>
            </div>
            {funds.transfers.length ? (
              <div className="portfolio-table order-table" role="region" aria-label="Recent transfers" tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Transfer</th><th scope="col">Method</th>
                      <th scope="col">Date</th><th scope="col">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {funds.transfers.map((transfer) => {
                      const added = transfer.type === "deposit";
                      const provider = upiMethods.find((option) => option.id === transfer.method);
                      return (
                        <tr key={transfer.reference}>
                          <th scope="row">{added ? "Deposit" : "Withdrawal"}</th>
                          <td>{provider?.label || "Wallet"}</td>
                          <td><time dateTime={transfer.createdAt}>{transferDate.format(new Date(transfer.createdAt))}</time></td>
                          <td className={added ? "portfolio-value--profit" : undefined}>
                            {added ? "+" : "−"}₹{formatAmount(transfer.amountPaise / 100)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="workspace-empty">Your deposits and withdrawals will appear here.</p>
            )}
          </section>
        </>
      )}
    </section>
  );
};

export default Funds;
