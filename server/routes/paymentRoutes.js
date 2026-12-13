import { paymentController } from '../controllers/paymentController.js';

export async function handlePaymentRoutes({ req, res, pathname, method, url, db, helpers }) {
  // ---------------- CUSTOMER PAYMENT & INVOICE ROUTES ----------------
  if (
  pathname.startsWith('/api/customer/payments') ||
  pathname.startsWith('/api/customer/invoices'))
  {
    const authUser = await helpers.getAuthUser(req);
    if (!authUser) {
      helpers.sendJson(res, 401, {
        message: 'Authentication required. Please log in to continue.'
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
      await paymentController.listCustomerPayments({ res, db, authUser, helpers });
      return true;
    }

    const customerPaymentMatch = pathname.match(/^\/api\/customer\/payments\/([^/]+)$/);
    if (method === 'GET' && customerPaymentMatch) {
      await paymentController.getCustomerPaymentDetail({
        res,
        db,
        authUser,
        paymentId: decodeURIComponent(customerPaymentMatch[1]),
        helpers
      });
      return true;
    }

    if (method === 'GET' && pathname === '/api/customer/invoices') {
      await paymentController.listCustomerInvoices({ res, db, authUser, url, helpers });
      return true;
    }

    const customerInvoiceMatch = pathname.match(/^\/api\/customer\/invoices\/([^/]+)$/);
    if (method === 'GET' && customerInvoiceMatch) {
      await paymentController.getCustomerInvoiceDetail({
        res,
        db,
        authUser,
        invoiceId: decodeURIComponent(customerInvoiceMatch[1]),
        helpers
      });
      return true;
    }
  }

  // ---------------- ADMIN PAYMENT & INVOICE ROUTES ----------------
  if (
  pathname.startsWith('/api/admin/payments') ||
  pathname.startsWith('/api/admin/invoices'))
  {
    const authUser = await helpers.getAuthUser(req);
    if (!authUser) {
      helpers.sendJson(res, 401, {
        message: 'Authentication required. Please log in as an administrator.'
      });
      return true;
    }
    if (authUser.role !== 'admin') {
      helpers.sendJson(res, 403, {
        message: 'Forbidden. Administrator privileges are required.'
      });
      return true;
    }

    if (method === 'GET' && pathname === '/api/admin/payments') {
      await paymentController.listAdminPayments({ res, db, url, helpers });
      return true;
    }

    const adminPaymentMatch = pathname.match(/^\/api\/admin\/payments\/([^/]+)$/);
    if (method === 'GET' && adminPaymentMatch) {
      await paymentController.getAdminPaymentDetail({
        res,
        db,
        paymentId: decodeURIComponent(adminPaymentMatch[1]),
        helpers
      });
      return true;
    }

    const adminInvoiceMatch = pathname.match(/^\/api\/admin\/invoices\/([^/]+)$/);
    if (method === 'GET' && adminInvoiceMatch) {
      await paymentController.getAdminInvoiceDetail({
        res,
        db,
        invoiceId: decodeURIComponent(adminInvoiceMatch[1]),
        helpers
      });
      return true;
    }
  }

  return false;
}
