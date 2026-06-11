import axios from "axios";
import { getStoredToken } from "../utils/storage";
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
  (err) => Promise.reject(err)
);

export default axiosAPI;
