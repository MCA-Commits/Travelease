import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Eye,
  FileText,
  Printer,
  XCircle,
} from 'lucide-react';
import { paymentService } from '../../services/paymentService';
import {
  AdminFeedback,
  AdminLoadingState,
  PaymentStatusBadge,
  StatusBadge,
} from '../../components/admin/AdminUI';
import InvoiceSheetModal, { InvoiceSheet } from '../../components/customer/InvoiceSheetModal';
import { downloadInvoicePdf } from '../../utils/invoicePdf';

function formatDateTime(value) {
  if (!value) return 'N/A';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDate(value) {
  if (!value) return 'N/A';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function PaymentConfirmationPage() {
  const { paymentId } = useParams();
  const location = useLocation();

  const [payment, setPayment] = useState(location.state?.payment || null);
  const [booking, setBooking] = useState(location.state?.booking || null);
  const [invoice, setInvoice] = useState(location.state?.invoice || null);
  const [loading, setLoading] = useState(!location.state?.payment && Boolean(paymentId));
  const [error, setError] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  useEffect(() => {
    if (!paymentId) return;
    let cancelled = false;
    paymentService
      .getPaymentDetails(paymentId)
      .then((res) => {
        if (cancelled) return;
        setPayment(res.payment);
        setBooking(res.booking);
        setInvoice(res.invoice);
        setError(null);
      })
      .catch((err) => {
        if (!cancelled) {
          setError({ type: 'error', text: err.message || 'Unable to load payment confirmation.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [paymentId]);

  if (loading) {
    return (
      <div className="customer-page-content">
        <AdminLoadingState label="Loading verified payment confirmation..." />
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="customer-page-content">
        <AdminFeedback feedback={error || { type: 'error', text: 'Payment record not found.' }} />
        <Link to="/my-bookings" className="admin-btn-primary">
          <ArrowLeft size={15} /> Back to My Bookings
        </Link>
      </div>
    );
  }

  const isSuccess = payment.status === 'Success';
  const isFailed = payment.status === 'Failed';

  return (
    <div>
      <div className="customer-page-content">
        <div className="admin-panel payment-confirm-hero">
          <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto' }}>
            {isSuccess ? (
              <CheckCircle2 size={54} color="#4ade80" style={{ margin: '0 auto 12px' }} />
            ) : isFailed ? (
              <XCircle size={54} color="#f87171" style={{ margin: '0 auto 12px' }} />
            ) : (
              <Clock size={54} color="#fbbf24" style={{ margin: '0 auto 12px' }} />
            )}

            <span className="admin-page-eyebrow">
              {isSuccess ? 'Verified Payment Confirmation' : `Payment ${payment.status}`}
            </span>
            <h1 className="admin-page-title" style={{ marginBottom: 8 }}>
              {isSuccess
                ? 'Payment Successful!'
                : isFailed
                  ? 'Payment Failed'
                  : 'Payment Pending Confirmation'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
              {isSuccess
                ? `Your payment of $${Number(payment.amount).toLocaleString('en-US')} for ${payment.packageName || booking?.packageName} has been verified and your invoice is ready.`
                : payment.failureReason ||
                  'Your payment has not been finalized yet. You can return to checkout to complete it.'}
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              <PaymentStatusBadge status={payment.status} />
              {booking && <StatusBadge status={booking.status} />}
            </div>
          </div>

          <div className="admin-detail-grid" style={{ maxWidth: 780, margin: '0 auto 1.5rem' }}>
            <div className="admin-detail-box">
              <span className="admin-detail-label">Transaction ID</span>
              <span className="admin-detail-value" style={{ color: 'var(--primary-red)' }}>
                {payment.transactionId}
              </span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Booking ID</span>
              <span className="admin-detail-value">{payment.bookingReference || booking?.bookingReference}</span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Destination &amp; Package</span>
              <span className="admin-detail-value">
                {payment.destination || booking?.destination} · {payment.packageName || booking?.packageName}
              </span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Travel Date &amp; Travellers</span>
              <span className="admin-detail-value">
                {formatDate(payment.travelDate || booking?.travelDate)} ·{' '}
                {payment.travellers || booking?.travellers || 1} traveller(s)
              </span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Payment Method</span>
              <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <CreditCard size={14} color="#E50914" /> {payment.paymentMethod}
              </span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Amount &amp; Date</span>
              <span className="admin-detail-value">
                ${Number(payment.amount).toLocaleString('en-US')} ·{' '}
                {formatDateTime(payment.verifiedAt || payment.updatedAt)}
              </span>
            </div>

            {invoice && (
              <div className="admin-detail-box" style={{ gridColumn: '1 / -1' }}>
                <span className="admin-detail-label">Generated Invoice</span>
                <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={15} color="#E50914" /> {invoice.invoiceNumber} (Issued{' '}
                  {formatDate(invoice.issuedAt)})
                </span>
              </div>
            )}
          </div>

          <div
            className="no-print"
            style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}
          >
            {isSuccess && invoice ? (
              <>
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={() => downloadInvoicePdf(invoice)}
                >
                  <Download size={15} /> Download Invoice PDF
                </button>
                <button
                  type="button"
                  className="admin-btn-ghost"
                  onClick={() => setShowInvoiceModal(true)}
                >
                  <Eye size={15} /> View Invoice
                </button>
                <button
                  type="button"
                  className="admin-btn-ghost"
                  onClick={() => window.print()}
                >
                  <Printer size={15} /> Print Invoice
                </button>
                <Link to="/invoices" className="admin-btn-sm">
                  All Invoices
                </Link>
              </>
            ) : (
              <Link to={`/payment/${payment.bookingId}`} className="admin-btn-primary">
                Retry / Complete Payment
              </Link>
            )}

            <Link to="/my-bookings" className="admin-btn-sm">
              <ArrowLeft size={14} /> My Bookings
            </Link>
          </div>
        </div>
      </div>

      <InvoiceSheetModal
        invoice={showInvoiceModal ? invoice : null}
        onClose={() => setShowInvoiceModal(false)}
      />

      {invoice && !showInvoiceModal && (
        <div className="print-only-sheet" aria-hidden="true">
          <InvoiceSheet invoice={invoice} />
        </div>
      )}
    </div>
  );
}
