import React from "react";
import "../index.css";

function Footer() {
  return (
    <footer style={{ backgroundColor: "rgb(250, 250, 250)" }}>
      <div className="container border-top mt-5">
        <div className="row m-5">
          <div className="col">
            <img
              src="/media/images/tradesphereLogo.svg"
              alt="TradeSphere"
              height="48"
              style={{ transform: "scale(1.3)" }}
            />
            <p className="text-muted mt-4">
              &copy;2026 TradeSphere Technologies. All rights reserved.
            </p>
            <div className="d-flex gap-3 fs-5 mt-3">
              <a
                href="https://www.linkedin.com/"
                aria-label="LinkedIn"
                className="text-dark"
              >
                <i
                  className="fa-brands fa-linkedin"
                  style={{ color: "#0A66C2" }}
                ></i>
              </a>
              <a
                href="https://www.facebook.com/"
                aria-label="Facebook"
                className="text-dark"
              >
                <i
                  className="fa-brands fa-facebook"
                  style={{ color: "#1877F2" }}
                ></i>
              </a>
              <a
                href="https://github.com/"
                aria-label="GitHub"
                className="text-dark"
              >
                <i
                  className="fa-brands fa-github"
                  style={{ color: "#181717" }}
                ></i>
              </a>
              <a
                href="https://t.me/"
                aria-label="Telegram"
                className="text-dark"
              >
                <i
                  className="fa-brands fa-telegram"
                  style={{ color: "#26A5E4" }}
                ></i>
              </a>
              <a
                href="https://www.instagram.com/"
                aria-label="Instagram"
                className="text-dark"
              >
                <i
                  className="fa-brands fa-instagram"
                  style={{ color: "#E4405F" }}
                ></i>
              </a>
            </div>
          </div>
          <div className="col">
            <p className="fw-semibold mb-2">Company</p>
            <div className="d-flex flex-column align-items-start gap-1">
              <a href="/about" className="text-dark text-decoration-none">
                About
              </a>
              <a href="/products" className="text-dark text-decoration-none">
                Products
              </a>
              <a href="/pricing" className="text-dark text-decoration-none">
                Pricing
              </a>
              <a href="/referral" className="text-dark text-decoration-none">
                Referral programme
              </a>
              <a href="/careers" className="text-dark text-decoration-none">
                Careers
              </a>
              <a href="/tech" className="text-dark text-decoration-none">
                TradeSphere.tech
              </a>
              <a href="/press" className="text-dark text-decoration-none">
                Press &amp; media
              </a>
              <a href="/csr" className="text-dark text-decoration-none">
                TradeSphere cares (CSR)
              </a>
            </div>
          </div>
          <div className="col">
            <p className="fw-semibold mb-2">Support</p>
            <div className="d-flex flex-column align-items-start gap-1">
              <a href="/contact" className="text-dark text-decoration-none">
                Contact
              </a>
              <a href="/support" className="text-dark text-decoration-none">
                Support portal
              </a>
              <a href="/blog" className="text-dark text-decoration-none">
                Z-Connect blog
              </a>
              <a href="/charges" className="text-dark text-decoration-none">
                List of charges
              </a>
              <a href="/resources" className="text-dark text-decoration-none">
                Downloads and resources
              </a>
            </div>
          </div>
          <div className="col">
            <p className="fw-semibold mb-2">Account</p>
            <div className="d-flex flex-column align-items-start gap-1">
              <a href="/signup" className="text-dark text-decoration-none">
                Open an account
              </a>
              <a
                href="/fund-transfer"
                className="text-dark text-decoration-none"
              >
                Fund transfer
              </a>
              <a href="/challenge" className="text-dark text-decoration-none">
                60 day challenge
              </a>
            </div>
          </div>
        </div>

        <div className="mt-5 text-muted" style={{ fontSize: "14px" }}>
          <p>
            TradeSphere is a financial market analysis and portfolio tracking
            platform designed to make financial markets more accessible. It
            provides users with tools to explore market trends, analyze stocks,
            monitor portfolios, and understand financial information through an
            intuitive digital experience.
          </p>

          <p>
            The platform brings together market insights, analytical tools,
            portfolio monitoring, watchlists, and financial information to help
            users stay informed about market developments. TradeSphere aims to
            support informed decision-making by making complex financial
            information easier to explore and understand.
          </p>

          <p>
            All information, market data, charts, research, and analytical
            insights available on this platform are provided strictly for
            educational and informational purposes. Nothing presented on
            TradeSphere constitutes investment advice, financial advice, trading
            recommendations, or an offer to buy or sell any financial
            instrument.
          </p>

          <p>
            Investments in equity shares, derivatives, mutual funds, and other
            financial instruments are subject to market risks. Market prices may
            fluctuate due to economic conditions, company performance, market
            movements, and other factors. Users should conduct independent
            research and evaluate their financial objectives and risk tolerance
            before making investment decisions.
          </p>

          <p>
            Market data, financial information, and other content displayed on
            TradeSphere may be obtained from third-party providers and external
            APIs. While efforts may be made to maintain reliable information,
            TradeSphere does not guarantee the accuracy, completeness,
            timeliness, or uninterrupted availability of such data.
          </p>

          <p>
            TradeSphere is an independent technology platform and is not
            affiliated with, endorsed by, or associated with any stock exchange,
            brokerage firm, or financial institution unless explicitly stated.
          </p>
        </div>
        <div className="border-top mt-4 pt-3 text-muted small text-center">
          <p className="mb-2 legal-link">© 2026 TradeSphere. All rights reserved.</p>

          <div className="d-flex flex-wrap justify-content-center gap-3">
            <a
              href="/privacy-policy"
              className="text-muted text-decoration-none legal-link"
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              className="text-muted text-decoration-none legal-link"
            >
              Terms &amp; Conditions
            </a>
            <a
              href="/disclaimer"
              className="text-muted text-decoration-none legal-link"
            >
              Disclaimer
            </a>
            <a
              href="/disclosures"
              className="text-muted text-decoration-none legal-link"
            >
              Disclosures
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
