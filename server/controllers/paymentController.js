import crypto from 'node:crypto';
import { formatBooking } from '../db.js';
import { formatInvoice, formatPayment, paymentModel } from '../models/paymentModel.js';

const GATEWAY_SIGNING_SECRET = process.env.PAYMENT_GATEWAY_SECRET ||
  (process.env.TURSO_DATABASE_URL ? '' : 'travelease-sandbox-gateway-hmac-secret');
if (process.env.TURSO_DATABASE_URL && !GATEWAY_SIGNING_SECRET) {
  throw new Error('PAYMENT_GATEWAY_SECRET must be configured for a hosted deployment.');
}

const ALLOWED_PAYMENT_METHODS = [
'Card (Sandbox)',
'UPI (Sandbox)',
'Net Banking (Sandbox)',
'Wallet (Sandbox)'];


const ALLOWED_PAYMENT_STATUSES = ['All', 'Success', 'Pending', 'Failed'];

function isRecordOwner(row, authUser) {
  if (!row || !authUser) return false;
  if (row.user_id && row.user_id === authUser.id) return true;
  if (
  !row.user_id &&
  row.customer_email &&
  row.customer_email.toLowerCase() === authUser.email.toLowerCase())
  {
    return true;
  }
  return false;
}

function sanitizeChannelLabel(rawLabel, method) {
  const cleaned = String(rawLabel || '').
  replace(/\d{6,}/g, '****').
  replace(/[^\w\s·\-()]/g, '').
  trim().
  slice(0, 48);
  return cleaned || method;
}

function signGatewayOrder({ paymentId, gatewayOrderId, bookingId, amount }) {
  const payload = `${paymentId}|${gatewayOrderId}|${bookingId}|${Number(amount).toFixed(2)}`;
  return crypto.createHmac('sha256', GATEWAY_SIGNING_SECRET).update(payload).digest('hex');
}

