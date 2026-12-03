import React from "react";
import Hero from "./Hero";
import LeftSection from "./LeftSection";
import RightSection from "./RightSection";
import Universe from "./Universe";

function ProductPage() {
  return (
    <>
      <Hero />

      <LeftSection
        imageURL="/media/images/tradesphere-terminal.png"
        productName="TradeSphere Terminal"
        productDescription="Experience smarter trading with real-time market insights, advanced charts, and powerful analytical tools. Analyze market trends and make informed trading decisions."
        tryDemo="#"
        learnMore="#"
        googlePlay="#"
        appStore="#"
      />

      <RightSection
        imageURL="/media/images/tradesphere-portfolio.png"
        productName="TradeSphere Portfolio"
        productDescription="Manage all your investments in one place. Track your holdings, monitor portfolio performance, analyze profits and losses, and stay updated with your investment journey."
        learnMore="#"
        style={{ maxWidth: "90%", height: "auto" }}
      />

      <LeftSection
        imageURL="/media/images/tradesphere-academy.png"
        productName="TradeSphere Academy"
        productDescription="Build your financial knowledge with educational resources. Learn stock market fundamentals, trading strategies, technical analysis, and investment concepts."
        tryDemo="#"
        learnMore="#"
        googlePlay="#"
        appStore="#"
      />

      <RightSection
        imageURL="/media/images/tradesphere-insights.png"
        productName="TradeSphere Insights"
        productDescription="Explore market trends, discover potential opportunities, and understand stock movements with meaningful insights and data-driven analysis."
        learnMore="#"
      />

      <LeftSection
        imageURL="/media/images/tradesphere-learn.png"
        productName="TradeSphere Learn"
        productDescription="Start your investing journey with beginner-friendly guides and practical learning resources. Develop your understanding of financial markets and become a more confident investor."
        tryDemo="#"
        learnMore="#"
        googlePlay="#"
        appStore="#"
      />
      <p className="text-center mb-5">
        Want to know more about our technology stack? Check out the
        TradeSphere.tech blog.
      </p>
      <Universe />
    </>
  );
}

export default ProductPage;
 