import axios from "axios";
import { useSyncExternalStore } from "react";

// Same-origin proxy keeps the HttpOnly cookie first-party on Vercel.
export const api = axios.create({
  baseURL: "/api",
  timeout: 20000,
  headers: { "X-PHT-Client": "web" }
});

export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"),
    String(date.getDate()).padStart(2,"0")].join("-");
}

const listeners = new Set();
let health = { status: "Connecting", ms: null, storage: "Checking" };
let pending;
let sessionGeneration = 0;

function subscribe(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}
export function useHealth() {
  return useSyncExternalStore(subscribe, () => health);
}
function publish(state) {
  health = state;
  listeners.forEach(fn => fn());
}

async function probe() {
  const deadline = Date.now() + 165000;
  publish({ status: "Connecting", ms: null, storage: "Checking" });
  while (Date.now() < deadline) {
    const start = performance.now();
    try {
      const { data } = await api.get("/healthz", { timeout: 8500 });
      if (data?.status === "up") {
        publish({ status: "Online", ms: Math.round(performance.now()-start),
          storage: data.storage === "persistent" ? "Persistent" : "Temporary" });
        return true;
      }
    } catch { /* The free service may still be waking up. Only retry GET. */ }
    publish({ status: "Starting", ms: null, storage: "Checking" });
    await new Promise(resolve => setTimeout(resolve, 4000));
  }
  publish({ status: "Unavailable", ms: null, storage: "Unknown" });
  return false;
}
export function checkHealth() {
  if (!pending) pending = probe().finally(() => { pending = undefined; });
  return pending;
}

export function setSession(authenticated) {
  sessionGeneration++;
  if (authenticated) localStorage.setItem("pht.signedIn","1");
  else localStorage.removeItem("pht.signedIn");
  window.dispatchEvent(new Event("authChanged"));
}
export const hasSessionHint = () => localStorage.getItem("pht.signedIn") === "1";

export async function logout() {
  try { await api.post("/auth/logout"); }
  catch (error) { if (error.response?.status !== 401) throw error; }
  setSession(false);
}

api.interceptors.request.use(config => {
  config.sessionGeneration = sessionGeneration;
  return config;
});
api.interceptors.response.use(response => {
  if (response.headers["content-type"]?.includes("text/html")) {
    checkHealth();
    throw new Error("API is starting");
  }
  return response;
}, error => {
  const config = error.config;
  if (error.response?.status === 401 && config?.sessionGeneration === sessionGeneration &&
      !config.url.startsWith("/auth/")) {
    setSession(false);
  }
  if (config?.url !== "/healthz" && (!error.response || error.response.status >= 502)) checkHealth();
  return Promise.reject(error);
});
