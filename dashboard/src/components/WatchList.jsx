import React, { useContext, useState } from "react";
import {
  BarChartOutlined, KeyboardArrowDown, KeyboardArrowUp, StarBorderRounded, StarRounded,
} from "@mui/icons-material";
import useDashboardData from "../useDashboardData";
import { formatAmount } from "../holdingsTotals";
import { DoughnutChart } from "./DoughnoutChart";
import GeneralContext from "./GeneralContext";
import "./WatchList.css";

const colors = [
  "#ff6384", "#36a2eb", "#ffce56", "#4bc0c0", "#9966ff",
  "#ff9f40", "#6cb36c", "#8b9af4", "#e37ab2",
];

const readFavorites = (storageKey) => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved.filter((name) => typeof name === "string") : [];
  } catch {
    return [];
  }
};

const WatchList = ({ userId }) => {
  const { data: instruments, loading, error, retry } = useDashboardData("/instruments", false);
  const storageKey = `tradesphere:watchlist:${userId}`;
  const [favorites, setFavorites] = useState(() => readFavorites(storageKey));
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [tapped, setTapped] = useState(null);
  const { openBuyWindow, openChart } = useContext(GeneralContext);
  const visible = (instruments || []).filter(({ name }) =>
    name.includes(query.trim().toUpperCase()) && (!favoritesOnly || favorites.includes(name)));

  const toggleFavorite = (name) => {
    const next = favorites.includes(name) ? favorites.filter((item) => item !== name) : [...favorites, name];
    setFavorites(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Favorites remain available for this session if browser storage is disabled.
    }
  };

  return (
    <aside className="watchlist-container trading-watchlist" id="watchlist" aria-label="Watchlist">
      <div className="search-container">
        <input
          id="instrument-search"
          className="search"
          type="search"
          aria-label="Search instruments"
          placeholder="Search eg: INFY, TCS"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {instruments && <span className="counts">{visible.length} / {instruments.length}</span>}
      </div>
      <div className="watchlist-filters" role="group" aria-label="Watchlist filter">
        <button type="button" aria-pressed={!favoritesOnly} onClick={() => setFavoritesOnly(false)}>Watchlist</button>
        <button type="button" aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(true)}>Favorites ({favorites.length})</button>
        <span>Reference prices</span>
      </div>
      {loading && <p className="workspace-empty" role="status">Loading instruments...</p>}
      {error && (
        <p className="workspace-empty" role="alert">
          Couldn’t load instruments. <button className="workspace-text-button" type="button" onClick={retry}>Retry</button>
        </p>
      )}
      {instruments && !visible.length && (
        <p className="workspace-empty" role="status">
          {favoritesOnly && !favorites.length ? "Star an instrument to save it here." : "No matching instruments."}
        </p>
      )}

      <ul className="watchlist-rows">
        {visible.map((stock) => {
          const starred = favorites.includes(stock.name);
          const tone = stock.isDown ? "down" : "up";
          return (
            <li key={stock.name} className={tapped === stock.name ? "watchlist-row--tapped" : undefined}>
              <button
                type="button"
                className={`watchlist-symbol ${tone}`}
                aria-label={`${stock.name} actions and chart`}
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
              <div className={`watchlist-quote ${tone}`}>
                <span>{stock.percent}</span>
                {stock.isDown ? <KeyboardArrowDown fontSize="small" /> : <KeyboardArrowUp fontSize="small" />}
                <span className="watchlist-price">₹{formatAmount(stock.price)}</span>
              </div>
              <div className="watchlist-row-actions">
                <button className="buy" type="button" aria-label={`Buy ${stock.name}`} onClick={() => openBuyWindow(stock, "BUY")}>Buy</button>
                <button className="sell" type="button" aria-label={`Sell ${stock.name}`} onClick={() => openBuyWindow(stock, "SELL")}>Sell</button>
                <button className="action" type="button" title="Price chart" aria-label={`Analyze ${stock.name}`} onClick={() => openChart(stock)}>
                  <BarChartOutlined fontSize="small" />
                </button>
                <button className="action watchlist-favorite" type="button" title="Favorite" aria-label={`Favorite ${stock.name}`} aria-pressed={starred} onClick={() => toggleFavorite(stock.name)}>
                  {starred ? <StarRounded fontSize="small" /> : <StarBorderRounded fontSize="small" />}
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
