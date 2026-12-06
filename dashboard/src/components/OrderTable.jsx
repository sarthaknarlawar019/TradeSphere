import React from "react";
import { formatAmount } from "../holdingsTotals";

const OrderTable = ({ orders, label }) => (
  <div className="portfolio-table order-table" role="region" aria-label={label} tabIndex={0}>
    <table>
      <thead>
        <tr>
          <th scope="col">Instrument</th>
          <th scope="col">Side</th>
          <th scope="col">Quantity</th>
          <th scope="col">Price</th>
          <th scope="col">Order value</th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order._id}>
            <th scope="row">{order.name}</th>
            <td><span className={`order-side order-side--${order.mode.toLowerCase()}`}>{order.mode}</span></td>
            <td>{order.qty}</td>
            <td>₹{formatAmount(order.price)}</td>
            <td>₹{formatAmount(order.price * order.qty)}</td>
            <td>{order.filled ? "Filled" : "Recorded"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default OrderTable;
