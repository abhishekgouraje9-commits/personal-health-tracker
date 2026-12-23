import axios from "axios";

// Only the public HTTPS API origin goes into the client bundle.
const configured = import.meta.env.VITE_API_URL?.trim();
export const API_BASE = (configured || (import.meta.env.DEV
  ? "http://localhost:8080"
  : "https://pht-api-gouraje.onrender.com")).replace(/\/+$/, "");

export const demoNotice = "Portfolio demo • Use a made-up email and fictional entries only. Accounts and data reset when the server sleeps or restarts. The first request may take a minute.";

// Demo restarts invalidate the session. Prompt for a fresh login instead of
// leaving a stale token on the dashboard.
axios.interceptors.response.use(response => response, error => {
  const request = error.config;
  const auth = request?.headers?.Authorization;
  if (request?.url?.startsWith(API_BASE + "/") &&
      error.response?.status === 401 && auth && auth === "Bearer " + localStorage.getItem("token")) {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("authChanged"));
    window.location.replace("/login");
  }
  return Promise.reject(error);
});