function verifyGatewaySignature(expectedSig, providedSig) {
  if (!expectedSig || !providedSig || typeof providedSig !== 'string') return false;
  const a = Buffer.from(expectedSig, 'utf8');
  const b = Buffer.from(providedSig.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export const paymentController = {
  async initiateCustomerPayment({ req, res, db, authUser, helpers }) {
    const body = await helpers.readJsonBody(req);
    const bookingIdOrRef = String(body.bookingId || '').trim();
    const paymentMethod = String(body.paymentMethod || '').trim();
    const paymentChannelLabel = sanitizeChannelLabel(body.paymentChannelLabel, paymentMethod);

    if (!bookingIdOrRef) {
      return helpers.sendJson(res, 400, { message: 'Booking ID is required to initiate payment.' });
    }
    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return helpers.sendJson(res, 400, {
        message: 'Please choose a valid TravelEase payment method.'
      });
    }

    const bookingRow = await paymentModel.findBookingByIdOrRef(db, bookingIdOrRef);
    if (!bookingRow) {
      return helpers.sendJson(res, 404, { message: 'Booking not found.' });
    }

    if (!isRecordOwner(bookingRow, authUser)) {
      return helpers.sendJson(res, 403, {
        message: 'Forbidden. You can only pay for your own bookings.'
      });
    }

    if (!bookingRow.user_id) {
      await paymentModel.attachBookingUserIfMissing(db, bookingRow.id, authUser.id);
      bookingRow.user_id = authUser.id;
    }

    if (bookingRow.status === 'Cancelled') {
      return helpers.sendJson(res, 400, {
        message: 'Cancelled bookings cannot be paid.'
      });
    }

    const existingPaid = await paymentModel.findSuccessfulPaymentForBooking(db, bookingRow.id);
    if (bookingRow.payment_status === 'Paid' || existingPaid) {
      return helpers.sendJson(res, 409, {
        message: 'This booking has already been paid.'
      });
    }

    const trustedAmount = Math.round(Number(bookingRow.total_price) * 100) / 100;
    if (!Number.isFinite(trustedAmount) || trustedAmount <= 0) {
      return helpers.sendJson(res, 400, {
        message: 'Booking total amount is invalid for payment processing.'
      });
    }

    if (body.expectedAmount !== undefined) {
      const clientExpected = Number(body.expectedAmount);
      if (!Number.isFinite(clientExpected) || Math.abs(clientExpected - trustedAmount) > 0.01) {
        return helpers.sendJson(res, 400, {
          message: 'Payment amount mismatch detected against verified booking total.'
        });
      }
    }

    const now = new Date().toISOString();
    const existingPending = await db.
    prepare("SELECT * FROM payments WHERE booking_id = ? AND status = 'Pending' ORDER BY created_at DESC LIMIT 1").
    get(bookingRow.id);

    if (existingPending && Math.abs(Number(existingPending.amount) - trustedAmount) < 0.01) {
      await paymentModel.updatePendingPaymentMethod(db, {
        paymentId: existingPending.id,
        paymentMethod,
        paymentChannelLabel,
        now
      });
      const updatedPending = await paymentModel.findPaymentById(db, existingPending.id);
      return helpers.sendJson(res, 200, {
        gatewaySession: {
          paymentId: updatedPending.id,
          transactionId: updatedPending.transaction_id,
          gatewayOrderId: updatedPending.gateway_order_id,
          verificationSignature: updatedPending.verification_signature,
          amount: Number(updatedPending.amount),
          currency: updatedPending.currency,
          gatewayMode: updatedPending.gateway_mode
        },
        payment: formatPayment(updatedPending),
        booking: formatBooking(bookingRow)
      });
    }

    const paymentId = `pay_${crypto.randomUUID().slice(0, 8)}`;
    const transactionId = `TXN-TE-${Math.floor(100000 + Math.random() * 900000)}`;
    const gatewayOrderId = `ORD-${crypto.randomUUID().slice(0, 10).toUpperCase()}`;
    const verificationSignature = signGatewayOrder({
      paymentId,
      gatewayOrderId,
      bookingId: bookingRow.id,
      amount: trustedAmount
    });

    const createdRow = await paymentModel.createInitiatedPayment(db, {
      id: paymentId,
      transactionId,
      gatewayOrderId,
      bookingId: bookingRow.id,
      userId: authUser.id,
      customerName: bookingRow.customer_name,
      customerEmail: bookingRow.customer_email,
      amount: trustedAmount,
      currency: 'USD',
      paymentMethod,
      paymentChannelLabel,
      verificationSignature,
      now
    });

    const refreshedBooking = await paymentModel.findBookingByIdOrRef(db, bookingRow.id);

    return helpers.sendJson(res, 201, {
      gatewaySession: {
        paymentId: createdRow.id,
        transactionId: createdRow.transaction_id,
        gatewayOrderId: createdRow.gateway_order_id,
        verificationSignature: createdRow.verification_signature,
        amount: Number(createdRow.amount),
        currency: createdRow.currency,
        gatewayMode: createdRow.gateway_mode
      },
      payment: formatPayment(createdRow),
      booking: formatBooking(refreshedBooking)
    });
  },

  async verifyCustomerPayment({ req, res, db, authUser, helpers }) {
    const body = await helpers.readJsonBody(req);
    const gatewayOrderId = String(body.gatewayOrderId || '').trim();
    const gatewayPaymentId =
    String(body.gatewayPaymentId || '').trim() ||
    `GW-${crypto.randomUUID().slice(0, 10).toUpperCase()}`;
    const verificationSignature = String(body.verificationSignature || '').trim();
    const outcome = String(body.outcome || 'success').trim().toLowerCase();
    const requestedMethod = body.paymentMethod ? String(body.paymentMethod).trim() : '';
    const requestedLabel = body.paymentChannelLabel ?
    sanitizeChannelLabel(body.paymentChannelLabel, requestedMethod || 'Sandbox') :
    '';

    if (!gatewayOrderId || !verificationSignature) {
      return helpers.sendJson(res, 400, {
        message: 'Gateway order ID and verification signature are required.'
      });
    }

    if (!['success', 'pending', 'failed'].includes(outcome)) {
      return helpers.sendJson(res, 400, {
        message: 'Invalid sandbox payment outcome specified.'
      });
    }

    const paymentRow = await paymentModel.findPaymentByOrderId(db, gatewayOrderId);
    if (!paymentRow) {
      return helpers.sendJson(res, 404, { message: 'Payment session not found.' });
    }

    if (!isRecordOwner(paymentRow, authUser)) {
      return helpers.sendJson(res, 403, {
        message: 'Forbidden. You cannot verify another customer’s payment.'
      });
    }

    const expectedSignature = signGatewayOrder({
      paymentId: paymentRow.id,
      gatewayOrderId: paymentRow.gateway_order_id,
      bookingId: paymentRow.booking_id,
      amount: paymentRow.amount
    });

    if (
    !verifyGatewaySignature(expectedSignature, verificationSignature) ||
    !verifyGatewaySignature(paymentRow.verification_signature, verificationSignature))
    {
      return helpers.sendJson(res, 400, {
        message: 'Payment gateway signature verification failed.'
      });
    }

    const bookingRow = await paymentModel.findBookingByIdOrRef(db, paymentRow.booking_id);
    if (!bookingRow) {
      return helpers.sendJson(res, 404, { message: 'Linked booking no longer exists.' });
    }

    if (bookingRow.status === 'Cancelled') {
      return helpers.sendJson(res, 400, {
        message: 'Cannot complete payment for a cancelled booking.'
      });
    }

    const now = new Date().toISOString();

    return db.transaction(async (tx) => {
      const freshBooking = await paymentModel.findBookingByIdOrRef(tx, paymentRow.booking_id);
      const alreadyPaid = await paymentModel.findSuccessfulPaymentForBooking(tx, paymentRow.booking_id);

      if (freshBooking.payment_status === 'Paid' || alreadyPaid) {
        return helpers.sendJson(res, 409, {
          message: 'Duplicate payment prevented: this booking is already paid.'
        });
      }

      if (requestedMethod && ALLOWED_PAYMENT_METHODS.includes(requestedMethod)) {
        await paymentModel.updatePendingPaymentMethod(tx, {
          paymentId: paymentRow.id,
          paymentMethod: requestedMethod,
          paymentChannelLabel: requestedLabel || requestedMethod,
          now
        });
      }

      const freshPayment = await tx.prepare('SELECT * FROM payments WHERE id = ?').get(paymentRow.id);

      if (outcome === 'failed') {
        const failureReason =
        String(body.failureReason || '').trim().slice(0, 160) ||
        'Sandbox gateway simulated a declined authorization.';
        await paymentModel.markPaymentFailed(tx, {
          paymentId: freshPayment.id,
          bookingId: freshBooking.id,
          gatewayPaymentId,
          failureReason,
          now
        });
        const updatedPayment = await paymentModel.findPaymentById(tx, freshPayment.id);
        const updatedBooking = await paymentModel.findBookingByIdOrRef(tx, freshBooking.id);
        return helpers.sendJson(res, 200, {
          verified: false,
          status: 'Failed',
          message: failureReason,
          payment: formatPayment(updatedPayment),
          booking: formatBooking(updatedBooking),
          invoice: null
        });
      }

      if (outcome === 'pending') {
        await paymentModel.markPaymentPending(tx, {
          paymentId: freshPayment.id,
          bookingId: freshBooking.id,
          gatewayPaymentId,
          now
        });
        const updatedPayment = await paymentModel.findPaymentById(tx, freshPayment.id);
        const updatedBooking = await paymentModel.findBookingByIdOrRef(tx, freshBooking.id);
        return helpers.sendJson(res, 200, {
          verified: false,
          status: 'Pending',
          message: 'Payment is pending gateway confirmation. You can retry or complete confirmation anytime.',
          payment: formatPayment(updatedPayment),
          booking: formatBooking(updatedBooking),
          invoice: null
        });
      }

      const result = await paymentModel.completePaymentAndCreateInvoice(tx, {
        paymentRow: freshPayment,
        bookingRow: freshBooking,
        gatewayPaymentId,
        now
      });
      const updatedBooking = await paymentModel.findBookingByIdOrRef(tx, freshBooking.id);
      return helpers.sendJson(res, 200, {
        verified: true,
        status: 'Success',
        message: 'Payment verified and confirmed. Your invoice has been generated.',
        payment: formatPayment(result.payment),
        invoice: formatInvoice(result.invoice),
        booking: formatBooking(updatedBooking)
      });
    });
  },

  async listCustomerPayments({ res, db, authUser, helpers }) {
    const rows = await paymentModel.findPaymentsByUser(db, authUser);
    return helpers.sendJson(res, 200, {
      payments: rows.map(formatPayment)
    });
  },

  async getCustomerPaymentDetail({ res, db, authUser, paymentId, helpers }) {
    const row = await paymentModel.findPaymentById(db, paymentId);
    if (!row) {
      return helpers.sendJson(res, 404, { message: 'Payment record not found.' });
    }
    if (!isRecordOwner(row, authUser)) {
      return helpers.sendJson(res, 403, {
        message: 'Forbidden. You can only access your own payment records.'
      });
    }

    const bookingRow = await paymentModel.findBookingByIdOrRef(db, row.booking_id);
    const invoiceRow = row.invoice_id ? await
    paymentModel.findInvoiceById(db, row.invoice_id) : await
    paymentModel.findInvoiceByBookingId(db, row.booking_id);

    return helpers.sendJson(res, 200, {
      payment: formatPayment(row),
      booking: bookingRow ? formatBooking(bookingRow) : null,
      invoice: invoiceRow ? formatInvoice(invoiceRow) : null
    });
  },

  async listCustomerInvoices({ res, db, authUser, url, helpers }) {
    const search = (url.searchParams.get('search') || '').trim();
    const rows = await paymentModel.findInvoicesByUser(db, authUser, { search });
    return helpers.sendJson(res, 200, {
      invoices: rows.map(formatInvoice)
    });
  },

  async getCustomerInvoiceDetail({ res, db, authUser, invoiceId, helpers }) {
    const row = await paymentModel.findInvoiceById(db, invoiceId);
    if (!row) {
      return helpers.sendJson(res, 404, { message: 'Invoice not found.' });
    }
    if (!isRecordOwner(row, authUser)) {
      return helpers.sendJson(res, 403, {
        message: 'Forbidden. You can only access your own invoices.'
      });
    }

    return helpers.sendJson(res, 200, {
      invoice: formatInvoice(row)
    });
  },

  async listAdminPayments({ res, db, url, helpers }) {
    const rawStatus = (url.searchParams.get('status') || 'All').trim();
    const status = ALLOWED_PAYMENT_STATUSES.includes(rawStatus) ? rawStatus : 'All';
    const search = (url.searchParams.get('search') || '').trim();

    const rows = await paymentModel.findAllPayments(db, { status, search });
    const stats = await paymentModel.getAdminPaymentStats(db);

    return helpers.sendJson(res, 200, {
      payments: rows.map(formatPayment),
      stats
    });
  },

  async getAdminPaymentDetail({ res, db, paymentId, helpers }) {
    const row = await paymentModel.findPaymentById(db, paymentId);
    if (!row) {
      return helpers.sendJson(res, 404, { message: 'Payment transaction not found.' });
    }

    const bookingRow = await paymentModel.findBookingByIdOrRef(db, row.booking_id);
    const invoiceRow = row.invoice_id ? await
    paymentModel.findInvoiceById(db, row.invoice_id) : await
    paymentModel.findInvoiceByBookingId(db, row.booking_id);

    return helpers.sendJson(res, 200, {
      payment: formatPayment(row),
      booking: bookingRow ? formatBooking(bookingRow) : null,
      invoice: invoiceRow ? formatInvoice(invoiceRow) : null
    });
  },

  async getAdminInvoiceDetail({ res, db, invoiceId, helpers }) {
    const row = await paymentModel.findInvoiceById(db, invoiceId);
    if (!row) {
      return helpers.sendJson(res, 404, { message: 'Invoice not found.' });
    }

    return helpers.sendJson(res, 200, {
      invoice: formatInvoice(row)
    });
  }
};
