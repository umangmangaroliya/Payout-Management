import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Crucial to send HttpOnly cookies with requests
});

// Response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorResponse = error.response?.data;
    
    // Auto-logout/redirect on 401 Unauthorized
    if (error.response?.status === 401 && typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
      // Clear cookie client-side (redundancy) and redirect
      document.cookie = 'token=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT';
      window.location.href = '/login';
    }

    return Promise.reject({
      message: errorResponse?.message || error.message || 'An unexpected error occurred',
      status: error.response?.status,
      data: errorResponse?.data,
    });
  }
);

export default api;
