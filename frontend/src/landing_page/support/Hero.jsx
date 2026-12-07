import React from "react";

function Hero() {
  return (
    <section className="container-fluid" id="supportHero">
      <div className="p-5" id="supportWrapper">
        <h4>TradeSphere Support</h4>
        <a href="#ticket-topics">Browse support topics</a>
      </div>

      <div className="row p-5 m-3">
        <div className="col-6 p-5">
          <h1 className="fs-3 mb-4">How can we help you today?</h1>

          <p className="mb-4">
            Search for answers or explore our help topics to get the support you
            need.
          </p>

          <div className="support-search">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input type="text" placeholder="Example: How can I activate F&O?" />
          </div>

          <div className="mt-4">
            <p className="mb-2">Popular searches:</p>
            <div className="d-flex flex-wrap gap-3">
              <a href="#account-opening">Account Opening</a>
              <a href="#funds-console">Funds Transfer</a>
              <a href="#ipo-and-mutual-funds">IPO Applications</a>
              <a href="#trading-and-investments">F&O Activation</a>
            </div>
          </div>
        </div>

        <div className="col-6 p-5">
          <h1 className="fs-3 mb-4">Featured</h1>

          <ol className="featured-list">
            <li>
              <a href="/signup">How to open your TradeSphere account?</a>
            </li>
            <li>
              <a href="#funds-console">How to add or withdraw funds?</a>
            </li>
            <li>
              <a href="#trading-and-investments">How to activate Futures and Options?</a>
            </li>
            <li>
              <a href="#ipo-and-mutual-funds">How to apply for an IPO?</a>
            </li>
            <li>
              <a href="/pricing">Understanding brokerage and charges</a>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

export default Hero;
