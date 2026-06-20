import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Global request interceptor — attaches JWT token to every outbound request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('propspace_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Global response interceptor — handles 401 expiry globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('propspace_token');
      localStorage.removeItem('propspace_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
