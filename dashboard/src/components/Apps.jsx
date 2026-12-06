import React from "react";
import "./Apps.css";

const platforms = [
  { image: "spherecase.png", name: "SphereCase", description: "Thematic investment platform" },
  { image: "spherestream.png", name: "SphereStream", description: "Algo and strategy platform" },
  { image: "sphereoptions.png", name: "SphereOptions", description: "Options trading platform" },
  { image: "spherefunds.png", name: "SphereFunds", description: "Asset management platform" },
  { image: "spherebonds.png", name: "SphereBonds", description: "Bonds investment platform" },
  { image: "spherecover.png", name: "SphereCover", description: "Insurance and protection platform" },
];

function Apps() {
  return (
    <section className="apps-universe" aria-labelledby="apps-universe-title">
      <header className="apps-universe__header">
        <h1 id="apps-universe-title">The TradeSphere Universe</h1>
        <p>
          Extend your trading and investment experience even further with our
          partner platforms.
        </p>
      </header>

      <ul className="apps-universe__grid">
        {platforms.map(({ image, name, description }) => (
          <li className="apps-universe__platform" key={name}>
            <img src={`/media/images/${image}`} alt={`${name} · ${description}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Apps;
