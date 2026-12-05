import axios from 'axios';

export const TOKEN_KEY = 'siakad_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 25000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = String(error.config?.url || '');
    const isLoginRequest = url.includes('/auth/login');

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem(TOKEN_KEY);
      if (!window.location.pathname.startsWith('/login')) {
        window.location.replace('/login');
      }
    }

    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (!error) return fallback;
  if (error.code === 'ECONNABORTED') {
    return 'Permintaan memakan waktu terlalu lama. Periksa koneksi ke server backend.';
  }
  if (!error.response) {
    return 'Tidak dapat terhubung ke server. Pastikan backend sudah berjalan di http://localhost:5000.';
  }
  return error.response.data?.message || fallback;
}

export default api;
