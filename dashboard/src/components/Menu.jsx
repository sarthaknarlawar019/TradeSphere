import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import api, { loginUrl } from "../api";

const menuItems = [
  ["/", "Dashboard"],
  ["/orders", "Orders"],
  ["/holdings", "Holdings"],
  ["/positions", "Positions"],
  ["/funds", "Funds"],
  ["/apps", "Apps"],
];

export const initialsFor = (name) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();

const Menu = ({ user }) => {
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    setLoggingOut(true);
    setError("");
    try {
      await api.post("/logout");
      window.location.replace(loginUrl);
    } catch {
      setError("Unable to log out. Please try again.");
      setLoggingOut(false);
    }
  };

  return (
    <>
      <div className="workspace-header__inner">
        <Link className="workspace-brand" to="/">
          <img src="/media/images/tradesphereLogo.svg" alt="TradeSphere" />
        </Link>
        <nav className="workspace-nav" aria-label="Trading dashboard">
          {menuItems.map(([path, label]) => (
            <NavLink key={path} to={path} end>{label}</NavLink>
          ))}
        </nav>
        <div className="workspace-account">
          <NavLink to="/profile" className="workspace-account__profile">
            <span className="workspace-avatar" aria-hidden="true">{initialsFor(user.name)}</span>
            Profile
          </NavLink>
          <button className="workspace-logout" type="button" onClick={handleLogout} disabled={loggingOut}>
            {loggingOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      </div>
      {error && <p className="workspace-header__error" role="alert">{error}</p>}
    </>
  );
};

export default Menu;
