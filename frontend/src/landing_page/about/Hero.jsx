import React from "react";

function Hero() {
  return (
    <div className="container">
      <div className="row p-5 mb-5">
        <h1
          className="fs-2 text-center fw-normal"
          style={{ lineHeight: "1.6" }}
        >
          Empowering traders with smarter insights.
          <br />
          Making market analysis simpler with technology.
        </h1>
      </div>

      <div
        className="row p-5 mt-5 border-top text-muted"
        style={{ lineHeight: "1.9", fontSize: "1.1rem" }}
      >
        <div className="col-6 p-5">
          <p>
            TradeSphere aims to make stock market analysis more accessible,
            intuitive, and insightful for everyone.
          </p>

          <p>
            We believe that every trader should have access to reliable tools
            and meaningful market insights to better understand market
            movements.
          </p>

          <p>
            Our focus is on simplifying complex financial information through
            technology and a seamless user experience.
          </p>
        </div>

        <div className="col-6 p-5">
          <p>
            From tracking market trends to understanding stock performance,
            TradeSphere brings essential trading insights together in one place.
          </p>

          <p>
            By combining technology, data, and simplicity, we aim to help users
            make more informed investment and trading decisions.
          </p>

          <p>
            <a
              href="/about"
              className="text-decoration-none"
              style={{ color: "#387ed1" }}
            >
              Discover TradeSphere →
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Hero;
