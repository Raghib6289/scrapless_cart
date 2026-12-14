import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 25000,
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("sc_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const hasToken = Boolean(localStorage.getItem("sc_token"));
      if (hasToken && !error.config?.url?.includes("/auth/login")) {
        localStorage.removeItem("sc_token");
        localStorage.removeItem("sc_user");
        window.dispatchEvent(new Event("sc-auth-expired"));
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
