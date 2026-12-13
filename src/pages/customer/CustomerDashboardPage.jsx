import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  CheckCheck,
  Compass,
  CreditCard,
  Eye,
  FileText,
  RefreshCw,
  UserCircle2,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { customerService } from '../../services/customerService';
import {
  AdminEmptyState,
  AdminFeedback,
  AdminLoadingState,
  PaymentStatusBadge,
  StatusBadge,
} from '../../components/admin/AdminUI';
import BookingTicketModal from '../../components/customer/BookingTicketModal';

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

export default function CustomerDashboardPage() {
  const { currentUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await customerService.getDashboard();
      setData(res);
    } catch (err) {
      setError({ type: 'error', text: err.message || 'Unable to load your dashboard summary.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    customerService
      .getDashboard()
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError({ type: 'error', text: err.message || 'Unable to load your dashboard summary.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = data?.stats || {
    totalBookings: 0,
    upcomingBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0,
  };
  const recentBookings = data?.recentBookings || [];
  const firstName = currentUser?.fullName?.split(' ')[0] || 'Traveler';

  return (
    <div>
      <div className="customer-page-content">
        <div className="customer-welcome-panel">
          <div>
            <span className="admin-page-eyebrow">Customer Dashboard · Overview</span>
            <h1 className="customer-welcome-title">
              Welcome back, <span className="text-crimson">{firstName}</span>
            </h1>
            <p className="customer-welcome-sub">
              Track your upcoming adventures, download e-tickets, and manage your TravelEase profile.
            </p>
          </div>

          <div className="admin-head-actions">
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={loadDashboard}
              disabled={loading}
            >
              <RefreshCw size={15} /> Refresh
            </button>
            <Link to="/my-bookings" className="admin-btn-primary">
              <CalendarCheck2 size={15} /> My Bookings
            </Link>
          </div>
        </div>

        <AdminFeedback feedback={error} onDismiss={() => setError(null)} />

        {loading && !data ? (
          <AdminLoadingState label="Loading your travel overview..." />
        ) : (
          <>
            <section className="admin-kpi-grid" aria-label="Booking summary metrics">
              <Link to="/my-bookings" className="admin-kpi-card is-clickable">
                <div className="admin-kpi-top">
                  <span className="admin-kpi-label">Total Bookings</span>
                  <span className="admin-kpi-icon">
                    <CalendarCheck2 size={18} />
                  </span>
                </div>
                <div className="admin-kpi-value">{stats.totalBookings}</div>
                <div className="admin-kpi-meta">All reservations on your account</div>
              </Link>

              <Link to="/my-bookings?status=Confirmed" className="admin-kpi-card is-clickable">
                <div className="admin-kpi-top">
                  <span className="admin-kpi-label">Upcoming Bookings</span>
                  <span className="admin-kpi-icon">
                    <CalendarClock size={18} />
                  </span>
                </div>
                <div className="admin-kpi-value">{stats.upcomingBookings}</div>
                <div className="admin-kpi-meta">Scheduled upcoming departures</div>
              </Link>

              <Link to="/my-bookings?status=Completed" className="admin-kpi-card is-clickable">
                <div className="admin-kpi-top">
                  <span className="admin-kpi-label">Completed Bookings</span>
                  <span className="admin-kpi-icon">
                    <CheckCheck size={18} />
                  </span>
                </div>
                <div className="admin-kpi-value">{stats.completedBookings}</div>
                <div className="admin-kpi-meta">Past journeys completed</div>
              </Link>

              <Link to="/my-bookings?status=Cancelled" className="admin-kpi-card is-clickable">
                <div className="admin-kpi-top">
                  <span className="admin-kpi-label">Cancelled Bookings</span>
                  <span className="admin-kpi-icon">
                    <XCircle size={18} />
                  </span>
                </div>
                <div className="admin-kpi-value">{stats.cancelledBookings}</div>
                <div className="admin-kpi-meta">Cancelled reservations</div>
              </Link>
            </section>

            <section className="admin-quick-links" aria-label="Quick navigation">
              <Link to="/my-bookings" className="admin-quick-card">
                <div>
                  <div className="admin-table-primary">My Bookings &amp; Tickets</div>
                  <div className="admin-table-sub">Search trips, view details &amp; download PDF tickets</div>
                </div>
                <ArrowRight size={18} color="#E50914" />
              </Link>

              <Link to="/profile" className="admin-quick-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <UserCircle2 size={20} color="#E50914" />
                  <div>
                    <div className="admin-table-primary">Manage Profile</div>
                    <div className="admin-table-sub">Update name, email, phone &amp; avatar</div>
                  </div>
                </div>
                <ArrowRight size={18} color="#E50914" />
              </Link>

              <Link to="/invoices" className="admin-quick-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <FileText size={20} color="#E50914" />
                  <div>
                    <div className="admin-table-primary">Invoices &amp; Payments</div>
                    <div className="admin-table-sub">
                      {stats.invoiceCount || 0} paid invoice(s) · {stats.unpaidBookings || 0} awaiting payment
                    </div>
                  </div>
                </div>
                <ArrowRight size={18} color="#E50914" />
              </Link>

              <Link to="/book" className="admin-quick-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Compass size={20} color="#E50914" />
                  <div>
                    <div className="admin-table-primary">Plan Next Journey</div>
                    <div className="admin-table-sub">Browse curated tour packages across India</div>
                  </div>
                </div>
                <ArrowRight size={18} color="#E50914" />
              </Link>
            </section>

            <section className="admin-panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  marginBottom: '1.1rem',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '1.22rem', fontWeight: 700 }}>
                    Recent Booking <span className="text-crimson">Activity</span>
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Your latest TravelEase reservations and ticket status updates
                  </p>
                </div>
                <Link to="/my-bookings" className="admin-btn-sm">
                  View All Bookings <ArrowRight size={14} />
                </Link>
              </div>

              {recentBookings.length === 0 ? (
                <AdminEmptyState
                  icon={CalendarCheck2}
                  title="No bookings yet"
                  description="You haven't booked a tour yet. Explore our curated destinations to reserve your first trip."
                  action={
                    <Link to="/book" className="admin-btn-primary">
                      <Compass size={15} /> Explore Packages
                    </Link>
                  }
                />
              ) : (
                <>
                  <div className="admin-table-wrap customer-desktop-table">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Booking ID</th>
                          <th>Tour Package</th>
                          <th>Travel Date</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Payment</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentBookings.map((booking) => {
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
                                  {booking.destination} · {booking.travellers}{' '}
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
                                  <button
                                    type="button"
                                    className="admin-btn-sm"
                                    onClick={() => setSelectedBooking(booking)}
                                  >
                                    <Eye size={14} /> View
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
                    {recentBookings.map((booking) => {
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
                              <div className="admin-table-sub">{booking.destination}</div>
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
                              <span className="admin-detail-label">Amount</span>
                              <span className="admin-detail-value">
                                ${Number(booking.totalPrice).toLocaleString('en-US')}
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
                            <button
                              type="button"
                              className="admin-btn-sm"
                              onClick={() => setSelectedBooking(booking)}
                            >
                              <Eye size={14} /> View Details &amp; Ticket
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </div>

      <BookingTicketModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />
    </div>
  );
}
