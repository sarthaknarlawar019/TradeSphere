import React from "react";
import Menu from "./Menu";
import { formatAmount } from "../holdingsTotals";
import "./Workspace.css";

const closingSnapshot = {
  date: "2026-12-04",
  label: "4 Dec 2026 close",
  source: "https://upstox.com/news/market-news/stocks/market-wrap-dec-4-sensex-rises-430-pts-nifty-50-near-25-700-as-bank-stocks-rally-hcl-tech-axis-bank-lead-gains/article-204507/",
  indices: [
    { name: "NIFTY 50", value: 25698.90, change: 0.20 },
    { name: "SENSEX", value: 83796.94, change: 0.52 },
  ],
};

const TopBar = ({ user }) => (
  <header className="workspace-header">
    <section className="workspace-market" aria-label="Market indices">
      <dl className="workspace-market__quotes">
        {closingSnapshot.indices.map(({ name, value, change }) => (
          <div key={name} className="workspace-market__quote">
            <dt>{name}</dt>
            <dd>
              <span>{formatAmount(value)}</span>
              <span className={change > 0 ? "index-rise" : change < 0 ? "index-fall" : undefined}>
                {change > 0 ? "+" : ""}{change.toFixed(2)}%
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <a className="workspace-market__date" href={closingSnapshot.source}>
        <time dateTime={closingSnapshot.date}>{closingSnapshot.label}</time>
      </a>
    </section>
    <Menu user={user} />
  </header>
);

export default TopBar;
