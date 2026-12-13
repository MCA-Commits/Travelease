import { useEffect } from 'react';
import {
  Calendar,
  CreditCard,
  Download,
  FileText,
  Hash,
  Mail,
  MapPin,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { AdminLoadingState, PaymentStatusBadge, StatusBadge } from './AdminUI';
import { downloadInvoicePdf } from '../../utils/invoicePdf';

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

export default function PaymentDetailsModal({
  open,
  loading,
  payment,
  booking,
  invoice,
  onClose,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-payment-modal-title"
      onClick={onClose}
    >
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <div>
            <h2 id="admin-payment-modal-title" style={{ fontSize: '1.22rem', fontWeight: 800 }}>
              Transaction{' '}
              <span className="text-crimson">{payment?.transactionId || 'Details'}</span>
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Transaction record, linked booking, and generated invoice (non-sensitive view)
            </p>
          </div>
          <button
            type="button"
            className="admin-close-btn"
            onClick={onClose}
            aria-label="Close transaction details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-modal-body">
          {loading ? (
            <AdminLoadingState label="Loading transaction, booking & invoice details..." />
          ) : payment ? (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                  padding: '0.9rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(229, 9, 20, 0.08)',
                  border: '1px solid rgba(229, 9, 20, 0.28)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Payment Status:
                  </span>
                  <PaymentStatusBadge status={payment.status} />
                </div>

                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-red)' }}>
                  ${Number(payment.amount || 0).toLocaleString('en-US')} {payment.currency || 'USD'}
                </div>
              </div>

              {payment.failureReason && (
                <div className="admin-alert admin-alert--error" style={{ marginBottom: '1.1rem' }}>
                  <span>Failure Reason: {payment.failureReason}</span>
                </div>
              )}

              <h3 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '0.65rem' }}>
                Transaction Details
              </h3>
              <div className="admin-detail-grid">
                <div className="admin-detail-box">
                  <span className="admin-detail-label">Transaction ID</span>
                  <span className="admin-detail-value" style={{ color: 'var(--primary-red)' }}>
                    {payment.transactionId}
                  </span>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label">Gateway Order ID</span>
                  <span className="admin-detail-value">{payment.gatewayOrderId}</span>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label">Payment Method</span>
                  <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CreditCard size={14} color="#E50914" /> {payment.paymentMethod}
                  </span>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label">Channel / Gateway Mode</span>
                  <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={14} color="#E50914" />{' '}
                    {payment.paymentChannelLabel || payment.paymentMethod} ({payment.gatewayMode})
                  </span>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label">Created At</span>
                  <span className="admin-detail-value">{formatDateTime(payment.createdAt)}</span>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label">Verified At</span>
                  <span className="admin-detail-value">
                    {payment.verifiedAt ? formatDateTime(payment.verifiedAt) : 'Not verified yet'}
                  </span>
                </div>
              </div>

              {booking && (
                <>
                  <h3 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '0.65rem' }}>
                    Related Booking
                  </h3>
                  <div className="admin-detail-grid">
                    <div className="admin-detail-box">
                      <span className="admin-detail-label">Booking Reference</span>
                      <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Hash size={14} color="#E50914" /> {booking.bookingReference}
                      </span>
                    </div>

                    <div className="admin-detail-box">
                      <span className="admin-detail-label">Booking Status</span>
                      <div style={{ marginTop: 2 }}>
                        <StatusBadge status={booking.status} />
                      </div>
                    </div>

                    <div className="admin-detail-box">
                      <span className="admin-detail-label">Customer</span>
                      <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <User size={14} color="#E50914" /> {booking.customerName}
                      </span>
                    </div>

                    <div className="admin-detail-box">
                      <span className="admin-detail-label">Customer Email</span>
                      <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Mail size={14} color="#E50914" /> {booking.customerEmail}
                      </span>
                    </div>

                    <div className="admin-detail-box">
                      <span className="admin-detail-label">Package &amp; Destination</span>
                      <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <MapPin size={14} color="#E50914" /> {booking.packageName} ({booking.destination})
                      </span>
                    </div>

                    <div className="admin-detail-box">
                      <span className="admin-detail-label">Travel Date &amp; Travellers</span>
                      <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Calendar size={14} color="#E50914" /> {formatDate(booking.travelDate)} ·{' '}
                        <Users size={14} color="#E50914" /> {booking.travellers}
                      </span>
                    </div>
                  </div>
                </>
              )}

              <h3 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '0.65rem' }}>
                Related Invoice
              </h3>
              {invoice ? (
                <div
                  className="admin-detail-box"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.85rem',
                  }}
                >
                  <div>
                    <div className="admin-table-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <FileText size={15} color="#E50914" /> {invoice.invoiceNumber}
                    </div>
                    <div className="admin-table-sub">
                      Issued {formatDateTime(invoice.issuedAt)} · Amount $
                      {Number(invoice.amount).toLocaleString('en-US')} · {invoice.paymentStatus}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="admin-btn-primary"
                    onClick={() => downloadInvoicePdf(invoice)}
                  >
                    <Download size={14} /> Download Invoice PDF
                  </button>
                </div>
              ) : (
                <div className="admin-detail-box">
                  <span className="admin-table-sub">
                    No invoice generated yet. Invoices are issued automatically only after verified
                    successful payment.
                  </span>
                </div>
              )}
            </>
          ) : null}
        </div>

        <div className="admin-modal-foot">
          <button type="button" className="admin-btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
