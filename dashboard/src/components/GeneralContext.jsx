import React, { useState } from "react";

import BuyActionWindow from "./BuyActionWindow";

const GeneralContext = React.createContext({
  openBuyWindow: (stock, mode) => {},
  closeBuyWindow: () => {},
});

export const GeneralContextProvider = (props) => {
  const [order, setOrder] = useState(null);

  const handleOpenBuyWindow = (stock, mode) => {
    setOrder({ stock, mode });
  };

  const handleCloseBuyWindow = () => {
    setOrder(null);
  };

  return (
    <GeneralContext.Provider
      value={{
        openBuyWindow: handleOpenBuyWindow,
        closeBuyWindow: handleCloseBuyWindow,
      }}
    >
      {props.children}
      {order && <BuyActionWindow key={`${order.stock.name}-${order.mode}`} {...order} />}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
