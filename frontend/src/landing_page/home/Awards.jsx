import React from "react";

function Awards() {
    return (
        <div className="container mt-5">
            <div className="row align-items-center">
                <div className="col-6 p-5">
                    <img src="media/images/largestBroker.svg" alt="" />
                </div>
                <div className="col-6 mt-4 p-5">
                    <h1>Explore the Markets with TradeSphere</h1>
                    <p className="mb-5">
                        Analyze markets with powerful insights:
                    </p>
                    <div className="row">
                        <div className="col-6">
                            <ul>
                                <li>
                                    <p>Stocks & ETFs</p>
                                </li>
                                <li>
                                    <p>Market Trends</p>
                                </li>
                                <li>
                                    <p>Technical Analysis</p>
                                </li>
                            </ul>
                        </div>
                        <div className="col-6">
                            <ul>
                                <li>
                                    <p>Portfolio Tracking</p>
                                </li>
                                <li>
                                    <p>Real-time Watchlists</p>
                                </li>
                                <li>
                                    <p>Trading Insights</p>
                                </li>
                            </ul>
                        </div>
                    </div>
                    <img src="media/images/pressLogos.png" alt="" style={{width: "90%"}} />
                </div>
            </div>
        </div>
    );
}

export default Awards;