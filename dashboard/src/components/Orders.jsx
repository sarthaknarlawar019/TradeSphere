import React from "react";
import { Link } from "react-router-dom";
import useDashboardData from "../useDashboardData";

const Orders = () => {
  const { data: orders, loading, error } = useDashboardData("/orders");

  if (loading) return <p role="status">Loading orders…</p>;
  if (error) return <p role="alert">Unable to load orders. Please refresh the page to try again.</p>;

  if (orders.length) {
    return (
      <>
        <h3 className="title">Orders ({orders.length})</h3>
        <div className="order-table">
          <table>
            <thead>
              <tr>
                <th>Instrument</th>
                <th>Type</th>
                <th>Qty.</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>{order.name}</td>
                  <td>{order.mode}</td>
                  <td>{order.qty}</td>
                  <td>{order.price.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  return (
    <div className="orders">
      <div className="no-orders">
        <p>You haven't placed any orders yet</p>

        <Link to={"/"} className="btn">
          Get started
        </Link>
      </div>
    </div>
  );
};

export default Orders;
