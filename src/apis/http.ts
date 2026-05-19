import axios from "axios";
import {
  clearAllTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from "./auth";
import { ENDPOINTS } from "./endpoints";
import { parseApiError } from "./error";

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];
let refreshRejecters: Array<(reason: unknown) => void> = [];

export function setUnauthorizedHandler(handler: UnauthorizedHandler): void {
  unauthorizedHandler = handler;
}

function flushSubscribers(token: string) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
  refreshRejecters = [];
}

function rejectSubscribers(reason: unknown) {
  refreshRejecters.forEach((cb) => cb(reason));
  refreshSubscribers = [];
  refreshRejecters = [];
}

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 10000),
  headers: {
    "Content-Type": "application/json",
  },
});

http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!axios.isAxiosError(error) || !error.response) {
      return Promise.reject(error);
    }

    const { status, data } = error.response;
    const originalRequest = error.config;

    if (status !== 401 || !originalRequest) {
      return Promise.reject(parseApiError(data, status));
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearAllTokens();
      unauthorizedHandler?.();
      return Promise.reject(parseApiError(data, status));
    }

    // Queue concurrent 401s while a refresh is already in-flight
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        refreshSubscribers.push((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(http(originalRequest));
        });
        refreshRejecters.push(reject);
      });
    }

    isRefreshing = true;
    try {
      const { data: body } = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}${ENDPOINTS.auth.refresh}`,
        { refresh_token: refreshToken },
        { headers: { "Content-Type": "application/json" } },
      );
      const { access_token, refresh_token: newRefreshToken } = body.data.tokens;
      setAccessToken(access_token);
      setRefreshToken(newRefreshToken);
      flushSubscribers(access_token);
      originalRequest.headers.Authorization = `Bearer ${access_token}`;
      return http(originalRequest);
    } catch (refreshError) {
      clearAllTokens();
      unauthorizedHandler?.();
      rejectSubscribers(refreshError);
      return Promise.reject(parseApiError(data, status));
    } finally {
      isRefreshing = false;
    }
  },
);

export default http;
