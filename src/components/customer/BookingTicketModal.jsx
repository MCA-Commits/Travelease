import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Mail,
  MapPin,
  Phone,
  Printer,
  Ticket,
  User,
  Users,
  X,
} from 'lucide-react';
import { PaymentStatusBadge, StatusBadge } from '../admin/AdminUI';
import { downloadTicketPdf } from '../../utils/ticketPdf';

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

export function TicketSheet({ booking }) {
  if (!booking) return null;
  const inclusions = Array.isArray(booking.packageInclusions) ? booking.packageInclusions : [];

  return (
    <div className="ticket-sheet">
      <div className="ticket-sheet-header">
        <div>
          <span className="ticket-brand-tag">TRAVELEASE · E-TICKET</span>
          <h3 className="ticket-package-title">{booking.packageName}</h3>
          <p className="ticket-package-sub">
            <MapPin size={14} />
            <span>
              {booking.destination}
              {booking.packageLocation ? ` · ${booking.packageLocation}` : ''}
              {booking.packageDuration ? ` · ${booking.packageDuration}` : ''}
            </span>
          </p>
        </div>

        <div className="ticket-ref-block">
          <span className="ticket-ref-label">Booking ID</span>
          <div className="ticket-ref-code">{booking.bookingReference}</div>
          <div style={{ marginTop: 6, display: 'flex', gap: 6, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <StatusBadge status={booking.status} />
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
        </div>
      </div>

      <div className="ticket-grid">
        <div className="ticket-cell">
          <span className="ticket-cell-label">Traveller Name</span>
          <span className="ticket-cell-value">
            <User size={14} /> {booking.customerName}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Email Address</span>
          <span className="ticket-cell-value">
            <Mail size={14} /> {booking.customerEmail}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Phone Number</span>
          <span className="ticket-cell-value">
            <Phone size={14} /> {booking.customerPhone}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Travel Date</span>
          <span className="ticket-cell-value">
            <Calendar size={14} /> {formatDate(booking.travelDate)}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Travellers</span>
          <span className="ticket-cell-value">
            <Users size={14} /> {booking.travellers}{' '}
            {booking.travellers === 1 ? 'Traveller' : 'Travellers'}
          </span>
        </div>

        <div className="ticket-cell">
          <span className="ticket-cell-label">Booked On</span>
          <span className="ticket-cell-value">
            <Ticket size={14} /> {formatDate(booking.createdAt)}
          </span>
        </div>
      </div>

      {booking.specialRequests && (
        <div className="ticket-notes-box">
          <span className="ticket-cell-label">Special Requests</span>
          <p className="ticket-notes-text">{booking.specialRequests}</p>
        </div>
      )}

      {inclusions.length > 0 && (
        <div className="ticket-inclusions">
          <span className="ticket-cell-label">Included Highlights</span>
          <ul className="ticket-inclusions-list">
            {inclusions.slice(0, 4).map((item) => (
              <li key={item}>
                <CheckCircle2 size={13} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="ticket-perforation" aria-hidden="true" />

      <div className="ticket-total-row">
        <div>
          <span className="ticket-total-label">Total Booking Amount</span>
          <div className="ticket-total-note">
            Present this e-ticket &amp; a valid photo ID at tour check-in.
          </div>
        </div>
        <div className="ticket-total-amount">
          ${Number(booking.totalPrice || 0).toLocaleString('en-US')}
        </div>
      </div>
    </div>
  );
}

export default function BookingTicketModal({ booking, onClose }) {
  useEffect(() => {
    if (!booking) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [booking, onClose]);

  if (!booking) return null;

  return (
    <div
      className="admin-modal-backdrop ticket-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-ticket-modal-title"
      onClick={onClose}
    >
      <div className="admin-modal ticket-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head no-print">
          <div>
            <h2 id="customer-ticket-modal-title" style={{ fontSize: '1.2rem', fontWeight: 800 }}>
              Booking Details &amp; <span className="text-crimson">E-Ticket</span>
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Reference {booking.bookingReference} · Record {booking.id}
            </p>
          </div>
          <button
            type="button"
            className="admin-close-btn"
            onClick={onClose}
            aria-label="Close booking ticket"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-modal-body ticket-modal-body">
          <TicketSheet booking={booking} />
        </div>

        <div className="admin-modal-foot no-print" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            {booking.status !== 'Cancelled' && booking.paymentStatus !== 'Paid' && (
              <Link
                to={`/payment/${booking.id}`}
                state={{ booking }}
                className="admin-btn-primary"
                onClick={onClose}
              >
                <CreditCard size={15} /> Pay Now
              </Link>
            )}
            {booking.paymentStatus === 'Paid' && (
              <Link to="/invoices" className="admin-btn-ghost" onClick={onClose}>
                <FileText size={15} /> View Invoices
              </Link>
            )}
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => downloadTicketPdf(booking)}
            >
              <Download size={15} /> Download PDF
            </button>
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={() => window.print()}
            >
              <Printer size={15} /> Print Ticket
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
