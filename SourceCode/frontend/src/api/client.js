import axios from 'axios';

export const AUTH_STORAGE_KEY = 'wildpeak_auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
});

// Attach the JWT token (if the user is logged in) to every request.
api.interceptors.request.use((config) => {
  try {
    const saved = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY));
    if (saved?.token) {
      config.headers.Authorization = `Bearer ${saved.token}`;
    }
  } catch {
    /* ignore corrupted storage */
  }
  return config;
});

// If the token expired or is invalid, log the user out and go to the login page.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const hadToken = !!localStorage.getItem(AUTH_STORAGE_KEY);
    const isAuthCall = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && hadToken && !isAuthCall) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/** Pulls a human-readable message out of any API error. */
export function errorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ERR_NETWORK') return 'Sunucuya ulaşılamıyor. Backend çalışıyor mu?';
  return 'Bir şeyler ters gitti. Lütfen tekrar dene.';
}

export default api;
