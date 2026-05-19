import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Attach stored JWT to every request so protected routes work without per-call headers
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Clear stale session and redirect when token is rejected
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      const path = window.location.pathname;
      const isPortal = path.startsWith('/portal');
      const isPublic =
        path === '/login' ||
        path === '/register' ||
        path === '/portal/login';

      if (!isPublic) {
        window.location.href = isPortal ? '/portal/login' : '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
