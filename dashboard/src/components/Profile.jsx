import React from "react";
import { initialsFor } from "./Menu";
import "./PortfolioPages.css";

const Profile = ({ user }) => (
  <section className="portfolio-page" aria-labelledby="profile-title">
    <header className="portfolio-page__header">
      <div>
        <h1 id="profile-title">Profile</h1>
        <p>TradeSphere account details.</p>
      </div>
    </header>

    <div className="workspace-panel profile-card">
      <div className="profile-card__header">
        <span
          className="workspace-avatar workspace-avatar--large"
          aria-hidden="true"
        >
          {initialsFor(user.name)}
        </span>
        <div>
          <h2>{user.name}</h2>
          <span className="workspace-tag">Trading account</span>
        </div>
      </div>
      <dl className="profile-card__details">
        <div>
          <dt>Full name</dt>
          <dd>{user.name}</dd>
        </div>
        <div>
          <dt>Email address</dt>
          <dd>{user.email}</dd>
        </div>
        <div>
          <dt>Account ID</dt>
          <dd>{user.id}</dd>
        </div>
      </dl>
    </div>
  </section>
);

export default Profile;
