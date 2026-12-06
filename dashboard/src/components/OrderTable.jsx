import React from "react";
import { formatAmount } from "../holdingsTotals";

const OrderTable = ({ orders, label, onCancel, cancelling }) => (
  <div
    className="portfolio-table order-table"
    role="region"
    aria-label={label}
    tabIndex={0}
  >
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
            <td>
              {order.mode === "BUY"
                ? "Buy"
                : order.mode === "SELL"
                  ? "Sell"
                  : order.mode}
            </td>
            <td>{order.qty}</td>
            <td>₹{formatAmount(order.price)}</td>
            <td>₹{formatAmount(order.price * order.qty)}</td>
            <td>
              {order.status ?? (order.filled ? "Executed" : "Recorded")}
              {order.rejectionReason && (
                <div className="workspace-muted">{order.rejectionReason}</div>
              )}
              {onCancel && order.status === "Pending" && (
                <div>
                  <button
                    className="workspace-text-button"
                    type="button"
                    disabled={Boolean(cancelling)}
                    aria-label={`Cancel ${order.mode.toLowerCase()} order for ${order.name}`}
                    onClick={() => onCancel(order._id)}
                  >
                    {cancelling === order._id ? "Cancelling…" : "Cancel"}
                  </button>
                </div>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default OrderTable;
