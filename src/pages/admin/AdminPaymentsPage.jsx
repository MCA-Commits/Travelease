import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Download,
  Eye,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import {
  AdminEmptyState,
  AdminFeedback,
  AdminLoadingState,
  PaymentStatusBadge,
} from '../../components/admin/AdminUI';
import PaymentDetailsModal from '../../components/admin/PaymentDetailsModal';
import { downloadInvoicePdf } from '../../utils/invoicePdf';

const PAYMENT_FILTERS = ['All', 'Success', 'Pending', 'Failed'];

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

export default function AdminPaymentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = PAYMENT_FILTERS.includes(searchParams.get('status'))
    ? searchParams.get('status')
    : 'All';

  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [searchTerm, setSearchTerm] = useState('');
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({
    totalPayments: 0,
    successfulPayments: 0,
    pendingPayments: 0,
    failedPayments: 0,
    collectedRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalData, setModalData] = useState({ payment: null, booking: null, invoice: null });

  const loadPayments = useCallback(async (status, search) => {
    setLoading(true);
    try {
      const res = await adminService.getPayments({ status, search });
      setPayments(res.payments || []);
      if (res.stats) setStats(res.stats);
      setFeedback(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to load payment records.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPayments(statusFilter, searchTerm);
    }, 180);
    return () => clearTimeout(timer);
  }, [statusFilter, searchTerm, loadPayments]);

  const handleFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    if (nextStatus === 'All') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ status: nextStatus }, { replace: true });
    }
  };

  const handleInspectPayment = async (payment) => {
    setModalOpen(true);
    setModalLoading(true);
    setModalData({ payment, booking: null, invoice: null });
    try {
      const res = await adminService.getPaymentDetails(payment.id);
      setModalData({
        payment: res.payment || payment,
        booking: res.booking || null,
        invoice: res.invoice || null,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Unable to load payment details.' });
      setModalOpen(false);
    } finally {
      setModalLoading(false);
    }
  };

  const handleDownloadInvoice = async (payment) => {
    if (!payment.invoiceId) return;
    try {
      const res = await adminService.getInvoiceDetails(payment.invoiceId);
      if (res?.invoice) {
        downloadInvoicePdf(res.invoice);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to download invoice PDF.' });
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="admin-page-eyebrow">Billing &amp; Transactions</span>
          <h1 className="admin-page-title">
            Payment <span className="text-crimson">Management</span>
          </h1>
          <p className="admin-page-subtitle">
            Monitor successful, pending, and failed transactions, inspect linked bookings, and access
            generated invoices.
          </p>
        </div>

        <div className="admin-head-actions">
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={() => loadPayments(statusFilter, searchTerm)}
            disabled={loading}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      <AdminFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      <section className="admin-kpi-grid" aria-label="Payment monitoring metrics">
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Verified Collected Revenue</span>
            <span className="admin-kpi-icon">
              <DollarSign size={18} />
            </span>
          </div>
          <div className="admin-kpi-value">
            ${Number(stats.collectedRevenue || 0).toLocaleString('en-US')}
          </div>
          <div className="admin-kpi-meta">{stats.totalPayments} total payment records</div>
        </div>

        <button
          type="button"
          className="admin-kpi-card is-clickable"
          style={{ textAlign: 'left' }}
          onClick={() => handleFilterChange('Success')}
        >
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Successful Payments</span>
            <span className="admin-kpi-icon">
              <CheckCircle2 size={18} />
            </span>
          </div>
          <div className="admin-kpi-value" style={{ color: '#86efac' }}>
            {stats.successfulPayments}
          </div>
          <div className="admin-kpi-meta">Verified &amp; invoiced transactions</div>
        </button>

        <button
          type="button"
          className="admin-kpi-card is-clickable"
          style={{ textAlign: 'left' }}
          onClick={() => handleFilterChange('Pending')}
        >
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Pending Payments</span>
            <span className="admin-kpi-icon">
              <Clock size={18} />
            </span>
          </div>
          <div className="admin-kpi-value" style={{ color: '#fcd34d' }}>
            {stats.pendingPayments}
          </div>
          <div className="admin-kpi-meta">Awaiting gateway confirmation</div>
        </button>

        <button
          type="button"
          className="admin-kpi-card is-clickable"
          style={{ textAlign: 'left' }}
          onClick={() => handleFilterChange('Failed')}
        >
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Failed Payments</span>
            <span className="admin-kpi-icon">
              <XCircle size={18} />
            </span>
          </div>
          <div className="admin-kpi-value" style={{ color: '#fca5a5' }}>
            {stats.failedPayments}
          </div>
          <div className="admin-kpi-meta">Declined or incomplete attempts</div>
        </button>
      </section>

      <div className="admin-toolbar">
        <div className="admin-search-box">
          <Search size={16} className="admin-search-icon" />
          <input
            type="search"
            className="admin-input"
            placeholder="Search by customer name or booking ID (e.g. TE-482910)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search payments by customer name or booking ID"
          />
        </div>

        <div className="admin-filter-pills" role="tablist" aria-label="Filter payments by status">
          {PAYMENT_FILTERS.map((status) => (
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
        <AdminLoadingState label="Loading payment transactions..." />
      ) : payments.length === 0 ? (
        <AdminEmptyState
          icon={CreditCard}
          title="No payment records found"
          description={
            searchTerm || statusFilter !== 'All'
              ? 'No transactions match the selected payment status or search query.'
              : 'Customer payments processed via TravelEase checkout will appear here.'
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
                <th>Transaction ID</th>
                <th>Customer</th>
                <th>Booking &amp; Trip</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Invoice</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <span className="admin-table-primary" style={{ color: 'var(--primary-red)' }}>
                      {payment.transactionId}
                    </span>
                    <div className="admin-table-sub">{formatDateTime(payment.createdAt)}</div>
                  </td>
                  <td>
                    <div className="admin-table-primary">{payment.customerName}</div>
                    <div className="admin-table-sub">{payment.customerEmail}</div>
                  </td>
                  <td>
                    <div className="admin-table-primary">{payment.bookingReference}</div>
                    <div className="admin-table-sub">
                      {payment.destination} · {payment.packageName}
                    </div>
                  </td>
                  <td>
                    <div>{payment.paymentMethod}</div>
                    <div className="admin-table-sub">{payment.paymentChannelLabel}</div>
                  </td>
                  <td className="admin-table-primary">
                    ${Number(payment.amount).toLocaleString('en-US')}
                  </td>
                  <td>
                    <PaymentStatusBadge status={payment.status} />
                  </td>
                  <td>
                    {payment.invoiceNumber ? (
                      <button
                        type="button"
                        className="admin-btn-sm"
                        onClick={() => handleDownloadInvoice(payment)}
                        title={`Download ${payment.invoiceNumber}`}
                      >
                        <Download size={13} /> {payment.invoiceNumber}
                      </button>
                    ) : (
                      <span className="admin-table-sub">—</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn-sm"
                      onClick={() => handleInspectPayment(payment)}
                    >
                      <Eye size={14} /> Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <PaymentDetailsModal
        open={modalOpen}
        loading={modalLoading}
        payment={modalData.payment}
        booking={modalData.booking}
        invoice={modalData.invoice}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
