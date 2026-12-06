import axios from "axios";

const host = window.location.hostname;
const frontendPort = process.env.REACT_APP_FRONTEND_PORT || "3001";
const frontendUrl = process.env.REACT_APP_FRONTEND_URL || `http://${host}:${frontendPort}`;
export const loginUrl = new URL("/login", frontendUrl).href;

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || `http://${host}:3002`,
  withCredentials: true,
  timeout: 15000,
});

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) {
    window.location.replace(loginUrl);
  }
  return Promise.reject(error);
});

export default api;
