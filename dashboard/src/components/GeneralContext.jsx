import React, { useState } from "react";
import BuyActionWindow from "./BuyActionWindow";
import StockChart from "./StockChart";

const GeneralContext = React.createContext(null);

export const GeneralContextProvider = ({ children }) => {
  const [ticket, setTicket] = useState(null);
  const closeBuyWindow = () => setTicket(null);

  return (
    <GeneralContext.Provider value={{
      openBuyWindow: (stock, mode) => setTicket({ stock, mode }),
      openChart: (stock) => setTicket({ stock }),
      closeBuyWindow,
    }}>
      {children}
      {ticket?.mode && <BuyActionWindow key={`${ticket.stock.name}-${ticket.mode}`} {...ticket} />}
      {ticket && !ticket.mode && <StockChart key={ticket.stock.name} stock={ticket.stock} onClose={closeBuyWindow} />}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
