const host = window.location.hostname;
const dashboardPort = process.env.REACT_APP_DASHBOARD_PORT || "3000";

export const apiUrl = (process.env.REACT_APP_API_URL || `http://${host}:3002`).replace(/\/$/, "");
export const dashboardUrl = process.env.REACT_APP_DASHBOARD_URL || `http://${host}:${dashboardPort}`;
