import React from 'react';

function Pricing() {
    return ( 
        <div className="container mb-5">
            <div className="row">
                <div className="col-4">
                    <h1 className='mb-3 fs-2'>Unbeatable price</h1>
                    <p>
                        TradeSphere offers simple and transparent pricing, giving you access
                        to market insights, stock analysis and portfolio tracking without
                        complicated charges.
                    </p>
                    <a href="/pricing" style={{textDecoration:"none"}}>See pricing<i className="fa-solid fa-arrow-right-long"></i></a>
                </div>
                <div className="col-2"></div>
                <div className="col-6 mb-5">
                    <div className="row text-center">
                        <div className="col p-3 border">
                            <h1 className='mb-3'>₹0</h1>
                            <p>Account opening charges</p>
                        </div>
                        <div className="col p-3 border">
                            <h1 className='mb-3'>₹20</h1>
                            <p>Intraday and F&O brokerage per executed order</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
     );
}

export default Pricing;