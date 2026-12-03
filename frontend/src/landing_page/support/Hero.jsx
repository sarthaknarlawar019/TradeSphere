import React from "react";

function Hero() {
  return (
    <section className="container-fluid" id="supportHero">
      <div className="p-5" id="supportWrapper">
        <h4>TradeSphere Support</h4>
        <a href="#">
          Track Tickets{" "}
          <i className="fa-solid fa-arrow-up-right-from-square ms-1"></i>
        </a>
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
        <a href="#">Account Opening</a>
        <a href="#">Funds Transfer</a>
        <a href="#">IPO Applications</a>
        <a href="#">F&O Activation</a>
    </div>
          </div>
        </div>

        <div className="col-6 p-5">
          <h1 className="fs-3 mb-4">Featured</h1>

          <ol className="featured-list">
            <li>
              <a href="#">How to open your TradeSphere account?</a>
            </li>
            <li>
              <a href="#">How to add or withdraw funds?</a>
            </li>
            <li>
              <a href="#">How to activate Futures and Options?</a>
            </li>
            <li>
              <a href="#">How to apply for an IPO?</a>
            </li>
            <li>
              <a href="#">Understanding brokerage and charges</a>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

export default Hero;
