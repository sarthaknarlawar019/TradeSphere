import React from "react";

function Navbar() {
  return (
    <nav
      className="navbar navbar-expand-lg border-bottom"
      style={{ backgroundColor: "#FFF" }}
    >
      <div className="container-fluid px-4">
        <a className="navbar-brand" href="/">
          <img
            src="/media/images/tradesphereLogo.svg"
            alt="TradeSphere"
            height="50"
          />
        </a>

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
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">
            <li className="nav-item">
              <a className="nav-link active" href="/">
                Signup
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link active" href="/about">
                About
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link active" href="/pricing">
                Product
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link active" href="/login">
                Pricing
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
