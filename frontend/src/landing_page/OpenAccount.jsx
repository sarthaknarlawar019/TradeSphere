import React from 'react';
import { Link } from "react-router-dom";

function OpenAccount() {
    return (
        <div className="container p-5 mb-5">
            <div className="row text-center">
                <h1 className='mt-5'>Open a TradeSphere account</h1>
                <p>Modern platforms and apps, ₹0 investment, and flat ₹20 intraday and F&O trades.</p>
                <Link to="/signup" className="px-4 py-3 btn btn-primary fs-5 mb-5 w-auto mx-auto">Create an account</Link>
            </div>
        </div>
      );
}

export default OpenAccount;
