import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarCheck2, Eye, RefreshCw, Search } from 'lucide-react';
import { adminService } from '../../services/adminService';
import {
  AdminEmptyState,
  AdminFeedback,
  AdminLoadingState,
  StatusBadge,
} from '../../components/admin/AdminUI';
import BookingDetailsModal from '../../components/admin/BookingDetailsModal';

const STATUS_FILTERS = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

export default function AdminBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = STATUS_FILTERS.includes(searchParams.get('status'))
    ? searchParams.get('status')
    : 'All';

  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [searchTerm, setSearchTerm] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const loadBookings = useCallback(async (status, search) => {
    setLoading(true);
    try {
      const res = await adminService.getBookings({ status, search });
      setBookings(res.bookings || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to load bookings.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBookings(statusFilter, searchTerm);
    }, 180);
    return () => clearTimeout(timer);
  }, [statusFilter, searchTerm, loadBookings]);

  const handleFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    if (nextStatus === 'All') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ status: nextStatus }, { replace: true });
    }
  };

  const handleStatusUpdate = async (bookingId, nextStatus) => {
    setUpdatingId(bookingId);
    try {
      const res = await adminService.updateBookingStatus(bookingId, nextStatus);
      const updated = res.booking;

      setBookings((prev) => {
        const mapped = prev.map((b) => (b.id === bookingId ? updated : b));
        return statusFilter === 'All'
          ? mapped
          : mapped.filter((b) => b.status === statusFilter);
      });

      if (selectedBooking?.id === bookingId) {
        setSelectedBooking(updated);
      }
      setFeedback({ type: 'success', text: res.message || `Booking status updated to ${nextStatus}.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to update booking status.' });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="admin-page-eyebrow">Module 3 · Reservations</span>
          <h1 className="admin-page-title">
            Booking <span className="text-crimson">Management</span>
          </h1>
          <p className="admin-page-subtitle">
            Inspect customer bookings, filter by status, search by customer or ID, and update booking statuses.
          </p>
        </div>

        <div className="admin-head-actions">
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={() => loadBookings(statusFilter, searchTerm)}
            disabled={loading}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      <AdminFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="admin-toolbar">
        <div className="admin-search-box">
          <Search size={16} className="admin-search-icon" />
          <input
            type="search"
            className="admin-input"
            placeholder="Search by customer name or booking ID (e.g. TE-482910)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search bookings by customer name or booking ID"
          />
        </div>

        <div className="admin-filter-pills" role="tablist" aria-label="Filter bookings by status">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={statusFilter === status}
              className={`admin-filter-pill ${statusFilter === status ? 'is-active' : ''}`}
              onClick={() => handleFilterChange(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <AdminLoadingState label="Loading customer bookings..." />
      ) : bookings.length === 0 ? (
        <AdminEmptyState
          icon={CalendarCheck2}
          title="No bookings found"
          description={
            searchTerm || statusFilter !== 'All'
              ? 'No bookings match the current status filter or search query.'
              : 'Bookings placed on the Tour Booking page will appear here.'
          }
          action={
            (searchTerm || statusFilter !== 'All') && (
              <button
                type="button"
                className="admin-btn-ghost"
                onClick={() => {
                  setSearchTerm('');
                  handleFilterChange('All');
                }}
              >
                Reset Filters
              </button>
            )
          }
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Tour Package</th>
                <th>Travel Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <span className="admin-table-primary" style={{ color: 'var(--primary-red)' }}>
                      {booking.bookingReference}
                    </span>
                    <div className="admin-table-sub">{booking.id}</div>
                  </td>
                  <td>
                    <div className="admin-table-primary">{booking.customerName}</div>
                    <div className="admin-table-sub">{booking.customerEmail}</div>
                  </td>
                  <td>
                    <div className="admin-table-primary">{booking.packageName}</div>
                    <div className="admin-table-sub">
                      {booking.destination} · {booking.travellers}{' '}
                      {booking.travellers === 1 ? 'traveller' : 'travellers'}
                    </div>
                  </td>
                  <td>
                    {new Date(booking.travelDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td className="admin-table-primary">
                    ${Number(booking.totalPrice).toLocaleString('en-US')}
                  </td>
                  <td>
                    <StatusBadge status={booking.status} />
                  </td>
                  <td>
                    <select
                      aria-label={`Change status for ${booking.bookingReference}`}
                      className="admin-select"
                      style={{ minWidth: 132, padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                      value={booking.status}
                      disabled={updatingId === booking.id}
                      onChange={(e) => handleStatusUpdate(booking.id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn-sm"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <BookingDetailsModal
        booking={selectedBooking}
        updatingId={updatingId}
        onStatusChange={handleStatusUpdate}
        onClose={() => setSelectedBooking(null)}
      />
    </div>
  );
}
