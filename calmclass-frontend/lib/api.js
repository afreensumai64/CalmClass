import axios from 'axios';

// Base API URL from environment variable or default to localhost
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage if available
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken');
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// ============ Authentication APIs ============

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @returns {Promise} API response with user data and token
 */
export const registerUser = async (userData) => {
  try {
    const response = await api.post('/api/auth/register', userData);
    if (response.data.token) {
      localStorage.setItem('authToken', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise} API response with user data and token
 */
export const loginUser = async (email, password) => {
  // Mock authentication for frontend demonstration if NEXT_PUBLIC_MOCK_AUTH is true
  if (process.env.NEXT_PUBLIC_MOCK_AUTH === 'true' && email === 'test@example.com' && password === 'password123') {
    const mockUser = {
      id: 'mock-user-123',
      name: 'Test User',
      email: 'test@example.com',
      preferences: {},
    };
    const mockToken = 'mock-auth-token-123';

    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', mockToken);
      localStorage.setItem('user', JSON.stringify(mockUser));
    }
    return { user: mockUser, token: mockToken };
  }

  // Original API call for actual backend integration
  try {
    const response = await api.post('/api/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('authToken', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Get current user profile
 * @returns {Promise} User profile data
 */
export const getUserProfile = async () => {
  try {
    const response = await api.get('/api/auth/profile');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Logout user (client-side)
 */
export const logoutUser = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  window.location.href = '/';
};

// ============ Survey APIs ============

/**
 * Submit cognitive comfort survey
 * @param {Object} surveyData - Survey responses
 * @returns {Promise} API response
 */
export const submitSurvey = async (surveyData) => {
  try {
    const response = await api.post('/api/survey/submit', surveyData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ============ Lesson APIs ============

/**
 * Get all available lessons
 * @returns {Promise} Array of lessons
 */
export const getLessons = async () => {
  try {
    const response = await api.get('/api/lessons');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Get specific lesson by ID
 * @param {string} lessonId - Lesson ID
 * @returns {Promise} Lesson details
 */
export const getLesson = async (lessonId) => {
  try {
    const response = await api.get(`/api/lessons/${lessonId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Update lesson progress
 * @param {string} lessonId - Lesson ID
 * @param {Object} progressData - Progress data (completed sections, time spent, etc.)
 * @returns {Promise} Updated progress
 */
export const updateLessonProgress = async (lessonId, progressData) => {
  try {
    const response = await api.post(`/api/lessons/${lessonId}/progress`, progressData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ============ Analytics APIs ============

/**
 * Submit emotion data from webcam analysis
 * @param {Object} emotionData - Emotion detection data
 * @returns {Promise} API response
 */
export const submitEmotionData = async (emotionData) => {
  try {
    const response = await api.post('/api/analytics/emotion', emotionData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Submit focus tracking data
 * @param {Object} focusData - Focus/gaze tracking data
 * @returns {Promise} API response
 */
export const submitFocusData = async (focusData) => {
  try {
    const response = await api.post('/api/analytics/focus', focusData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Get analytics report
 * @param {Object} params - Query parameters (date range, type, etc.)
 * @returns {Promise} Analytics report data
 */
export const getAnalyticsReport = async (params = {}) => {
  try {
    const response = await api.get('/api/analytics/report', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Upload webcam frame for emotion/focus detection
 * @param {Blob} imageBlob - Webcam image blob
 * @returns {Promise} Detection results
 */
export const uploadFrame = async (imageBlob) => {
  try {
    const formData = new FormData();
    formData.append('frame', imageBlob, 'frame.jpg');
    
    const response = await api.post('/api/analytics/upload-frame', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ============ Settings APIs ============

/**
 * Update user settings/preferences
 * @param {Object} settings - User settings object
 * @returns {Promise} Updated settings
 */
export const updateSettings = async (settings) => {
  try {
    const response = await api.put('/api/settings', settings);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Get user settings
 * @returns {Promise} User settings object
 */
export const getSettings = async () => {
  try {
    const response = await api.get('/api/settings');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ============ Helper Functions ============

/**
 * Check if user is authenticated
 * @returns {boolean} Authentication status
 */
export const isAuthenticated = () => {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('authToken');
};

/**
 * Get stored user data
 * @returns {Object|null} User object or null
 */
export const getStoredUser = () => {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

export default api;
