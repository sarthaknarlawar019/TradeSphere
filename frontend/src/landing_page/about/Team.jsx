import React from "react";

function Team() {
  return (
    <div className="container">
      <div className="row p-3 mt-5 border-top">
        <h1 className="text-center">People</h1>
      </div>

      <div
        className="row p-3 text-muted"
        style={{ lineHeight: "1.8", fontSize: "1.1rem" }}
      >
        <div className="col-6 p-3 text-center">
          <img
            src="media/images/TradeSphereAbout.png"
            alt="TradeSphere Founder"
            style={{ borderRadius: "100%", width: "60%", objectFit: "contain" }}
          />

          <h4 className="text-dark">Sarthak Narlawar</h4>
          <h6 className="text-muted fw-normal">Founder & CEO</h6>
        </div>

        <div className="col-6 p-3">
          <p>
            TradeSphere was built with a vision to make stock market analysis
            simpler, smarter, and more accessible for everyone interested in
            financial markets.
          </p>

          <p>
            Our focus is on creating a platform that brings together useful
            market insights, stock analysis, and technology in one place,
            helping users better understand market movements and stock
            performance.
          </p>

          <p>
            We aim to simplify the way traders explore financial markets by
            providing an intuitive experience and meaningful information that
            supports better decision-making.
          </p>

          <p>
            At TradeSphere, we believe that technology and data can make market
            analysis more efficient. Our goal is to continuously improve the
            platform with useful features and a user-focused approach.
          </p>

          <p>
            Built with a passion for technology, innovation, and financial
            markets, TradeSphere represents our commitment to learning,
            building, and growing.
          </p>

          <p>
            Connect with us:
            <a href="#" className="text-decoration-none">
              {" "}
              LinkedIn
            </a>
            {" | "}
            <a href="#" className="text-decoration-none">
              GitHub
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Team;
