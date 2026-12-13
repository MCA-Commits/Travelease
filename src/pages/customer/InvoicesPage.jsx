import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Download,
  Eye,
  FileText,
  Printer,
  RefreshCw,
  Search,
} from 'lucide-react';
import { paymentService } from '../../services/paymentService';
import {
  AdminEmptyState,
  AdminFeedback,
  AdminLoadingState,
  PaymentStatusBadge,
} from '../../components/admin/AdminUI';
import InvoiceSheetModal, { InvoiceSheet } from '../../components/customer/InvoiceSheetModal';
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

export default function InvoicesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [printInvoice, setPrintInvoice] = useState(null);

  const loadInvoices = useCallback(async (search = '') => {
    setLoading(true);
    try {
      const res = await paymentService.getInvoices({ search });
      setInvoices(res.invoices || []);
      setFeedback(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to load your invoices.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadInvoices(searchTerm);
    }, 160);
    return () => clearTimeout(timer);
  }, [searchTerm, loadInvoices]);

  useEffect(() => {
    if (!printInvoice) return undefined;
    const rafId = requestAnimationFrame(() => {
      window.print();
    });
    const handleAfterPrint = () => setPrintInvoice(null);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [printInvoice]);

  return (
    <div>
      <div className="customer-page-content">
        <div className="admin-page-head">
          <div>
            <span className="admin-page-eyebrow">Customer Portal · Billing</span>
            <h1 className="admin-page-title">
              My <span className="text-crimson">Invoices</span>
            </h1>
            <p className="admin-page-subtitle">
              View verified payment receipts, inspect billing details, and download official PDF invoices.
            </p>
          </div>

          <div className="admin-head-actions">
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={() => loadInvoices(searchTerm)}
              disabled={loading}
            >
              <RefreshCw size={15} /> Refresh
            </button>
            <Link to="/payment" className="admin-btn-primary">
              <Compass size={15} /> Pay Pending Booking
            </Link>
          </div>
        </div>

        <AdminFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

        <div className="admin-toolbar">
          <div className="admin-search-box" style={{ maxWidth: 480 }}>
            <Search size={16} className="admin-search-icon" />
            <input
              type="search"
              className="admin-input"
              placeholder="Search by invoice number, booking ID, or destination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search invoices"
            />
          </div>
        </div>

        {loading ? (
          <AdminLoadingState label="Loading your invoices..." />
        ) : invoices.length === 0 ? (
          <AdminEmptyState
            icon={FileText}
            title={searchTerm ? 'No matching invoices found' : 'No invoices generated yet'}
            description={
              searchTerm
                ? 'Try searching with a different invoice number, booking reference, or destination.'
                : 'Invoices are automatically generated once a booking payment is verified and completed.'
            }
            action={
              searchTerm ? (
                <button type="button" className="admin-btn-ghost" onClick={() => setSearchTerm('')}>
                  Clear Search
                </button>
              ) : (
                <Link to="/my-bookings" className="admin-btn-primary">
                  Go to My Bookings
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
                    <th>Invoice Number</th>
                    <th>Booking &amp; Trip</th>
                    <th>Payment Date</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td>
                        <span className="admin-table-primary" style={{ color: 'var(--primary-red)' }}>
                          {inv.invoiceNumber}
                        </span>
                        <div className="admin-table-sub">{inv.transactionId}</div>
                      </td>
                      <td>
                        <div className="admin-table-primary">{inv.packageName}</div>
                        <div className="admin-table-sub">
                          {inv.bookingReference} · {inv.destination} · {formatDate(inv.travelDate)}
                        </div>
                      </td>
                      <td>{formatDate(inv.paymentDate || inv.issuedAt)}</td>
                      <td>{inv.paymentMethod}</td>
                      <td className="admin-table-primary">
                        ${Number(inv.amount).toLocaleString('en-US')}
                      </td>
                      <td>
                        <PaymentStatusBadge status={inv.paymentStatus} />
                      </td>
                      <td>
                        <div className="customer-booking-actions">
                          <button
                            type="button"
                            className="admin-btn-sm"
                            onClick={() => setSelectedInvoice(inv)}
                          >
                            <Eye size={14} /> View
                          </button>
                          <button
                            type="button"
                            className="admin-btn-sm"
                            onClick={() => downloadInvoicePdf(inv)}
                            title="Download Invoice PDF"
                          >
                            <Download size={14} /> PDF
                          </button>
                          <button
                            type="button"
                            className="admin-btn-sm"
                            onClick={() => setPrintInvoice(inv)}
                            title="Print Invoice"
                          >
                            <Printer size={14} /> Print
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="customer-mobile-bookings">
              {invoices.map((inv) => (
                <article key={inv.id} className="customer-booking-card">
                  <div className="customer-booking-card-top">
                    <div>
                      <div className="admin-table-primary" style={{ color: 'var(--primary-red)' }}>
                        {inv.invoiceNumber}
                      </div>
                      <div className="admin-table-primary">{inv.packageName}</div>
                      <div className="admin-table-sub">
                        {inv.bookingReference} · {inv.destination}
                      </div>
                    </div>
                    <PaymentStatusBadge status={inv.paymentStatus} />
                  </div>

                  <div className="customer-booking-card-grid">
                    <div>
                      <span className="admin-detail-label">Payment Date</span>
                      <span className="admin-detail-value">
                        {formatDate(inv.paymentDate || inv.issuedAt)}
                      </span>
                    </div>
                    <div>
                      <span className="admin-detail-label">Amount</span>
                      <span className="admin-detail-value" style={{ color: 'var(--primary-red)' }}>
                        ${Number(inv.amount).toLocaleString('en-US')}
                      </span>
                    </div>
                    <div>
                      <span className="admin-detail-label">Travel Date</span>
                      <span className="admin-detail-value">{formatDate(inv.travelDate)}</span>
                    </div>
                    <div>
                      <span className="admin-detail-label">Method</span>
                      <span className="admin-detail-value">{inv.paymentMethod}</span>
                    </div>
                  </div>

                  <div className="customer-booking-card-actions">
                    <button
                      type="button"
                      className="admin-btn-sm"
                      onClick={() => setSelectedInvoice(inv)}
                    >
                      <Eye size={14} /> View
                    </button>
                    <button
                      type="button"
                      className="admin-btn-sm"
                      onClick={() => downloadInvoicePdf(inv)}
                    >
                      <Download size={14} /> Download PDF
                    </button>
                    <button
                      type="button"
                      className="admin-btn-sm"
                      onClick={() => setPrintInvoice(inv)}
                    >
                      <Printer size={14} /> Print
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      <InvoiceSheetModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />

      {printInvoice && !selectedInvoice && (
        <div className="print-only-sheet" aria-hidden="true">
          <InvoiceSheet invoice={printInvoice} />
        </div>
      )}
    </div>
  );
}
