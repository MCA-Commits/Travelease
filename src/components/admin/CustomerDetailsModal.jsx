import { useEffect } from 'react';
import { Calendar, Mail, Phone, User, X } from 'lucide-react';
import { AdminEmptyState, AdminLoadingState, StatusBadge } from './AdminUI';

export default function CustomerDetailsModal({
  open,
  loading,
  customer,
  bookings,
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
      aria-labelledby="customer-modal-title"
      onClick={onClose}
    >
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <div>
            <h2 id="customer-modal-title" style={{ fontSize: '1.22rem', fontWeight: 800 }}>
              {customer ? customer.fullName : 'Customer Profile'}
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Contact information and complete booking history
            </p>
          </div>
          <button
            type="button"
            className="admin-close-btn"
            onClick={onClose}
            aria-label="Close customer details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-modal-body">
          {loading ? (
            <AdminLoadingState label="Loading customer profile & booking history..." />
          ) : customer ? (
            <>
              <div className="admin-detail-grid">
                <div className="admin-detail-box">
                  <span className="admin-detail-label">Customer Name</span>
                  <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <User size={14} color="#E50914" /> {customer.fullName}
                  </span>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label">Email Address</span>
                  <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Mail size={14} color="#E50914" /> {customer.email}
                  </span>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label">Phone Number</span>
                  <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Phone size={14} color="#E50914" /> {customer.phone}
                  </span>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label">Member Since</span>
                  <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} color="#E50914" />{' '}
                    {new Date(customer.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label">Total Bookings</span>
                  <span className="admin-detail-value" style={{ fontSize: '1.15rem' }}>
                    {customer.totalBookings}
                  </span>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label">Total Active Spend</span>
                  <span className="admin-detail-value" style={{ fontSize: '1.15rem', color: 'var(--primary-red)' }}>
                    ${Number(customer.totalSpent || 0).toLocaleString('en-US')}
                  </span>
                </div>
              </div>

              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                Booking History ({bookings.length})
              </h3>

              {bookings.length === 0 ? (
                <AdminEmptyState
                  title="No bookings yet"
                  description="This customer has registered an account but has not submitted any tour bookings yet."
                />
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table" style={{ minWidth: 560 }}>
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Package</th>
                        <th>Travel Date</th>
                        <th>Travellers</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.id}>
                          <td className="admin-table-primary" style={{ color: 'var(--primary-red)' }}>
                            {b.bookingReference}
                          </td>
                          <td>
                            <div className="admin-table-primary">{b.packageName}</div>
                            <div className="admin-table-sub">{b.destination}</div>
                          </td>
                          <td>
                            {new Date(b.travelDate).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </td>
                          <td>{b.travellers}</td>
                          <td className="admin-table-primary">
                            ${Number(b.totalPrice).toLocaleString('en-US')}
                          </td>
                          <td>
                            <StatusBadge status={b.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : null}
        </div>

        <div className="admin-modal-foot">
          <button type="button" className="admin-btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
