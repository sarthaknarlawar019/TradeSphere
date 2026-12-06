import React, { useContext, useState } from "react";
import { BarChartOutlined, KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import { formatAmount, valueTone } from "../holdingsTotals";
import { DoughnutChart } from "./DoughnoutChart";
import GeneralContext from "./GeneralContext";
import "./WatchList.css";

const colors = [
  "#ff6384", "#36a2eb", "#ffce56", "#4bc0c0", "#9966ff",
  "#ff9f40", "#6cb36c", "#8b9af4", "#e37ab2",
  "#5bbfd6", "#b98746", "#618d76", "#c37d67", "#9ba847", "#7b6aab",
];
const quoteTime = new Intl.DateTimeFormat("en-IN", {
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata",
});

const WatchList = ({ market }) => {
  const { data: instruments, loading, error, stale, retry } = market;
  const [query, setQuery] = useState("");
  const [tapped, setTapped] = useState(null);
  const { openBuyWindow, openChart } = useContext(GeneralContext);
  const marketOpen = instruments?.[0]?.marketOpen;
  const lastUpdated = instruments?.reduce((latest, { updatedAt }) =>
    updatedAt && updatedAt > latest ? updatedAt : latest, "");
  const search = query.trim().toUpperCase();
  const visible = (instruments || []).filter(({ name, displayName }) =>
    name.includes(search) || displayName?.toUpperCase().includes(search));

  return (
    <aside className="watchlist-container trading-watchlist" id="watchlist" aria-label="Watchlist">
      <div className="search-container">
        <input
          id="instrument-search"
          className="search"
          type="search"
          aria-label="Search instruments"
          placeholder="Search by symbol or name"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {instruments && <span className="counts">{visible.length} / {instruments.length}</span>}
      </div>
      <div className="watchlist-heading">
        <strong>Watchlist</strong>
        {instruments?.length > 0 && (
          <>
            <span title="Simulated market hours are 9:15 AM to 3:30 PM IST on trading days">
              {stale ? "Quote updates unavailable" : marketOpen ? "Market open" : "Market closed"}
            </span>
            <small>
              Simulated prices{!stale && marketOpen && " · Updated every 30 seconds"}
              {lastUpdated && <> · Last update <time dateTime={lastUpdated}>{quoteTime.format(new Date(lastUpdated))} IST</time></>}
            </small>
          </>
        )}
      </div>
      {loading && <p className="workspace-empty" role="status">Loading instruments…</p>}
      {error && (
        <p className="workspace-empty" role="alert">
          Unable to load instruments. <button className="workspace-text-button" type="button" onClick={retry}>Try again</button>
        </p>
      )}
      {instruments && !visible.length && (
        <p className="workspace-empty" role="status">
          No matching instruments.
        </p>
      )}

      <ul className="watchlist-rows">
        {visible.map((stock) => {
          const priceTone = valueTone(stock.tickChange) ?? "";
          return (
            <li key={stock.name} className={tapped === stock.name ? "watchlist-row--tapped" : undefined}>
              <button
                type="button"
                className={`watchlist-symbol ${priceTone}`}
                aria-label={`${stock.name} actions`}
                title={stock.displayName}
                onClick={() => {
                  if (window.matchMedia("(hover: none)").matches) {
                    setTapped(tapped === stock.name ? null : stock.name);
                  } else {
                    openChart(stock);
                  }
                }}
              >
                {stock.name}
              </button>
              <div className="watchlist-quote">
                <span title="Change from previous close" className={valueTone(stock.change)}>{stock.percent}</span>
                {stock.tickChange < 0 && <KeyboardArrowDown className={priceTone} fontSize="small" />}
                {stock.tickChange > 0 && <KeyboardArrowUp className={priceTone} fontSize="small" />}
                <span className={`watchlist-price ${priceTone}`} title="Price movement since the previous simulated quote">
                  ₹{formatAmount(stock.price)}
                </span>
              </div>
              <div className="watchlist-row-actions">
                <button className="buy" type="button" aria-label={`Buy ${stock.name}`} onClick={() => openBuyWindow(stock, "BUY")}>Buy</button>
                <button className="sell" type="button" aria-label={`Sell ${stock.name}`} onClick={() => openBuyWindow(stock, "SELL")}>Sell</button>
                <button className="watchlist-chart-button" type="button" title="Price chart"
                  aria-label={`Price chart for ${stock.name}`} onClick={() => openChart(stock)}>
                  <BarChartOutlined fontSize="small" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {instruments?.length > 0 && (
        <section className="watchlist-chart" aria-label="Watchlist price comparison">
          <DoughnutChart
            data={{
              labels: instruments.map((stock) => stock.name),
              datasets: [{
                label: "Price (₹)",
                data: instruments.map((stock) => stock.price),
                backgroundColor: colors.map((color) => color + "80"),
                borderColor: colors,
                borderWidth: 1,
              }],
            }}
          />
        </section>
      )}
    </aside>
  );
};

export default WatchList;
