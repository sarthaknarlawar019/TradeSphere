import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import Apps from "./Apps";
import Funds from "./Funds";
import Holdings from "./Holdings";

import Orders from "./Orders";
import Positions from "./Positions";
import Profile from "./Profile";
import Summary from "./Summary";
import WatchList from "./WatchList";
import { GeneralContextProvider } from "./GeneralContext";
import useDashboardData, { quoteRefreshMs } from "../useDashboardData";

const Dashboard = ({ user }) => {
  const market = useDashboardData("/instruments", false, quoteRefreshMs);
  return (
    <div className="dashboard-container">
      <GeneralContextProvider market={market}>
        <WatchList market={market} />
      </GeneralContextProvider>
      <main className="content workspace-content">
        <Routes>
          <Route path="/" element={<Summary user={user} />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/holdings" element={<Holdings />} />
          <Route path="/positions" element={<Positions />} />
          <Route path="/funds" element={<Funds />} />
          <Route path="/apps" element={<Apps />} />
          <Route path="/profile" element={<Profile user={user} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default Dashboard;
