import React from 'react';

function Education() {
    return ( 
        <div className="container mt-5">
            <div className="row">
                <div className="col-6">
                    <img src="media/images/education.svg" alt="" style={{width: "70%"}} />
                </div>
                <div className="col-6">
                    <h1 className='mb-3 fs-2'>Free and open market education</h1>
             <p>Learn the basics of stock markets, trading strategies and investment concepts.
                        TradeSphere helps you build your market knowledge and make informed decisions.
                    </p>
                    <a href="/about" style={{textDecoration:"none"}}>Market Education<i className="fa-solid fa-arrow-right-long"></i></a>
                    <p className='mt-5'>
                        Explore common trading questions, understand market terminology and
                        learn through practical examples.
                    </p>
                    <a href="/support" style={{textDecoration:"none"}}>Trading FAQs<i className="fa-solid fa-arrow-right-long"></i></a>
                </div>
            </div>
        </div>
     );
}

export default Education;