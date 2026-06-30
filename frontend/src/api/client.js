const API_BASE = 'https://uniconnect-universe-production.up.railway.app/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Session expired');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Request failed (${response.status})`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token, newPassword) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, newPassword }) }),

  
  demoteProvider: (id) => request(`/users/${id}/demote`, { method: 'PUT' }),
  getMyProfile: () => request('/users/profile'),
  updateMyProfile: (data) => request('/users/profile', { method: 'PUT', body: JSON.stringify(data) }),
  changePassword: (data) => request('/users/change-password', { method: 'POST', body: JSON.stringify(data) }),
  getProviderProfile: (id) => request(`/users/provider/${id}`),

  
  getListings: (params = '') => request(`/listings${params ? '?' + params : ''}`),
  getProviderListings: () => request('/listings/provider'),
  createListing: (data) => request('/listings', { method: 'POST', body: JSON.stringify(data) }),
  updateListing: (id, data) => request(`/listings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteListingAdmin: (id) => request(`/listings/${id}/admin`, { method: 'DELETE' }),

  
  createBooking: (data) => request('/bookings', { method: 'POST', body: JSON.stringify(data) }),
  getCustomerBookings: () => request('/bookings/customer'),
  getProviderBookings: () => request('/bookings/provider'),
  acceptBooking: (id) => request(`/bookings/${id}/accept`, { method: 'PATCH' }),
  rejectBooking: (id) => request(`/bookings/${id}/reject`, { method: 'PATCH' }),
  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: 'PATCH' }),
  disputeBooking: (id) => request(`/bookings/${id}/dispute`, { method: 'PATCH' }),
  resolveDispute: (id, status) => request(`/bookings/${id}/resolve-dispute?status=${status}`, { method: 'PATCH' }),

  
  createReview: (data) => request('/reviews', { method: 'POST', body: JSON.stringify(data) }),
  getProviderReviews: (id) => request(`/reviews/provider/${id}`),

  
  applyAsProvider: (data) => request('/provider-applications', { method: 'POST', body: JSON.stringify(data) }),
  getApplications: () => request('/provider-applications'),
  approveApplication: (id) => request(`/provider-applications/${id}/approve`, { method: 'PATCH' }),
  rejectApplication: (id) => request(`/provider-applications/${id}/reject`, { method: 'PATCH' }),

  
  getNews: (params = '') => request(`/news${params ? '?' + params : ''}`),
  createNews: (data) => request('/news', { method: 'POST', body: JSON.stringify(data) }),
  deleteNewsAdmin: (id) => request(`/news/${id}`, { method: 'DELETE' }),

  
  getAdminDashboard: () => request('/admin/dashboard'),

  
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'PATCH' }),
};
