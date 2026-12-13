import { useEffect } from 'react';
import { Calendar, Mail, MapPin, Phone, Users, X } from 'lucide-react';
import { PaymentStatusBadge, StatusBadge } from './AdminUI';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export default function BookingDetailsModal({
  booking,
  updatingId,
  onStatusChange,
  onClose,
}) {
  useEffect(() => {
    if (!booking) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [booking, onClose]);

  if (!booking) return null;

  const isUpdating = updatingId === booking.id;

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <div>
            <h2 id="booking-modal-title" style={{ fontSize: '1.22rem', fontWeight: 800 }}>
              Booking <span className="text-crimson">{booking.bookingReference}</span>
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Submitted on{' '}
              {new Date(booking.createdAt).toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          <button
            type="button"
            className="admin-close-btn"
            onClick={onClose}
            aria-label="Close booking details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-modal-body">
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
              <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Current Status:
              </span>
              <StatusBadge status={booking.status} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label
                htmlFor="modal-booking-status"
                style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}
              >
                Update Status:
              </label>
              <select
                id="modal-booking-status"
                className="admin-select"
                style={{ width: 'auto', padding: '0.45rem 0.75rem' }}
                value={booking.status}
                disabled={isUpdating}
                onChange={(e) => onStatusChange(booking.id, e.target.value)}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-detail-grid">
            <div className="admin-detail-box">
              <span className="admin-detail-label">Customer Name</span>
              <span className="admin-detail-value">{booking.customerName}</span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Customer Email</span>
              <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Mail size={14} color="#E50914" /> {booking.customerEmail}
              </span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Phone Number</span>
              <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Phone size={14} color="#E50914" /> {booking.customerPhone}
              </span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Destination</span>
              <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={14} color="#E50914" /> {booking.destination}
              </span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Tour Package</span>
              <span className="admin-detail-value">{booking.packageName}</span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Travel Date</span>
              <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={14} color="#E50914" />{' '}
                {new Date(booking.travelDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Travellers</span>
              <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Users size={14} color="#E50914" /> {booking.travellers}
              </span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Total Amount</span>
              <span className="admin-detail-value" style={{ fontSize: '1.15rem', color: 'var(--primary-red)' }}>
                ${Number(booking.totalPrice).toLocaleString('en-US')}
              </span>
            </div>

            <div className="admin-detail-box">
              <span className="admin-detail-label">Payment Status</span>
              <div style={{ marginTop: 2 }}>
                <PaymentStatusBadge status={booking.paymentStatus} />
              </div>
            </div>
          </div>

          <div className="admin-detail-box">
            <span className="admin-detail-label">Special Requests</span>
            <span className="admin-detail-value" style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>
              {booking.specialRequests || 'No special requests noted.'}
            </span>
          </div>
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
