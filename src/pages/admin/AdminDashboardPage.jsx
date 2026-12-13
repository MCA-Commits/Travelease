import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  RefreshCw,
  Users,
  XCircle,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import {
  AdminEmptyState,
  AdminFeedback,
  AdminLoadingState,
  StatusBadge,
} from '../../components/admin/AdminUI';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getDashboard();
      setData(res);
    } catch (err) {
      setError({ type: 'error', text: err.message || 'Failed to load dashboard summary.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    adminService
      .getDashboard()
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError({ type: 'error', text: err.message || 'Failed to load dashboard summary.' });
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
    totalPackages: 0,
    totalCustomers: 0,
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    totalRevenue: 0,
  };
  const paymentStats = data?.paymentStats || {
    totalPayments: 0,
    successfulPayments: 0,
    pendingPayments: 0,
    failedPayments: 0,
    collectedRevenue: 0,
  };
  const recentBookings = data?.recentBookings || [];

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="admin-page-eyebrow">Module 3 · Overview</span>
          <h1 className="admin-page-title">
            Operations <span className="text-crimson">Dashboard</span>
          </h1>
          <p className="admin-page-subtitle">
            Real-time snapshot of tour packages, registered customers, and booking pipeline.
          </p>
        </div>

        <div className="admin-head-actions">
          <button type="button" className="admin-btn-ghost" onClick={loadDashboard} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
          <Link to="/admin/packages" className="admin-btn-primary">
            <Package size={15} /> Manage Packages
          </Link>
        </div>
      </div>

      <AdminFeedback feedback={error} onDismiss={() => setError(null)} />

      {loading && !data ? (
        <AdminLoadingState label="Loading dashboard metrics..." />
      ) : (
        <>
          <section className="admin-kpi-grid" aria-label="Key metrics">
            <Link to="/admin/packages" className="admin-kpi-card is-clickable">
              <div className="admin-kpi-top">
                <span className="admin-kpi-label">Total Tour Packages</span>
                <span className="admin-kpi-icon">
                  <Package size={18} />
                </span>
              </div>
              <div className="admin-kpi-value">{stats.totalPackages}</div>
              <div className="admin-kpi-meta">Active curated travel packages</div>
            </Link>

            <Link to="/admin/customers" className="admin-kpi-card is-clickable">
              <div className="admin-kpi-top">
                <span className="admin-kpi-label">Registered Customers</span>
                <span className="admin-kpi-icon">
                  <Users size={18} />
                </span>
              </div>
              <div className="admin-kpi-value">{stats.totalCustomers}</div>
              <div className="admin-kpi-meta">Travellers with TravelEase accounts</div>
            </Link>

            <Link to="/admin/bookings" className="admin-kpi-card is-clickable">
              <div className="admin-kpi-top">
                <span className="admin-kpi-label">Total Bookings</span>
                <span className="admin-kpi-icon">
                  <CalendarCheck2 size={18} />
                </span>
              </div>
              <div className="admin-kpi-value">{stats.totalBookings}</div>
              <div className="admin-kpi-meta">All-time customer reservations</div>
            </Link>

            <div className="admin-kpi-card">
              <div className="admin-kpi-top">
                <span className="admin-kpi-label">Active Booking Value</span>
                <span className="admin-kpi-icon">
                  <DollarSign size={18} />
                </span>
              </div>
              <div className="admin-kpi-value">
                ${Number(stats.totalRevenue || 0).toLocaleString('en-US')}
              </div>
              <div className="admin-kpi-meta">Excludes cancelled bookings</div>
            </div>
          </section>

          <section className="admin-status-grid" aria-label="Booking status summary">
            <Link to="/admin/bookings?status=Pending" className="admin-status-card">
              <div>
                <div className="admin-kpi-label" style={{ marginBottom: 6 }}>
                  Pending Bookings
                </div>
                <div className="admin-status-card-count" style={{ color: '#fcd34d' }}>
                  {stats.pendingBookings}
                </div>
              </div>
              <span className="admin-badge admin-badge--pending">
                <Clock size={14} /> Awaiting Review
              </span>
            </Link>

            <Link to="/admin/bookings?status=Confirmed" className="admin-status-card">
              <div>
                <div className="admin-kpi-label" style={{ marginBottom: 6 }}>
                  Confirmed Bookings
                </div>
                <div className="admin-status-card-count" style={{ color: '#86efac' }}>
                  {stats.confirmedBookings}
                </div>
              </div>
              <span className="admin-badge admin-badge--confirmed">
                <CheckCircle2 size={14} /> Approved
              </span>
            </Link>

            <Link to="/admin/bookings?status=Cancelled" className="admin-status-card">
              <div>
                <div className="admin-kpi-label" style={{ marginBottom: 6 }}>
                  Cancelled Bookings
                </div>
                <div className="admin-status-card-count" style={{ color: '#fca5a5' }}>
                  {stats.cancelledBookings}
                </div>
              </div>
              <span className="admin-badge admin-badge--cancelled">
                <XCircle size={14} /> Cancelled
              </span>
            </Link>
          </section>

          <section className="admin-quick-links" aria-label="Quick navigation">
            <Link to="/admin/packages" className="admin-quick-card">
              <div>
                <div className="admin-table-primary">Package Management</div>
                <div className="admin-table-sub">Add, edit, or remove tour packages &amp; seats</div>
              </div>
              <ArrowRight size={18} color="#E50914" />
            </Link>

            <Link to="/admin/customers" className="admin-quick-card">
              <div>
                <div className="admin-table-primary">Customer Directory</div>
                <div className="admin-table-sub">Search travellers &amp; inspect booking history</div>
              </div>
              <ArrowRight size={18} color="#E50914" />
            </Link>

            <Link to="/admin/bookings" className="admin-quick-card">
              <div>
                <div className="admin-table-primary">Booking Pipeline</div>
                <div className="admin-table-sub">Filter &amp; update Pending/Confirmed/Cancelled</div>
              </div>
              <ArrowRight size={18} color="#E50914" />
            </Link>

            <Link to="/admin/payments" className="admin-quick-card">
              <div>
                <div className="admin-table-primary">Payment &amp; Invoice Monitoring</div>
                <div className="admin-table-sub">
                  ${Number(paymentStats.collectedRevenue || 0).toLocaleString('en-US')} collected ·{' '}
                  {paymentStats.successfulPayments} paid · {paymentStats.pendingPayments} pending ·{' '}
                  {paymentStats.failedPayments} failed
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
                  Recent Booking <span className="text-crimson">Activities</span>
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Latest reservations submitted on TravelEase
                </p>
              </div>
              <Link to="/admin/bookings" className="admin-btn-sm">
                View All Bookings <ArrowRight size={14} />
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <AdminEmptyState
                icon={CalendarCheck2}
                title="No recent bookings yet"
                description="New reservations made by customers on the Tour Booking page will appear here."
              />
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Package</th>
                      <th>Travel Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>
                          <span className="admin-table-primary" style={{ color: 'var(--primary-red)' }}>
                            {booking.bookingReference}
                          </span>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
