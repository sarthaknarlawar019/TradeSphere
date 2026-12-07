import React from "react";

function Brokerage() {
  return (
    <div className="container">
      <div className="row p-5 mt-5 text-center border-top">
        <div className="col-8 p-4">
          <a href="#" style={{ textDecoration: "none" }}>
            <h3 className="fs-5">Brokerage Calculator</h3>
          </a>
          <ul
            style={{ textAlign: "left", lineHeight: "2", fontSize: "15px" }}
            className="text-muted"
          >
            <li>
              Calculate brokerage charges applicable to equity delivery trades
              and understand the overall cost of your investments.
            </li>

            <li>
              Estimate brokerage fees for intraday equity trading based on your
              buy price, sell price, and order quantity.
            </li>

            <li>
              Calculate applicable brokerage charges for futures and options
              trades across different market segments.
            </li>

            <li>
              View detailed exchange transaction charges, including NSE and BSE
              fees applicable to your trading activities.
            </li>

            <li>
              Calculate statutory charges such as GST, Securities Transaction
              Tax (STT), stamp duty, and SEBI turnover fees.
            </li>

            <li>
              Get a complete breakdown of your estimated trading expenses and
              understand the total cost before placing an order.
            </li>
          </ul>
        </div>
        <div className="col-4 p-4">
          <a href="#" style={{ textDecoration: "none" }}>
            <h3 className="fs-5">List of charges</h3>
          </a>
          <p
            className="text-muted mt-4"
            style={{
              fontSize: "15px",
              lineHeight: "2",
            }}
          >
            View detailed information about brokerage fees, transaction charges,
            statutory taxes, and other applicable charges on TradeSphere.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Brokerage;
