import React from "react";

function Universe() {
  return (
    <div className="container mt-5" id="investment-offerings">
      <div className="row text-center">
        <h1>The TradeSphere Universe</h1>
        <p className="text-muted">
          Extend your trading and investment experience even further with our
          partner platforms.
        </p>

        <div className="col-4 p-3 mt-5">
          <img src="/media/images/spherecase.png" height="100" alt="Spherecase thematic investment platform" />
          <p className="text-muted mt-3">Thematic investment platform</p>
        </div>

        <div className="col-4 p-3 mt-5">
          <img src="/media/images/spherestream.png" height="100" alt="Spherestream algo and strategy platform" />
          <p className="text-muted mt-3">Algo and strategy platform</p>
        </div>

        <div className="col-4 p-3 mt-5">
          <img src="/media/images/sphereoptions.png" height="100" alt="Sphereoptions options trading platform" />
          <p className="text-muted mt-3">Options trading platform</p>
        </div>

        <div className="col-4 p-3 mt-5">
          <img src="/media/images/spherefunds.png" height="100" alt="Spherefunds asset management platform" />
          <p className="text-muted mt-3">Asset management platform</p>
        </div>

        <div className="col-4 p-3 mt-5">
          <img src="/media/images/spherebonds.png" height="100" alt="Spherebonds bonds investment platform" />
          <p className="text-muted mt-3">Bonds investment platform</p>
        </div>

        <div className="col-4 p-3 mt-5">
          <img src="/media/images/spherecover.png" height="100" alt="Spherecover insurance and protection platform" />
          <p className="text-muted mt-3">Insurance and protection platform</p>
        </div>
        <button className='p-3 btn btn-primary fs-5 mb-5' style={{width: "20%", margin:"0 auto"}}>Signup Now</button>
      </div>
    </div>
  );
}

export default Universe;
