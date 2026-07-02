import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper to determine token type from URL
const getUrlType = (url) => {
  const cleanUrl = (url || '').replace(/^\//, '');
  if (cleanUrl.startsWith('candidate')) return 'candidate';
  if (cleanUrl.startsWith('admin')) return 'admin';
  if (cleanUrl.startsWith('public')) return 'public';
  return 'admin'; // default to admin for protected routes
};

// Request interceptor - attach correct token based on URL
api.interceptors.request.use(
  (config) => {
    const urlType = getUrlType(config.url);
    const adminToken = localStorage.getItem('admin_token');
    const candidateToken = localStorage.getItem('candidate_token');

    if (urlType === 'candidate' && candidateToken) {
      config.headers.Authorization = `Bearer ${candidateToken}`;
    } else if (urlType === 'admin' && adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    } else if (urlType === 'public') {
      // No token needed for public routes
    } else if (adminToken) {
      // Fallback to admin token for other authenticated routes
      config.headers.Authorization = `Bearer ${adminToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const urlType = getUrlType(error.config?.url);
      const currentPath = window.location.pathname;

      if (urlType === 'candidate') {
        localStorage.removeItem('candidate_token');
        localStorage.removeItem('candidate_user');
        if (!currentPath.startsWith('/candidate/login') && !currentPath.startsWith('/register')) {
          window.location.href = '/candidate/login';
        }
      } else {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        if (!currentPath.startsWith('/login') && !currentPath.startsWith('/register')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error.response?.data || error);
  }
);

export default api;