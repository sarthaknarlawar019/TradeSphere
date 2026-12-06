import React from "react";
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg border-bottom bg-white py-2 sticky-top site-nav" aria-label="Main navigation">
      <div className="container px-lg-5">
        <Link className="navbar-brand d-flex align-items-center me-5" to="/">
          <img
            src="/media/images/tradesphereLogo.svg"
            alt="TradeSphere"
            height="48"
            style={{ transform: "scale(1.3)" }}
          />
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarSupportedContent"
          aria-controls="navbarSupportedContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarSupportedContent">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-4">
            {[["/about", "About"], ["/product", "Product"], ["/pricing", "Pricing"], ["/support", "Support"]].map(([path, label]) => (
              <li className="nav-item" key={path}>
                <NavLink className="nav-link" to={path}>{label}</NavLink>
              </li>
            ))}
            <li className="nav-item">
              <Link className="btn site-sign-in my-2 my-lg-0" to="/login">Sign in</Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
