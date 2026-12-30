import axios from 'axios';

const TOKEN_KEY = 'finance-token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000' });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A 401 while a token is stored means that it expired, so tell AuthContext to log out.
api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && getToken()) window.dispatchEvent(new Event('session-expired'));
  return Promise.reject(error);
});

export const errorMessage = (error) =>
  error.response?.data?.message || 'Cannot reach the server. Check your connection and try again.';
