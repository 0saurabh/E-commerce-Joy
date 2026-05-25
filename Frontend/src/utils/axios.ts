import axios, { AxiosHeaders } from "axios";

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const headers = AxiosHeaders.from(config.headers ?? {});

  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    headers.delete("Content-Type");
  } else if (config.data !== undefined && config.data !== null) {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
  }

  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("toytreasure.token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  config.headers = headers;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    let message =
      error?.response?.data?.message ??
      error?.message ??
      "Something went wrong. Please try again.";

    if (status === 401) {
      message = "Please log in as admin (admin@toy.dev)";
    } else if (status === 403) {
      message = "Admin access required";
    } else if (!error?.response) {
      message = "Cannot reach server. Is the backend running on port 5000?";
    }

    return Promise.reject(new Error(message));
  },
);

export default api;
