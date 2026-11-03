import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const path = window.location.pathname;
      if (!['/login', '/register', '/'].includes(path)) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  },
);

export default api;
