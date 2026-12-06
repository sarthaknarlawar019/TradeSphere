import React from "react";
import { Link } from "react-router-dom";
import useDashboardData from "../useDashboardData";
import { getHoldingsTotals, formatAmount } from "../holdingsTotals";

const Summary = ({ user }) => {
  const { data: holdings, loading, error } = useDashboardData("/allHoldings");
  const { data: funds, loading: fundsLoading, error: fundsError } = useDashboardData("/funds");
  const { invested, currentValue, profit, change } = getHoldingsTotals(holdings || []);

  return (
    <>
      <div className="username">
        <h6>Hi, {user.name}!</h6>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Paper funds</p>
        </span>

        <div className="data">
          <div className="first">
            {funds && <h3>₹{formatAmount(funds.balancePaise / 100)}</h3>}
            {fundsLoading && <p role="status">Loading balance…</p>}
            {fundsError && <p role="alert">Unable to load the paper balance.</p>}
            <p>Available paper balance</p>
          </div>
          <hr />

          <div className="second">
            <Link to="/funds">Manage funds</Link>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>{holdings ? `Holdings (${holdings.length})` : "Holdings"}</p>
        </span>

        {loading && <p role="status">Loading holdings…</p>}
        {error && <p role="alert">Unable to load holdings. Please refresh the page to try again.</p>}
        {holdings && (
          <div className="data">
            <div className="first">
              <h3 className={profit < 0 ? "loss" : "profit"}>
                {formatAmount(profit)} <small>{change}</small>
              </h3>
              <p>P&L</p>
            </div>
            <hr />

            <div className="second">
              <p>
                Current Value <span>{formatAmount(currentValue)}</span>
              </p>
              <p>
                Investment <span>{formatAmount(invested)}</span>
              </p>
            </div>
          </div>
        )}
        <hr className="divider" />
      </div>
    </>
  );
};

export default Summary;
