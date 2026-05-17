import axios from 'axios';

// 1. Create a custom Axios instance with a pre-configured Base URL.
// All API requests will automatically prepend this baseURL so we don't have to specify it in every call.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// 2. Request Interceptor (The Security Checkpoint)
// Before *any* HTTP request is dispatched from the browser, this function runs.
api.interceptors.request.use((config) => {
  // Retrieve the stored JWT token from the browser's localStorage
  const token = localStorage.getItem('token');
  
  // If a valid token exists, attach it to the HTTP headers as a standard 'Bearer' authorization token
  if (token) config.headers.Authorization = `Bearer ${token}`;
  
  return config;
});

// 3. Response Interceptor (The Global Error Handler)
// This intercepts responses returning from the backend server before they are returned to the calling React code.
api.interceptors.response.use(
  (res) => res, // If the response is successful, return it untouched
  (err) => {
    // If the server rejects the request with an HTTP 401 Unauthorized error (token expired or modified)
    if (err.response?.status === 401) {
      // Wipe the stale tokens and session user data from the browser storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // If the user isn't currently trying to access the login page, redirect them back to the landing portal
      if (!window.location.pathname.startsWith('/login') && window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    
    // Pass the original error along to the React calling function so it can catch it
    return Promise.reject(err);
  }
);

export default api;
