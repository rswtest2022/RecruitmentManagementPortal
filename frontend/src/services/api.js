import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach token
api.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem('admin_token');
    const candidateToken = localStorage.getItem('candidate_token');

    if (config.url?.startsWith('admin') || (!config.url?.startsWith('candidate') && !config.url?.startsWith('public'))) {
      if (adminToken) config.headers.Authorization = `Bearer ${adminToken}`;
    } else if (config.url?.startsWith('candidate')) {
      if (candidateToken) config.headers.Authorization = `Bearer ${candidateToken}`;
    } else if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        // Check if it's a token expiry
        const url = error.config?.url || '';
        if (url.startsWith('candidate')) {
          localStorage.removeItem('candidate_token');
          localStorage.removeItem('candidate_user');
          if (!window.location.pathname.startsWith('/candidate/login') && !window.location.pathname.startsWith('/register')) {
            window.location.href = '/candidate/login';
          }
        } else {
          localStorage.removeItem('admin_token');
          localStorage.removeItem('admin_user');
          if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
            window.location.href = '/login';
          }
        }
      }
      return Promise.reject(error.response?.data || error);
    }
    return Promise.reject(error);
  }
);

export default api;