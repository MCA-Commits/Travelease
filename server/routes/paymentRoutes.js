import { paymentController } from '../controllers/paymentController.js';

export async function handlePaymentRoutes({ req, res, pathname, method, url, db, helpers }) {
  // ---------------- CUSTOMER PAYMENT & INVOICE ROUTES ----------------
  if (
    pathname.startsWith('/api/customer/payments') ||
    pathname.startsWith('/api/customer/invoices')
  ) {
    const authUser = helpers.getAuthUser(req);
    if (!authUser) {
      helpers.sendJson(res, 401, {
        message: 'Authentication required. Please log in to continue.',
      });
      return true;
    }

    if (method === 'POST' && pathname === '/api/customer/payments/initiate') {
      await paymentController.initiateCustomerPayment({ req, res, db, authUser, helpers });
      return true;
    }

    if (method === 'POST' && pathname === '/api/customer/payments/verify') {
      await paymentController.verifyCustomerPayment({ req, res, db, authUser, helpers });
      return true;
    }

    if (method === 'GET' && pathname === '/api/customer/payments') {
      paymentController.listCustomerPayments({ res, db, authUser, helpers });
      return true;
    }

    const customerPaymentMatch = pathname.match(/^\/api\/customer\/payments\/([^/]+)$/);
    if (method === 'GET' && customerPaymentMatch) {
      paymentController.getCustomerPaymentDetail({
        res,
        db,
        authUser,
        paymentId: decodeURIComponent(customerPaymentMatch[1]),
        helpers,
      });
      return true;
    }

    if (method === 'GET' && pathname === '/api/customer/invoices') {
      paymentController.listCustomerInvoices({ res, db, authUser, url, helpers });
      return true;
    }

    const customerInvoiceMatch = pathname.match(/^\/api\/customer\/invoices\/([^/]+)$/);
    if (method === 'GET' && customerInvoiceMatch) {
      paymentController.getCustomerInvoiceDetail({
        res,
        db,
        authUser,
        invoiceId: decodeURIComponent(customerInvoiceMatch[1]),
        helpers,
      });
      return true;
    }
  }

  // ---------------- ADMIN PAYMENT & INVOICE ROUTES ----------------
  if (
    pathname.startsWith('/api/admin/payments') ||
    pathname.startsWith('/api/admin/invoices')
  ) {
    const authUser = helpers.getAuthUser(req);
    if (!authUser) {
      helpers.sendJson(res, 401, {
        message: 'Authentication required. Please log in as an administrator.',
      });
      return true;
    }
    if (authUser.role !== 'admin') {
      helpers.sendJson(res, 403, {
        message: 'Forbidden. Administrator privileges are required.',
      });
      return true;
    }

    if (method === 'GET' && pathname === '/api/admin/payments') {
      paymentController.listAdminPayments({ res, db, url, helpers });
      return true;
    }

    const adminPaymentMatch = pathname.match(/^\/api\/admin\/payments\/([^/]+)$/);
    if (method === 'GET' && adminPaymentMatch) {
      paymentController.getAdminPaymentDetail({
        res,
        db,
        paymentId: decodeURIComponent(adminPaymentMatch[1]),
        helpers,
      });
      return true;
    }

    const adminInvoiceMatch = pathname.match(/^\/api\/admin\/invoices\/([^/]+)$/);
    if (method === 'GET' && adminInvoiceMatch) {
      paymentController.getAdminInvoiceDetail({
        res,
        db,
        invoiceId: decodeURIComponent(adminInvoiceMatch[1]),
        helpers,
      });
      return true;
    }
  }

  return false;
}
