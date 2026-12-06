import React, { useEffect, useRef, useState } from "react";
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";
import useDashboardData, { quoteRefreshMs } from "../useDashboardData";
import { formatAmount, valueTone } from "../holdingsTotals";
import "./BuyActionWindow.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Filler,
);

const sessionDate = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});
const sessionTime = new Intl.DateTimeFormat("en-IN", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Kolkata",
});

const StockChart = ({ stock, onClose }) => {
  const dialog = useRef(null);
  const [date, setDate] = useState("");
  const path = `/instruments/${encodeURIComponent(stock.name)}/history`;
  const latest = useDashboardData(path, false, quoteRefreshMs);
  const historical = useDashboardData(
    date ? `${path}?date=${encodeURIComponent(date)}` : null,
    false,
  );
  const { data, loading, error, stale, retry } = date ? historical : latest;
  const previousDate = latest.data?.previousDate;
  const olderDates =
    latest.data?.sessions?.filter(
      (session) => session !== latest.data.date && session !== previousDate,
    ) ?? [];
  const points = data?.points ?? [];
  const chartVisible = points.length > 0 || !date;
  const prices = points.length
    ? points.map((point) => point.price)
    : [stock.price];
  const labels = points.length
    ? points.map((point) => sessionTime.format(new Date(point.at)))
    : ["Latest quote"];
  const trend = prices.at(-1) - prices[0];
  const color = trend < 0 ? "#ad302b" : trend > 0 ? "#16734c" : "#596b77";

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => modal.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="order-ticket stock-chart-dialog"
      aria-labelledby="stock-chart-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="stock-chart__header">
        <div>
          <h2 id="stock-chart-title">{stock.name}</h2>
          <p className="stock-chart__quote">
            <span className={valueTone(stock.tickChange)}>
              ₹{formatAmount(stock.price)}
            </span>
            <span className={valueTone(stock.change)}>{stock.percent}</span>
          </p>
        </div>
        <button
          type="button"
          className="portfolio-button portfolio-button--secondary"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <p className="workspace-muted">
        Previous close ₹{formatAmount(stock.previousClose)}
        {stock.openingPrice != null &&
          ` · Open ₹${formatAmount(stock.openingPrice)}`}
      </p>
      <div className="stock-chart__session">
        <p className="workspace-muted">
          {data?.preview
            ? "Illustrative session preview"
            : "Simulated prices · IST"}
          {data?.date && (
            <>
              {" "}
              ·{" "}
              <time dateTime={data.date}>
                {sessionDate.format(new Date(data.date))}
              </time>
            </>
          )}
        </p>
        {(previousDate || olderDates.length > 0 || date) && (
          <select
            className="workspace-input"
            aria-label="Trading session"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          >
            <option value="">Latest session</option>
            {previousDate && (
              <option value={previousDate}>
                Previous session · {sessionDate.format(new Date(previousDate))}
              </option>
            )}
            {olderDates.map((session) => (
              <option key={session} value={session}>
                {sessionDate.format(new Date(session))}
              </option>
            ))}
          </select>
        )}
      </div>
      {loading && <p role="status">Loading chart…</p>}
      {stale && (
        <p className="workspace-muted" role="status">
          Showing the last available simulated prices.
        </p>
      )}
      {error && (
        <p role="alert">
          Unable to load price history.{" "}
          <button
            type="button"
            className="workspace-text-button"
            onClick={retry}
          >
            Try again
          </button>
        </p>
      )}
      {data && !points.length && (
        <p className="workspace-muted">
          {date
            ? "No prices were recorded for this session."
            : "Showing the latest simulated quote. Price history will appear as quotes are recorded during trading hours."}
        </p>
      )}
      {chartVisible && (
        <div className="stock-chart__canvas">
          <Line
            role="img"
            aria-label={
              points.length
                ? `${data.preview ? "Illustrative price preview" : "Simulated intraday prices"} for ${stock.name}, from ₹${formatAmount(prices[0])} to ₹${formatAmount(prices.at(-1))}`
                : `Latest quote for ${stock.name}, ₹${formatAmount(stock.price)}`
            }
            data={{
              labels,
              datasets: [
                {
                  data: prices,
                  borderWidth: 1.5,
                  borderColor: color,
                  backgroundColor: color + "15",
                  fill: true,
                  pointRadius: prices.length === 1 ? 4 : 0,
                  pointHoverRadius: 4,
                  tension: 0.15,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              interaction: { intersect: false, mode: "index" },
              plugins: {
                legend: { display: false },
                tooltip: {
                  callbacks: {
                    label: (point) => `₹${formatAmount(point.parsed.y)}`,
                  },
                },
              },
              scales: {
                x: {
                  grid: { display: false },
                  ticks: { maxTicksLimit: 6, maxRotation: 0 },
                },
                y: {
                  position: "right",
                  ticks: {
                    maxTicksLimit: 6,
                    callback: (value) => `₹${formatAmount(value)}`,
                  },
                },
              },
            }}
          />
        </div>
      )}
    </dialog>
  );
};

export default StockChart;
