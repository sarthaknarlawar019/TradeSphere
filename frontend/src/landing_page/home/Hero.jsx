import React from 'react';
import { Link } from "react-router-dom";

function Hero() {
    return (
        <div className="container p-5 mb-5">
            <div className="row text-center">
                <img src="media/images/homeHero.png" alt="Hero banner" className='mb-5' />
                <h1 className='mt-5'>Invest in everything</h1>
                <p>Online platform to invest in stocks, derivatives, mutual funds, and more</p>
                <Link to="/signup" className="px-4 py-3 btn btn-primary fs-5 mb-5 w-auto mx-auto">Create an account</Link>
            </div>
        </div>
      );
}

export default Hero;
