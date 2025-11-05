import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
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

// Auth APIs
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
};

// Event APIs
export const eventAPI = {
  getMyEvents: () => api.get('/events'),
  createEvent: (data) => api.post('/events', data),
  updateEvent: (id, data) => api.put(`/events/${id}`, data),
  deleteEvent: (id) => api.delete(`/events/${id}`),
  updateEventStatus: (id, status) => api.patch(`/events/${id}/status`, { status }),
  getMySwappableSlots: () => api.get('/events/my-swappable'),
};

// Swap APIs
export const swapAPI = {
  getSwappableSlots: () => api.get('/swappable-slots'),
  createSwapRequest: (data) => api.post('/swap-request', data),
  respondToSwapRequest: (requestId, accepted) => 
    api.post(`/swap-response/${requestId}`, { accepted }),
  getIncomingRequests: () => api.get('/swap-requests/incoming'),
  getOutgoingRequests: () => api.get('/swap-requests/outgoing'),
  getAllMyRequests: () => api.get('/swap-requests/all'),
};

export default api;
