import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarCheck2,
  Compass,
  CreditCard,
  Download,
  Eye,
  FileText,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { customerService } from '../../services/customerService';
import { paymentService } from '../../services/paymentService';
import {
  AdminEmptyState,
  AdminFeedback,
  AdminLoadingState,
  PaymentStatusBadge,
  StatusBadge,
} from '../../components/admin/AdminUI';
import BookingTicketModal, { TicketSheet } from '../../components/customer/BookingTicketModal';
import InvoiceSheetModal from '../../components/customer/InvoiceSheetModal';
import { downloadTicketPdf } from '../../utils/ticketPdf';

const STATUS_FILTERS = ['All', 'Confirmed', 'Pending', 'Completed', 'Cancelled'];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Booked Date: Newest First' },
  { value: 'oldest', label: 'Booked Date: Oldest First' },
  { value: 'travel_asc', label: 'Travel Date: Soonest First' },
  { value: 'travel_desc', label: 'Travel Date: Latest First' },
  { value: 'amount_desc', label: 'Amount: High to Low' },
  { value: 'amount_asc', label: 'Amount: Low to High' },
];

function formatDate(value) {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function MyBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = STATUS_FILTERS.includes(searchParams.get('status'))
    ? searchParams.get('status')
    : 'All';

  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [searchTerm, setSearchTerm] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [printBooking, setPrintBooking] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const loadBookings = useCallback(async (filters) => {
    setLoading(true);
    try {
      const res = await customerService.getBookings(filters);
      setBookings(res.bookings || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to load your bookings.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBookings({
        status: statusFilter,
        search: searchTerm,
        fromDate,
        toDate,
        sort: sortBy,
      });
    }, 160);
    return () => clearTimeout(timer);
  }, [statusFilter, searchTerm, fromDate, toDate, sortBy, loadBookings]);

  useEffect(() => {
    if (!printBooking) return undefined;
    const rafId = requestAnimationFrame(() => {
      window.print();
    });
    const handleAfterPrint = () => setPrintBooking(null);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [printBooking]);

  const handleStatusChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    if (nextStatus === 'All') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ status: nextStatus }, { replace: true });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setFromDate('');
    setToDate('');
    setSortBy('newest');
    handleStatusChange('All');
  };

  const hasActiveFilters =
    statusFilter !== 'All' || Boolean(searchTerm) || Boolean(fromDate) || Boolean(toDate) || sortBy !== 'newest';

  const handleViewBooking = async (booking) => {
    setSelectedBooking(booking);
    try {
      const res = await customerService.getBookingDetails(booking.id);
      if (res?.booking) {
        setSelectedBooking(res.booking);
      }
    } catch {
      // Keep already-loaded booking object if detail refresh fails
    }
  };

  const handleViewInvoice = async (booking) => {
    try {
      const targetId = booking.invoiceId || booking.id;
      const res = await paymentService.getInvoiceDetails(targetId);
      if (res?.invoice) {
        setSelectedInvoice(res.invoice);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Unable to load invoice for this booking.' });
    }
  };

  return (
    <div>
      <div className="customer-page-content">
        <div className="admin-page-head">
          <div>
            <span className="admin-page-eyebrow">Customer Portal · Reservations</span>
            <h1 className="admin-page-title">
              My <span className="text-crimson">Bookings</span>
            </h1>
            <p className="admin-page-subtitle">
              Search, filter, inspect details, and download or print your official TravelEase e-tickets.
            </p>
          </div>

          <div className="admin-head-actions">
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={() =>
                loadBookings({
                  status: statusFilter,
                  search: searchTerm,
                  fromDate,
                  toDate,
                  sort: sortBy,
                })
              }
              disabled={loading}
            >
              <RefreshCw size={15} /> Refresh
            </button>
            <Link to="/book" className="admin-btn-primary">
              <Compass size={15} /> Book New Tour
            </Link>
          </div>
        </div>

        <AdminFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

        <div className="customer-filters-panel">
          <div className="admin-toolbar" style={{ marginBottom: 0 }}>
            <div className="admin-search-box" style={{ maxWidth: 'none' }}>
              <Search size={16} className="admin-search-icon" />
              <input
                type="search"
                className="admin-input"
                placeholder="Search by booking ID (e.g. TE-482910), package, or destination..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search bookings"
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
                  onClick={() => handleStatusChange(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="customer-filter-controls">
            <div className="customer-filter-field">
              <label htmlFor="bookings-from-date" className="customer-filter-label">
                Travel Date From
              </label>
              <input
                id="bookings-from-date"
                type="date"
                className="admin-input"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>

            <div className="customer-filter-field">
              <label htmlFor="bookings-to-date" className="customer-filter-label">
                Travel Date To
              </label>
              <input
                id="bookings-to-date"
                type="date"
                className="admin-input"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>

            <div className="customer-filter-field">
              <label htmlFor="bookings-sort" className="customer-filter-label">
                Sort By
              </label>
              <select
                id="bookings-sort"
                className="admin-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="customer-filter-field">
              <button
                type="button"
                className="admin-btn-ghost"
                onClick={handleResetFilters}
                disabled={!hasActiveFilters}
                style={{ width: '100%' }}
              >
                <RotateCcw size={14} /> Reset Filters
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <AdminLoadingState label="Loading your bookings..." />
        ) : bookings.length === 0 ? (
          <AdminEmptyState
            icon={CalendarCheck2}
            title={hasActiveFilters ? 'No matching bookings found' : 'You have no bookings yet'}
            description={
              hasActiveFilters
                ? 'Try clearing or adjusting your search query, status pill, or travel date range.'
                : 'Ready to explore India? Reserve your first curated tour package to see your trips and tickets here.'
            }
            action={
              hasActiveFilters ? (
                <button type="button" className="admin-btn-ghost" onClick={handleResetFilters}>
                  <RotateCcw size={14} /> Clear All Filters
                </button>
              ) : (
                <Link to="/book" className="admin-btn-primary">
                  <Compass size={15} /> Explore Tour Packages
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="admin-table-wrap customer-desktop-table">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Service / Tour Package</th>
                    <th>Travel Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => {
                    const needsPayment =
                      booking.status !== 'Cancelled' && booking.paymentStatus !== 'Paid';
                    return (
                      <tr key={booking.id}>
                        <td>
                          <span className="admin-table-primary" style={{ color: 'var(--primary-red)' }}>
                            {booking.bookingReference}
                          </span>
                          <div className="admin-table-sub">Booked {formatDate(booking.createdAt)}</div>
                        </td>
                        <td>
                          <div className="admin-table-primary">{booking.packageName}</div>
                          <div className="admin-table-sub">
                            {booking.destination}
                            {booking.packageDuration ? ` · ${booking.packageDuration}` : ''} ·{' '}
                            {booking.travellers}{' '}
                            {booking.travellers === 1 ? 'traveller' : 'travellers'}
                          </div>
                        </td>
                        <td>{formatDate(booking.travelDate)}</td>
                        <td className="admin-table-primary">
                          ${Number(booking.totalPrice).toLocaleString('en-US')}
                        </td>
                        <td>
                          <StatusBadge status={booking.status} />
                        </td>
                        <td>
                          <PaymentStatusBadge status={booking.paymentStatus} />
                        </td>
                        <td>
                          <div className="customer-booking-actions">
                            {needsPayment && (
                              <Link
                                to={`/payment/${booking.id}`}
                                state={{ booking }}
                                className="admin-btn-sm"
                                style={{ borderColor: 'var(--border-red)' }}
                              >
                                <CreditCard size={14} /> Pay Now
                              </Link>
                            )}
                            {booking.paymentStatus === 'Paid' && (
                              <button
                                type="button"
                                className="admin-btn-sm"
                                onClick={() => handleViewInvoice(booking)}
                                title="View Invoice"
                              >
                                <FileText size={14} /> Invoice
                              </button>
                            )}
                            <button
                              type="button"
                              className="admin-btn-sm"
                              onClick={() => handleViewBooking(booking)}
                            >
                              <Eye size={14} /> Details
                            </button>
                            <button
                              type="button"
                              className="admin-btn-sm"
                              onClick={() => downloadTicketPdf(booking)}
                              title="Download PDF Ticket"
                            >
                              <Download size={14} /> PDF
                            </button>
                            <button
                              type="button"
                              className="admin-btn-sm"
                              onClick={() => setPrintBooking(booking)}
                              title="Print Ticket"
                            >
                              <Printer size={14} /> Print
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="customer-mobile-bookings">
              {bookings.map((booking) => {
                const needsPayment =
                  booking.status !== 'Cancelled' && booking.paymentStatus !== 'Paid';
                return (
                  <article key={booking.id} className="customer-booking-card">
                    <div className="customer-booking-card-top">
                      <div>
                        <div className="admin-table-primary" style={{ color: 'var(--primary-red)' }}>
                          {booking.bookingReference}
                        </div>
                        <div className="admin-table-primary">{booking.packageName}</div>
                        <div className="admin-table-sub">
                          {booking.destination} · {booking.travellers}{' '}
                          {booking.travellers === 1 ? 'traveller' : 'travellers'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                        <StatusBadge status={booking.status} />
                        <PaymentStatusBadge status={booking.paymentStatus} />
                      </div>
                    </div>

                    <div className="customer-booking-card-grid">
                      <div>
                        <span className="admin-detail-label">Travel Date</span>
                        <span className="admin-detail-value">{formatDate(booking.travelDate)}</span>
                      </div>
                      <div>
                        <span className="admin-detail-label">Booked On</span>
                        <span className="admin-detail-value">{formatDate(booking.createdAt)}</span>
                      </div>
                      <div>
                        <span className="admin-detail-label">Amount</span>
                        <span className="admin-detail-value" style={{ color: 'var(--primary-red)' }}>
                          ${Number(booking.totalPrice).toLocaleString('en-US')}
                        </span>
                      </div>
                      <div>
                        <span className="admin-detail-label">Duration</span>
                        <span className="admin-detail-value">
                          {booking.packageDuration || 'Curated Package'}
                        </span>
                      </div>
                    </div>

                    <div className="customer-booking-card-actions">
                      {needsPayment && (
                        <Link
                          to={`/payment/${booking.id}`}
                          state={{ booking }}
                          className="admin-btn-sm"
                          style={{ borderColor: 'var(--border-red)' }}
                        >
                          <CreditCard size={14} /> Pay Now
                        </Link>
                      )}
                      {booking.paymentStatus === 'Paid' && (
                        <button
                          type="button"
                          className="admin-btn-sm"
                          onClick={() => handleViewInvoice(booking)}
                        >
                          <FileText size={14} /> View Invoice
                        </button>
                      )}
                      <button
                        type="button"
                        className="admin-btn-sm"
                        onClick={() => handleViewBooking(booking)}
                      >
                        <Eye size={14} /> Details
                      </button>
                      <button
                        type="button"
                        className="admin-btn-sm"
                        onClick={() => downloadTicketPdf(booking)}
                      >
                        <Download size={14} /> Download PDF
                      </button>
                      <button
                        type="button"
                        className="admin-btn-sm"
                        onClick={() => setPrintBooking(booking)}
                      >
                        <Printer size={14} /> Print Ticket
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>

      <BookingTicketModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />

      <InvoiceSheetModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />

      {printBooking && !selectedBooking && !selectedInvoice && (
        <div className="print-only-sheet" aria-hidden="true">
          <TicketSheet booking={printBooking} />
        </div>
      )}
    </div>
  );
}
