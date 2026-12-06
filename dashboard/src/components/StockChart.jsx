import React, { useEffect, useRef } from "react";
import { CategoryScale, Chart as ChartJS, Filler, LinearScale, LineElement, PointElement, Tooltip } from "chart.js";
import { Line } from "react-chartjs-2";
import useDashboardData from "../useDashboardData";
import { formatAmount } from "../holdingsTotals";
import "./BuyActionWindow.css";

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Filler);

const StockChart = ({ stock, onClose }) => {
  const dialog = useRef(null);
  const { data, loading, error, retry } = useDashboardData(
    `/instruments/${encodeURIComponent(stock.name)}/history`,
    false,
  );
  const color = stock.isDown ? "#c03e3e" : "#287b48";

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => modal.close();
  }, []);

  return (
    <dialog ref={dialog} className="order-ticket stock-chart-dialog" aria-labelledby="stock-chart-title" onCancel={(event) => {
      event.preventDefault();
      onClose();
    }}>
      <div className="stock-chart__header">
        <div>
          <h2 id="stock-chart-title">{stock.name}</h2>
          <p className="stock-chart__quote">
            ₹{formatAmount(stock.price)} <span style={{ color }}>{stock.percent}</span>
          </p>
        </div>
        <button type="button" className="portfolio-button portfolio-button--secondary" onClick={onClose}>Close</button>
      </div>
      <p className="workspace-muted">Simulated intraday prices · IST</p>
      {loading && <p role="status">Loading price chart...</p>}
      {error && (
        <p role="alert">Couldn’t load prices. <button type="button" className="workspace-text-button" onClick={retry}>Retry</button></p>
      )}
      {data && (
        <div className="stock-chart__canvas">
          <Line
            role="img"
            aria-label={`Simulated intraday prices for ${stock.name}, from ₹${formatAmount(data[0].price)} to ₹${formatAmount(stock.price)}`}
            data={{
              labels: data.map((point) => point.time),
              datasets: [{
                data: data.map((point) => point.price),
                borderWidth: 1.5,
                borderColor: color,
                backgroundColor: color + "15",
                fill: true,
                pointRadius: 0,
                pointHoverRadius: 4,
                tension: 0.15,
              }],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              interaction: { intersect: false, mode: "index" },
              plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: (point) => `₹${formatAmount(point.parsed.y)}` } },
              },
              scales: {
                x: { grid: { display: false }, ticks: { maxTicksLimit: 6, maxRotation: 0 } },
                y: { position: "right", ticks: { maxTicksLimit: 6, callback: (value) => `₹${formatAmount(value)}` } },
              },
            }}
          />
        </div>
      )}
    </dialog>
  );
};

export default StockChart;
