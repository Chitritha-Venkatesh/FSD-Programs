import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('quiz_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('quiz_token');
        localStorage.removeItem('quiz_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  getMe: () => api.get('/auth/me'),
};

export const quizAPI = {
  getAll: (params = {}) => api.get('/quizzes', { params }),
  getById: (id, includeAnswers = false) =>
    api.get(`/quizzes/${id}`, {
      params: includeAnswers ? { includeAnswers: 'true' } : {},
    }),
  create: (payload) => api.post('/quizzes', payload),
  update: (id, payload) => api.put(`/quizzes/${id}`, payload),
  remove: (id) => api.delete(`/quizzes/${id}`),
};

export const resultAPI = {
  submit: (payload) => api.post('/results', payload),
  getUserHistory: () => api.get('/results/user'),
  getById: (id) => api.get(`/results/${id}`),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getStudents: () => api.get('/admin/students'),
  getResults: (params = {}) => api.get('/admin/results', { params }),
};

export const analyticsAPI = {
  getStudentAnalytics: () => api.get('/analytics/student'),
};

export const bookmarkAPI = {
  getAll: () => api.get('/bookmarks'),
  toggle: (quizId, questionId) => api.post('/bookmarks/toggle', { quizId, questionId }),
  remove: (questionId) => api.delete(`/bookmarks/${questionId}`),
  evaluatePractice: (payload) => api.post('/bookmarks/evaluate', payload),
};

export const leaderboardAPI = {
  getTopStudents: () => api.get('/leaderboard'),
};

export default api;
