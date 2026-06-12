import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('simplequiz_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function apiErrorMessage(error) {
  return (
    error.response?.data?.errors?.join(', ') ||
    error.response?.data?.message ||
    error.message ||
    'Something went wrong'
  );
}

export default api;
