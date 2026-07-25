import axios from "axios";

const api = axios.create({
  // VITE_API_BASE_URL must be set in the Vercel dashboard (or .env.local for local dev).
  // There is NO localhost fallback — if the env var is missing the app will throw
  // clearly rather than silently sending requests to a dead local server.
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

// Attach the JWT to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401 (expired/invalid token)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
