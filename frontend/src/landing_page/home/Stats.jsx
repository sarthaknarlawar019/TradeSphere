import React from 'react';

function Stats() {
    return ( 
        <div className="container p-3">
            <div className="row p-5">
                <div className="col-6 p-5">
                    <h1 className='fs-2 mb-5'>Trust with confidence</h1>
                    <h2 className='fs-4'>Smart market insights</h2>
                    <p className='text-muted'>Get real-time market insights, stock analysis and
                        data-driven information to make informed trading decisions.</p>
                    <h2 className='fs-4'>Track your portfolio</h2>
                    <p className='text-muted'>Monitor your investments, track portfolio performance
                        and manage your assets from one place.</p>
                    <h2 className='fs-4'>Built for every trader</h2>
                    <p className='text-muted'>Whether you are a beginner or an experienced trader,
                        TradeSphere helps you explore and understand the market.</p>
                    <h2 className='fs-4'>Secure and reliable</h2>
                    <p className='text-muted'>Experience a secure platform designed to keep your
                        trading activities and portfolio information protected.</p>
                </div>
                <div className="col-6 p-5">
                    <img src="media/images/ecosystem.png" style={{width: "90%"}} alt="TradeSphere ecosystem" />
                    <div className='text-center'>
                        <a href="/product" className='mx-5' style={{textDecoration:"none"}}>Explore More<i className="fa-solid fa-arrow-right-long"></i></a>
                        <a href="/signup">Start Trading<i className="fa-solid fa-arrow-right-long" style={{textDecoration:"none"}}></i></a>
                    </div>
                </div>
            </div>
        </div>
     );
}

export default Stats;