import { apiRequest } from './apiClient';

export const paymentService = {
  initiatePayment: ({ bookingId, paymentMethod, paymentChannelLabel, expectedAmount }) =>
    apiRequest('/customer/payments/initiate', {
      method: 'POST',
      body: {
        bookingId,
        paymentMethod,
        paymentChannelLabel,
        expectedAmount,
      },
    }),

  verifyPayment: ({
    gatewayOrderId,
    gatewayPaymentId,
    verificationSignature,
    outcome,
    paymentMethod,
    paymentChannelLabel,
    failureReason,
  }) =>
    apiRequest('/customer/payments/verify', {
      method: 'POST',
      body: {
        gatewayOrderId,
        gatewayPaymentId,
        verificationSignature,
        outcome,
        paymentMethod,
        paymentChannelLabel,
        failureReason,
      },
    }),

  getPayments: () => apiRequest('/customer/payments'),

  getPaymentDetails: (paymentId) =>
    apiRequest(`/customer/payments/${encodeURIComponent(paymentId)}`),

  getInvoices: ({ search = '' } = {}) => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return apiRequest(`/customer/invoices${qs ? `?${qs}` : ''}`);
  },

  getInvoiceDetails: (invoiceId) =>
    apiRequest(`/customer/invoices/${encodeURIComponent(invoiceId)}`),
};
