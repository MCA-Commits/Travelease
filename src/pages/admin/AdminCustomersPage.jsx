import { useCallback, useEffect, useState } from 'react';
import { Eye, Mail, Phone, RefreshCw, Search, Users } from 'lucide-react';
import { adminService } from '../../services/adminService';
import {
  AdminEmptyState,
  AdminFeedback,
  AdminLoadingState,
} from '../../components/admin/AdminUI';
import CustomerDetailsModal from '../../components/admin/CustomerDetailsModal';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerBookings, setCustomerBookings] = useState([]);

  const loadCustomers = useCallback(async (query = '') => {
    setLoading(true);
    try {
      const res = await adminService.getCustomers(query);
      setCustomers(res.customers || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to load customers.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCustomers(searchTerm);
    }, 180);
    return () => clearTimeout(timer);
  }, [searchTerm, loadCustomers]);

  const handleViewCustomer = async (customer) => {
    setModalOpen(true);
    setDetailLoading(true);
    setSelectedCustomer(customer);
    setCustomerBookings([]);
    try {
      const res = await adminService.getCustomerDetails(customer.id);
      setSelectedCustomer(res.customer);
      setCustomerBookings(res.bookings || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to load customer details.' });
      setModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="admin-page-eyebrow">Module 3 · Travellers</span>
          <h1 className="admin-page-title">
            Customer <span className="text-crimson">Management</span>
          </h1>
          <p className="admin-page-subtitle">
            View registered customers, contact details, booking counts, and individual booking history.
          </p>
        </div>

        <div className="admin-head-actions">
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={() => loadCustomers(searchTerm)}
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
            placeholder="Search customers by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search customers by name or email"
          />
        </div>

        <span className="admin-badge admin-badge--neutral">
          {customers.length} {customers.length === 1 ? 'customer' : 'customers'}
        </span>
      </div>

      {loading ? (
        <AdminLoadingState label="Loading registered customers..." />
      ) : customers.length === 0 ? (
        <AdminEmptyState
          icon={Users}
          title={searchTerm ? 'No customers matched your search' : 'No registered customers yet'}
          description={
            searchTerm
              ? 'No customer accounts match that name or email address.'
              : 'Customers who sign up on TravelEase will appear here.'
          }
          action={
            searchTerm && (
              <button type="button" className="admin-btn-ghost" onClick={() => setSearchTerm('')}>
                Clear Search
              </button>
            )
          }
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Contact Info</th>
                <th>Joined</th>
                <th>Total Bookings</th>
                <th>Active Spend</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((cust) => (
                <tr key={cust.id}>
                  <td>
                    <div className="admin-table-primary">{cust.fullName}</div>
                    <div className="admin-table-sub">ID: {cust.id}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--white)' }}>
                      <Mail size={13} color="#E50914" /> {cust.email}
                    </div>
                    <div className="admin-table-sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Phone size={12} /> {cust.phone}
                    </div>
                  </td>
                  <td>
                    {new Date(cust.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td>
                    <span className="admin-badge admin-badge--neutral">
                      {cust.totalBookings} {cust.totalBookings === 1 ? 'booking' : 'bookings'}
                    </span>
                  </td>
                  <td className="admin-table-primary" style={{ color: 'var(--primary-red)' }}>
                    ${Number(cust.totalSpent || 0).toLocaleString('en-US')}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn-sm"
                      onClick={() => handleViewCustomer(cust)}
                    >
                      <Eye size={14} /> View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CustomerDetailsModal
        open={modalOpen}
        loading={detailLoading}
        customer={selectedCustomer}
        bookings={customerBookings}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
