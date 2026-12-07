import React from "react";

function CreateTicket() {
  return (
    <div className="container" id="ticket-topics">
      <div className="row p-5 mt-5 mb-5">
        <h1 className="fs-5 text-center">
          To create a ticket, select a relevant topic
        </h1>
        <div className="col-4 p-5 mt-2 mb-2">
          <h4 id="account-opening">
            <i className="fa-solid fa-circle-plus me-2"></i>Account Opening
          </h4>
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Offline Account Opening
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Company, Partnership and HUF Accounts
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Non-Resident Indian (NRI) Accounts
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Online Account Opening
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Opening
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            TradeSphere IDFC FIRST Bank 3-in-1 Account
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Charges at TradeSphere
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Getting Started
          </span>
          <br />
        </div>

        <div className="col-4 p-5 mt-2 mb-2">
          <h4 className="">
            <i className="fa-solid fa-user me-2"></i>Account Settings
          </h4>
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Login and Password Issues
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Profile and Account Details
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Account Modification
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Account Closure
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Security and Two-Factor Authentication
          </span>
          <br />
        </div>

        <div className="col-4 p-5 mt-2 mb-2">
          <h4 id="trading-and-investments">
            <i className="fa-solid fa-chart-line me-2"></i>Trading & Investments
          </h4>
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Equity Delivery Trading
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Intraday Trading
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Futures and Options
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Stock Orders and Execution
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Holdings and Positions
          </span>
          <br />
        </div>

        <div className="col-4 p-5 mt-2 mb-2">
          <h4 id="funds-console">
            <i className="fa-solid fa-wallet me-2"></i>Funds Console and Coin
          </h4>
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Adding Funds to Your Account
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Withdrawing Funds
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Funds Statement and History
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Understanding Funds Console
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Buying Mutual Funds through Coin
          </span>
          <br />
        </div>

        <div className="col-4 p-5 mt-2 mb-2">
          <h4 id="ipo-and-mutual-funds">
            <i className="fa-solid fa-building-columns me-2"></i>IPO and Mutual
            Funds
          </h4>
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Applying for an IPO
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            IPO Allotment Status
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            IPO Payment and UPI Issues
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Mutual Fund Investments
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            SIP and Redemption
          </span>
          <br />
        </div>

        <div className="col-4 p-5 mt-2 mb-2">
          <h4>
            <i className="fa-solid fa-file-lines me-2"></i>Console and Reports
          </h4>
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Viewing Trade Reports
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Profit and Loss Statement
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Tax Reports and Documents
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Account Statements
          </span>
          <br />
          <span className="text-muted" style={{ lineHeight: "2.5" }}>
            Downloading Reports
          </span>
          <br />
        </div>
      </div>
    </div>
  );
}

export default CreateTicket;
