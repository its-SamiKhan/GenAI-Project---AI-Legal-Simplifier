import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
  logout: () => api.post('/auth/logout'),
  verifyToken: () => api.get('/auth/verify'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (currentPassword, newPassword) => 
    api.put('/auth/password', { currentPassword, newPassword }),
};

// Documents API
export const documentsAPI = {
  upload: (file, documentType) => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('documentType', documentType);
    
    return api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  getSummary: (documentId, language = 'en') => 
    api.get(`/documents/${documentId}/summary?language=${language}`),
  
  getClauses: (documentId, language = 'en') => 
    api.get(`/documents/${documentId}/clauses?language=${language}`),
  
  getRisks: (documentId, language = 'en') => 
    api.get(`/documents/${documentId}/risks?language=${language}`),
  
  getDocument: (documentId) => api.get(`/documents/${documentId}`),
  
  listDocuments: (page = 1, limit = 10) => 
    api.get(`/documents?page=${page}&limit=${limit}`),
  
  deleteDocument: (documentId) => api.delete(`/documents/${documentId}`),
};

// Chat API
export const chatAPI = {
  sendMessage: (message, sessionId, documentId, language = 'en') => 
    api.post('/chat/message', { message, sessionId, documentId, language }),
  
  getHistory: (sessionId) => api.get(`/chat/history/${sessionId}`),
  
  createSession: (documentId) => api.post('/chat/session', { documentId }),
  
  getSuggestions: (documentId, language = 'en') => 
    api.get(`/chat/suggestions/${documentId}?language=${language}`),
  
  askDocumentQuestion: (question, documentId, sessionId, language = 'en') => 
    api.post('/chat/document-question', { question, documentId, sessionId, language }),
  
  getLanguages: () => api.get('/chat/languages'),
  
  endSession: (sessionId) => api.delete(`/chat/session/${sessionId}`),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
