import { apiRequest } from './apiClient';

export const customerService = {
  getDashboard: () => apiRequest('/customer/dashboard'),

  getBookings: ({ status = 'All', search = '', fromDate = '', toDate = '', sort = 'newest' } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'All') params.set('status', status);
    if (search.trim()) params.set('search', search.trim());
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    if (sort && sort !== 'newest') params.set('sort', sort);
    const qs = params.toString();
    return apiRequest(`/customer/bookings${qs ? `?${qs}` : ''}`);
  },

  getBookingDetails: (id) =>
    apiRequest(`/customer/bookings/${encodeURIComponent(id)}`),

  getProfile: () => apiRequest('/customer/profile'),

  updateProfile: (profileData) =>
    apiRequest('/customer/profile', {
      method: 'PUT',
      body: profileData,
    }),
};
