import crypto from 'node:crypto';

export function formatPayment(row) {
  if (!row) return null;
  return {
    id: row.id,
    transactionId: row.transaction_id,
    gatewayOrderId: row.gateway_order_id,
    gatewayPaymentId: row.gateway_payment_id || '',
    bookingId: row.booking_id,
    bookingReference: row.booking_reference || '',
    userId: row.user_id || null,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    destination: row.destination || '',
    packageName: row.package_name || '',
    travelDate: row.travel_date || '',
    travellers: row.travellers !== undefined ? Number(row.travellers) : undefined,
    bookingStatus: row.booking_status || '',
    amount: Number(row.amount),
    currency: row.currency || 'USD',
    paymentMethod: row.payment_method,
    paymentChannelLabel: row.payment_channel_label || '',
    status: row.status,
    failureReason: row.failure_reason || '',
    gatewayMode: row.gateway_mode || 'sandbox',
    verifiedAt: row.verified_at || '',
    invoiceId: row.invoice_id || null,
    invoiceNumber: row.invoice_number || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function formatInvoice(row) {
  if (!row) return null;
  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    paymentId: row.payment_id,
    bookingId: row.booking_id,
    bookingReference: row.booking_reference,
    userId: row.user_id || null,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    destination: row.destination,
    packageName: row.package_name,
    travelDate: row.travel_date,
    travellers: Number(row.travellers),
    amount: Number(row.amount),
    currency: row.currency || 'USD',
    paymentMethod: row.payment_method,
    transactionId: row.transaction_id,
    paymentStatus: row.payment_status,
    paymentDate: row.payment_date,
    issuedAt: row.issued_at,
    createdAt: row.created_at
  };
}

export const paymentModel = {
  async findBookingByIdOrRef(db, idOrRef) {
    return await db.
    prepare(
      `SELECT b.*,
                p.duration AS package_duration,
                p.location AS package_location,
                p.image AS package_image
         FROM bookings b
         LEFT JOIN packages p ON b.package_id = p.id
         WHERE b.id = ? OR b.booking_reference = ?`
    ).
    get(idOrRef, idOrRef);
  },

  async attachBookingUserIfMissing(db, bookingId, userId) {
    await db.prepare('UPDATE bookings SET user_id = ? WHERE id = ? AND user_id IS NULL').run(
      userId,
      bookingId
    );
  },

  async findSuccessfulPaymentForBooking(db, bookingId) {
    return await db.
    prepare("SELECT * FROM payments WHERE booking_id = ? AND status = 'Success' LIMIT 1").
    get(bookingId);
  },

  async findPaymentByOrderId(db, gatewayOrderId) {
    return await db.
    prepare('SELECT * FROM payments WHERE gateway_order_id = ?').
    get(gatewayOrderId);
  },

  async findPaymentById(db, id) {
    return await db.
    prepare(
      `SELECT pay.*,
                b.booking_reference,
                b.destination,
                b.package_name,
                b.travel_date,
                b.travellers,
                b.status AS booking_status,
                inv.id AS invoice_id,
                inv.invoice_number AS invoice_number
         FROM payments pay
         LEFT JOIN bookings b ON pay.booking_id = b.id
         LEFT JOIN invoices inv ON inv.payment_id = pay.id
         WHERE pay.id = ? OR pay.transaction_id = ?`
    ).
    get(id, id);
  },

  async findPaymentsByUser(db, user) {
    return await db.
    prepare(
      `SELECT pay.*,
                b.booking_reference,
                b.destination,
                b.package_name,
                b.travel_date,
                b.travellers,
                b.status AS booking_status,
                inv.id AS invoice_id,
                inv.invoice_number AS invoice_number
         FROM payments pay
         LEFT JOIN bookings b ON pay.booking_id = b.id
         LEFT JOIN invoices inv ON inv.payment_id = pay.id
         WHERE pay.user_id = ? OR (pay.user_id IS NULL AND LOWER(pay.customer_email) = LOWER(?))
         ORDER BY pay.created_at DESC`
    ).
    all(user.id, user.email);
  },

  async findAllPayments(db, { status = 'All', search = '' } = {}) {
    const rows = await db.
    prepare(
      `SELECT pay.*,
                b.booking_reference,
                b.destination,
                b.package_name,
                b.travel_date,
                b.travellers,
                b.status AS booking_status,
                inv.id AS invoice_id,
                inv.invoice_number AS invoice_number
         FROM payments pay
         LEFT JOIN bookings b ON pay.booking_id = b.id
         LEFT JOIN invoices inv ON inv.payment_id = pay.id
         ORDER BY pay.created_at DESC`
    ).
    all();

    const normalizedSearch = String(search || '').trim().toLowerCase();
    return rows.filter((row) => {
      if (status && status !== 'All' && row.status !== status) {
        return false;
      }
      if (!normalizedSearch) return true;
      const haystack = [
      row.customer_name,
      row.customer_email,
      row.booking_reference,
      row.booking_id,
      row.transaction_id,
      row.invoice_number,
      row.destination].

      filter(Boolean).
      join(' ').
      toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  },

  async getAdminPaymentStats(db) {
    const row = await db.
    prepare(
      `SELECT
           COUNT(*) AS total_payments,
           SUM(CASE WHEN status = 'Success' THEN 1 ELSE 0 END) AS successful_payments,
           SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending_payments,
           SUM(CASE WHEN status = 'Failed' THEN 1 ELSE 0 END) AS failed_payments,
           COALESCE(SUM(CASE WHEN status = 'Success' THEN amount ELSE 0 END), 0) AS collected_revenue
         FROM payments`
    ).
    get();

    return {
      totalPayments: Number(row?.total_payments || 0),
      successfulPayments: Number(row?.successful_payments || 0),
      pendingPayments: Number(row?.pending_payments || 0),
      failedPayments: Number(row?.failed_payments || 0),
      collectedRevenue: Number(row?.collected_revenue || 0)
    };
  },

  async createInitiatedPayment(db, payload) {
    await db.prepare(
      `INSERT INTO payments (
        id, transaction_id, gateway_order_id, gateway_payment_id, booking_id, user_id,
        customer_name, customer_email, amount, currency, payment_method, payment_channel_label,
        status, failure_reason, gateway_mode, verification_signature, verified_at, created_at, updated_at
      ) VALUES (?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', '', 'sandbox', ?, '', ?, ?)`
    ).run(
      payload.id,
      payload.transactionId,
      payload.gatewayOrderId,
      payload.bookingId,
      payload.userId,
      payload.customerName,
      payload.customerEmail,
      payload.amount,
      payload.currency,
      payload.paymentMethod,
      payload.paymentChannelLabel,
      payload.verificationSignature,
      payload.now,
      payload.now
    );

    await db.prepare('UPDATE bookings SET payment_status = ?, updated_at = ? WHERE id = ?').run(
      'Pending',
      payload.now,
      payload.bookingId
    );

    return this.findPaymentById(db, payload.id);
  },

  async updatePendingPaymentMethod(db, { paymentId, paymentMethod, paymentChannelLabel, now }) {
    await db.prepare(
      `UPDATE payments
       SET payment_method = ?, payment_channel_label = ?, updated_at = ?
       WHERE id = ?`
    ).run(paymentMethod, paymentChannelLabel, now, paymentId);
  },

  async markPaymentFailed(db, { paymentId, bookingId, gatewayPaymentId, failureReason, now }) {
    await db.prepare(
      `UPDATE payments
       SET status = 'Failed',
           gateway_payment_id = ?,
           failure_reason = ?,
           updated_at = ?
       WHERE id = ?`
    ).run(gatewayPaymentId, failureReason, now, paymentId);

    await db.prepare('UPDATE bookings SET payment_status = ?, updated_at = ? WHERE id = ?').run(
      'Failed',
      now,
      bookingId
    );
  },

  async markPaymentPending(db, { paymentId, bookingId, gatewayPaymentId, now }) {
    await db.prepare(
      `UPDATE payments
       SET status = 'Pending',
           gateway_payment_id = ?,
           failure_reason = '',
           updated_at = ?
       WHERE id = ?`
    ).run(gatewayPaymentId, now, paymentId);

    await db.prepare('UPDATE bookings SET payment_status = ?, updated_at = ? WHERE id = ?').run(
      'Pending',
      now,
      bookingId
    );
  },

  async completePaymentAndCreateInvoice(db, { paymentRow, bookingRow, gatewayPaymentId, now }) {
    await db.prepare(
      `UPDATE payments
       SET status = 'Success',
           gateway_payment_id = ?,
           failure_reason = '',
           verified_at = ?,
           updated_at = ?
       WHERE id = ?`
    ).run(gatewayPaymentId, now, now, paymentRow.id);

    const nextBookingStatus = bookingRow.status === 'Pending' ? 'Confirmed' : bookingRow.status;
    await db.prepare(
      `UPDATE bookings
       SET payment_status = 'Paid',
           status = ?,
           updated_at = ?
       WHERE id = ?`
    ).run(nextBookingStatus, now, bookingRow.id);

    let invoiceRow = await db.
    prepare('SELECT * FROM invoices WHERE booking_id = ?').
    get(bookingRow.id);

    if (!invoiceRow) {
      const invoiceId = `inv_${crypto.randomUUID().slice(0, 8)}`;
      const year = new Date(now).getUTCFullYear();
      const suffix = Math.floor(100000 + Math.random() * 900000);
      const invoiceNumber = `INV-${year}-${suffix}`;

      await db.prepare(
        `INSERT INTO invoices (
          id, invoice_number, payment_id, booking_id, booking_reference, user_id,
          customer_name, customer_email, customer_phone, destination, package_name,
          travel_date, travellers, amount, currency, payment_method, transaction_id,
          payment_status, payment_date, issued_at, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Paid', ?, ?, ?)`
      ).run(
        invoiceId,
        invoiceNumber,
        paymentRow.id,
        bookingRow.id,
        bookingRow.booking_reference,
        paymentRow.user_id || bookingRow.user_id || null,
        bookingRow.customer_name,
        bookingRow.customer_email,
        bookingRow.customer_phone,
        bookingRow.destination,
        bookingRow.package_name,
        bookingRow.travel_date,
        bookingRow.travellers,
        Number(bookingRow.total_price),
        paymentRow.currency || 'USD',
        paymentRow.payment_method,
        paymentRow.transaction_id,
        now,
        now,
        now
      );

      invoiceRow = await db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId);
    }

    return {
      payment: await this.findPaymentById(db, paymentRow.id),
      invoice: invoiceRow
    };
  },

  async findInvoicesByUser(db, user, { search = '' } = {}) {
    const rows = await db.
    prepare(
      `SELECT * FROM invoices
         WHERE user_id = ? OR (user_id IS NULL AND LOWER(customer_email) = LOWER(?))
         ORDER BY issued_at DESC`
    ).
    all(user.id, user.email);

    const normalizedSearch = String(search || '').trim().toLowerCase();
    if (!normalizedSearch) return rows;

    return rows.filter((row) => {
      const haystack = [
      row.invoice_number,
      row.booking_reference,
      row.destination,
      row.package_name,
      row.transaction_id].

      filter(Boolean).
      join(' ').
      toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  },

  async findInvoiceById(db, id) {
    return await db.
    prepare('SELECT * FROM invoices WHERE id = ? OR invoice_number = ? OR booking_id = ?').
    get(id, id, id);
  },

  async findInvoiceByBookingId(db, bookingId) {
    return await db.prepare('SELECT * FROM invoices WHERE booking_id = ?').get(bookingId);
  }
};
