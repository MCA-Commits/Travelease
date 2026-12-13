import { apiRequest } from './apiClient';

export const adminService = {
  getDashboard: () => apiRequest('/admin/dashboard'),

  getPackages: () => apiRequest('/admin/packages'),

  createPackage: (packageData) =>
    apiRequest('/admin/packages', {
      method: 'POST',
      body: packageData,
    }),

  updatePackage: (id, packageData) =>
    apiRequest(`/admin/packages/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: packageData,
    }),

  deletePackage: (id) =>
    apiRequest(`/admin/packages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getCustomers: (search = '') => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return apiRequest(`/admin/customers${qs ? `?${qs}` : ''}`);
  },

  getCustomerDetails: (id) =>
    apiRequest(`/admin/customers/${encodeURIComponent(id)}`),

  getBookings: ({ status = 'All', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'All') params.set('status', status);
    if (search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return apiRequest(`/admin/bookings${qs ? `?${qs}` : ''}`);
  },

  getBookingDetails: (id) =>
    apiRequest(`/admin/bookings/${encodeURIComponent(id)}`),

  updateBookingStatus: (id, status) =>
    apiRequest(`/admin/bookings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    }),

  getPayments: ({ status = 'All', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'All') params.set('status', status);
    if (search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return apiRequest(`/admin/payments${qs ? `?${qs}` : ''}`);
  },

  getPaymentDetails: (id) =>
    apiRequest(`/admin/payments/${encodeURIComponent(id)}`),

  getInvoiceDetails: (id) =>
    apiRequest(`/admin/invoices/${encodeURIComponent(id)}`),
};
