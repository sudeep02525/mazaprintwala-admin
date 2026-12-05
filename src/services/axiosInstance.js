import axios from 'axios';

const rawUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const API_URL = rawUrl.endsWith('/api') ? rawUrl : `${rawUrl}/api`;

const TOKEN_KEY = 'admin_access_token';
const SESSION_HINT_KEY = 'admin_has_session';

export const setAdminAuthToken = (token) => {
  if (typeof window === 'undefined') return;
  try {
    if (token) window.sessionStorage.setItem(TOKEN_KEY, token);
    else window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
};

export const clearAdminAuthState = () => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    // ignore storage errors
  }
};

const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Client': 'admin',
  },
});

axiosInstance.defaults.headers.common['X-Client'] = 'admin';

axiosInstance.interceptors.request.use((config) => {
  if (typeof window !== 'undefined' && !config.headers?.Authorization) {
    try {
      const token = window.sessionStorage.getItem(TOKEN_KEY);
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // ignore storage errors
    }
  }
  return config;
});

let refreshPromise = null;

axiosInstance.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              `${API_URL}/auth/refresh`,
              {},
              {
                withCredentials: true,
                headers: { 'X-Client': 'admin' },
              }
            )
            .then((res) => {
              const nextToken = res?.data?.data?.accessToken || res?.data?.accessToken;
              if (nextToken) setAdminAuthToken(nextToken);
              return res;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const refreshRes = await refreshPromise;
        const nextToken = refreshRes?.data?.data?.accessToken || refreshRes?.data?.accessToken;
        if (nextToken) {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${nextToken}`;
        }
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        clearAdminAuthState();
        if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }
    const isClientExpectedError = error.response && (error.response.status >= 400 && error.response.status < 500);
    const message = error.response?.data?.message || error.message || 'Network error occurred';
    
    // Only log unexpected server errors (5xx/network) to console.error to avoid Next.js dev overlay on expected validation/auth errors
    if (!isClientExpectedError) {
      console.error('API Error:', message);
    }
    
    const customErr = new Error(message);
    customErr.response = error.response;
    return Promise.reject(customErr);
  }
);

export default axiosInstance;
