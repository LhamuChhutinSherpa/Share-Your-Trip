import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API calls
export const authAPI = {
  register: (name, email, password) => 
    api.post('/auth/register', { name, email, password }),
  login: (email, password) => 
    api.post('/auth/login', { email, password }),
  getProfile: () => 
    api.get('/auth/profile'),
  updateProfile: (data) => 
    api.put('/auth/profile', data),
  changePassword: (currentPassword, newPassword) =>
    api.put('/auth/profile/password', { currentPassword, newPassword }),
  getNotifications: () =>
    api.get('/auth/notifications'),
  markNotificationRead: (notificationId) =>
    api.patch(`/auth/notifications/${notificationId}/read`),
  markAllNotificationsRead: () =>
    api.patch('/auth/notifications/read-all')
};

// Trip API calls
export const tripAPI = {
  createTrip: (data) => {
    // Check if data is FormData (for file uploads)
    if (data instanceof FormData) {
      return api.post('/trips', data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    }
    return api.post('/trips', data);
  },
  getMyTrips: () => 
    api.get('/trips/my-trips'),
  getAllPublicTrips: () => 
    api.get('/trips/public'),
  getTripById: (id) => 
    api.get(`/trips/${id}`),
  updateTrip: (id, data) => {
    // Check if data is FormData (for file uploads)
    if (data instanceof FormData) {
      return api.put(`/trips/${id}`, data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    }
    return api.put(`/trips/${id}`, data);
  },
  deleteTrip: (id) => 
    api.delete(`/trips/${id}`),
  addItinerary: (id, data) => {
    // Check if data is FormData (for file uploads)
    if (data instanceof FormData) {
      return api.post(`/trips/${id}/itinerary`, data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    }
    return api.post(`/trips/${id}/itinerary`, data);
  },
  updateItinerary: (id, itemIndex, data) => {
    // Check if data is FormData (for file uploads)
    if (data instanceof FormData) {
      return api.put(`/trips/${id}/itinerary/${itemIndex}`, data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    }
    return api.put(`/trips/${id}/itinerary/${itemIndex}`, data);
  },
  deleteItinerary: (id, itemIndex) => 
    api.delete(`/trips/${id}/itinerary/${itemIndex}`),
  likeTrip: (id) => 
    api.post(`/trips/${id}/like`, {}),
  addComment: (id, data) => 
    api.post(`/trips/${id}/comments`, data),
  updateComment: (id, commentId, data) => 
    api.put(`/trips/${id}/comments/${commentId}`, data),
  deleteComment: (id, commentId) => 
    api.delete(`/trips/${id}/comments/${commentId}`)
};

// Booking API calls
export const bookingAPI = {
  bookTrip: (data) => 
    api.post('/bookings', data),
  initiateBookingPayment: (data) =>
    api.post('/bookings/initiate', data),
  verifyBookingPayment: (data) =>
    api.post('/bookings/verify', data),
  getMyBookings: () => 
    api.get('/bookings/my-bookings'),
  getBookingsForMyTrips: () => 
    api.get('/bookings/for-my-trips')
};

// Admin API calls
export const adminAPI = {
  getAllUsers: () => 
    api.get('/admin/users'),
  getUserTrips: (userId) => 
    api.get(`/admin/users/${userId}/trips`),
  deleteTripAsAdmin: (tripId) => 
    api.delete(`/admin/trips/${tripId}`),
  getAdminStats: () => 
    api.get('/admin/stats'),
  getPendingBookings: () =>
    api.get('/bookings/pending'),
  getAllBookings: () =>
    api.get('/bookings/all'),
  updateBookingStatus: (bookingId, status) =>
    api.put(`/bookings/${bookingId}/status`, { status })
};

// Report API calls
export const reportAPI = {
  submitReport: (tripId, description) => 
    api.post('/reports', { tripId, description }),
  getAllReports: () => 
    api.get('/reports'),
  updateReportStatus: (reportId, status) => 
    api.put(`/reports/${reportId}/status`, { status }),
  deleteReportedTrip: (reportId) => 
    api.delete(`/reports/${reportId}/delete-trip`)
};

export default api;
