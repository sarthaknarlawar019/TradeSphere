import React, { useState } from "react";
import BuyActionWindow from "./BuyActionWindow";
import StockChart from "./StockChart";

const GeneralContext = React.createContext(null);

export const GeneralContextProvider = ({ children, market }) => {
  const [ticket, setTicket] = useState(null);
  const closeBuyWindow = () => setTicket(null);
  const stock = ticket && (market.data?.find((quote) => quote.name === ticket.stock.name) ?? ticket.stock);

  return (
    <GeneralContext.Provider value={{
      openBuyWindow: (stock, mode) => setTicket({ stock, mode }),
      openChart: (stock) => setTicket({ stock }),
      closeBuyWindow,
    }}>
      {children}
      {ticket?.mode && <BuyActionWindow key={`${stock.name}-${ticket.mode}`} stock={stock} mode={ticket.mode}
        quotesUnavailable={market.stale || market.loading || market.error} refreshQuotes={market.retry} />}
      {ticket && !ticket.mode && <StockChart key={stock.name} stock={stock} onClose={closeBuyWindow} />}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
