import React from 'react';
import Brokerage from './Brokerage';
import Hero from './Hero';
import OpeaAccount from "../OpenAccount"

function PricingPage() {
    return ( 
        <>
            <Hero />
            <OpeaAccount />
            <Brokerage />
        </>
     );
}

export default PricingPage;