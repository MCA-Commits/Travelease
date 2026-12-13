import { useEffect } from 'react';
import {
  Calendar,
  CreditCard,
  Download,
  FileText,
  Hash,
  Mail,
  MapPin,
  Phone,
  Printer,
  User,
  Users,
  X,
} from 'lucide-react';
import { PaymentStatusBadge } from '../admin/AdminUI';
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

export function InvoiceSheet({ invoice }) {
  if (!invoice) return null;

  return (
    <div className="ticket-sheet">
      <div className="ticket-sheet-header">
        <div>
          <span className="ticket-brand-tag">TRAVELEASE · OFFICIAL INVOICE</span>
          <h3 className="ticket-package-title">{invoice.packageName}</h3>
          <p className="ticket-package-sub">
            <MapPin size={14} />
            <span>
              {invoice.destination} · Booking {invoice.bookingReference}
            </span>
          </p>
        </div>

        <div className="ticket-ref-block">
          <span className="ticket-ref-label">Invoice Number</span>
          <div className="ticket-ref-code">{invoice.invoiceNumber}</div>
          <div style={{ marginTop: 6 }}>
            <PaymentStatusBadge status={invoice.paymentStatus || 'Paid'} />
          </div>
        </div>
      </div>

      <div className="ticket-grid">
        <div className="ticket-cell">
          <span className="ticket-cell-label">Billed To</span>
          <span className="ticket-cell-value">
            <User size={14} /> {invoice.customerName}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Customer Email</span>
          <span className="ticket-cell-value">
            <Mail size={14} /> {invoice.customerEmail}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Phone Number</span>
          <span className="ticket-cell-value">
            <Phone size={14} /> {invoice.customerPhone}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Booking Reference</span>
          <span className="ticket-cell-value">
            <Hash size={14} /> {invoice.bookingReference}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Travel Date</span>
          <span className="ticket-cell-value">
            <Calendar size={14} /> {formatDate(invoice.travelDate)}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Travellers</span>
          <span className="ticket-cell-value">
            <Users size={14} /> {invoice.travellers}{' '}
            {invoice.travellers === 1 ? 'Traveller' : 'Travellers'}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Payment Date</span>
          <span className="ticket-cell-value">
            <Calendar size={14} /> {formatDate(invoice.paymentDate || invoice.issuedAt)}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Payment Method</span>
          <span className="ticket-cell-value">
            <CreditCard size={14} /> {invoice.paymentMethod}
          </span>
        </div>
      </div>

      <div className="ticket-notes-box">
        <span className="ticket-cell-label">Verified Transaction Reference</span>
        <p className="ticket-notes-text">
          <FileText size={13} style={{ verticalAlign: 'middle', marginRight: 6, color: '#E50914' }} />
          Transaction ID: <strong>{invoice.transactionId}</strong> · Issued on {formatDate(invoice.issuedAt)}
        </p>
      </div>

      <div className="ticket-perforation" aria-hidden="true" />

      <div className="ticket-total-row">
        <div>
          <span className="ticket-total-label">Total Amount Paid</span>
          <div className="ticket-total-note">
            Payment verified for {invoice.destination} ({invoice.travellers}{' '}
            {invoice.travellers === 1 ? 'traveller' : 'travellers'}).
          </div>
        </div>
        <div className="ticket-total-amount">
          ${Number(invoice.amount || 0).toLocaleString('en-US')}
        </div>
      </div>
    </div>
  );
}

export default function InvoiceSheetModal({ invoice, onClose }) {
  useEffect(() => {
    if (!invoice) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [invoice, onClose]);

  if (!invoice) return null;

  return (
    <div
      className="admin-modal-backdrop ticket-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
      onClick={onClose}
    >
      <div className="admin-modal ticket-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head no-print">
          <div>
            <h2 id="invoice-modal-title" style={{ fontSize: '1.2rem', fontWeight: 800 }}>
              Invoice <span className="text-crimson">{invoice.invoiceNumber}</span>
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Booking {invoice.bookingReference} · Transaction {invoice.transactionId}
            </p>
          </div>
          <button
            type="button"
            className="admin-close-btn"
            onClick={onClose}
            aria-label="Close invoice modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-modal-body ticket-modal-body">
          <InvoiceSheet invoice={invoice} />
        </div>

        <div
          className="admin-modal-foot no-print"
          style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}
        >
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => downloadInvoicePdf(invoice)}
            >
              <Download size={15} /> Download Invoice PDF
            </button>
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={() => window.print()}
            >
              <Printer size={15} /> Print Invoice
            </button>
          </div>

          <button type="button" className="admin-btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
