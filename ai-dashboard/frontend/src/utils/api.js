import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 60000,
});

api.interceptors.response.use(
  res => res.data,
  err => {
    const message = err.response?.data?.error || err.message || 'Request failed';
    return Promise.reject(new Error(message));
  }
);

export const uploadCSV = (file, onProgress) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => onProgress?.(Math.round((e.loaded * 100) / e.total))
  });
};

export const analyzeData = (sessionId, question) =>
  api.post('/analyze', { sessionId, question });

export const getSessionData = (sessionId) =>
  api.get(`/data/${sessionId}`);

export const getRows = (sessionId, page = 1, pageSize = 100) =>
  api.get(`/data/${sessionId}/rows`, { params: { page, pageSize } });

export default api;
