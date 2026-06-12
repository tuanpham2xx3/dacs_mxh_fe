import axios from "axios";
import { clearAuthStorage, getStoredToken } from "../utils/storage";
import { API_BASE_URL } from "./apiConfig";

const configAxios = {
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
};

const axiosAPI = axios.create(configAxios);

axiosAPI.interceptors.request.use((config) => {
  const token = getStoredToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosAPI.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const status = err?.response?.status;

    if ((status === 401 || status === 403) && window.location.pathname !== "/login") {
      clearAuthStorage();
      window.location.replace("/login");
    }

    return Promise.reject(err);
  }
);

export default axiosAPI;
