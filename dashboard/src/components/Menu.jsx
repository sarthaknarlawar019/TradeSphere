import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import api, { loginUrl } from "../api";

const menuItems = [
  ["/", "Dashboard"],
  ["/orders", "Orders"],
  ["/holdings", "Holdings"],
  ["/positions", "Positions"],
  ["/funds", "Funds"],
  ["/apps", "Apps"],
];

const Menu = () => {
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
    <div className="menu-container">
      <img src="/media/images/tradesphereLogo.svg" alt="TradeSphere Logo" style={{ width: "200px" }} />
      <div className="menus">
        <ul>
          {menuItems.map(([path, label]) => (
            <li key={path}>
              <NavLink to={path} end style={{ textDecoration: "none" }}>
                {({ isActive }) => <p className={isActive ? "menu selected" : "menu"}>{label}</p>}
              </NavLink>
            </li>
          ))}
        </ul>
        <hr />
        <button
          className="profile"
          onClick={handleLogout}
          type="button"
          disabled={loggingOut}
          style={{ background: "none", border: 0, padding: 0, font: "inherit" }}
        >
          <span className="avatar" aria-hidden="true">ZU</span>
          <span className="username">{loggingOut ? "Logging out…" : "Log out"}</span>
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  );
};

export default Menu;
