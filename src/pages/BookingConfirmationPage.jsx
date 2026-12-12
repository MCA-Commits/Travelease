import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Printer, ArrowLeft } from 'lucide-react';
import './BookingPages.css';

export default function BookingConfirmationPage() {
  const { state } = useLocation();
  const booking = state?.booking;

  if (!booking) {
    return (
      <div className="booking-page">
        <div className="booking-container" style={{ paddingTop: 64, textAlign: 'center' }}>
          <div className="booking-confirm-card">
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: 10 }}>No Booking Found</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
              Please select a tour package and submit your booking first.
            </p>
            <Link to="/book" className="booking-btn booking-btn-primary">
              <ArrowLeft size={16} /> Back to Packages
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="booking-container" style={{ paddingTop: 32 }}>
        <div className="booking-confirm-card">
          <CheckCircle2 size={58} color="#E50914" style={{ margin: '0 auto 14px' }} />
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>
            Booking Confirmed!
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Thank you, <strong>{booking.customerName}</strong>. Your TravelEase adventure is locked in.
          </p>

          <div className="booking-confirm-details">
            <div className="booking-summary-row">
              <span style={{ color: 'var(--text-secondary)' }}>Unique Booking ID</span>
              <strong style={{ color: 'var(--primary-red)' }}>{booking.bookingReference}</strong>
            </div>
            <div className="booking-summary-row">
              <span style={{ color: 'var(--text-secondary)' }}>Customer Name</span>
              <strong>{booking.customerName}</strong>
            </div>
            <div className="booking-summary-row">
              <span style={{ color: 'var(--text-secondary)' }}>Destination</span>
              <strong>{booking.destination}</strong>
            </div>
            <div className="booking-summary-row">
              <span style={{ color: 'var(--text-secondary)' }}>Package Name</span>
              <strong>{booking.packageName}</strong>
            </div>
            <div className="booking-summary-row">
              <span style={{ color: 'var(--text-secondary)' }}>Travel Date</span>
              <strong>{new Date(booking.travelDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</strong>
            </div>
            <div className="booking-summary-row">
              <span style={{ color: 'var(--text-secondary)' }}>Number of Travellers</span>
              <strong>{booking.travellers}</strong>
            </div>
            <div className="booking-summary-row">
              <span style={{ color: 'var(--text-secondary)' }}>Booking Status</span>
              <strong
                style={{
                  color:
                    booking.status === 'Confirmed'
                      ? '#4ade80'
                      : booking.status === 'Cancelled'
                        ? '#f87171'
                        : '#fbbf24',
                }}
              >
                {booking.status}
              </strong>
            </div>
            <div className="booking-summary-total">
              <strong>Total Amount</strong>
              <strong>${Number(booking.totalPrice).toLocaleString('en-US')}</strong>
            </div>
          </div>

          <div className="no-print" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/book" className="booking-btn booking-btn-outline">
              <ArrowLeft size={16} /> Back to Packages
            </Link>
            <button type="button" className="booking-btn booking-btn-primary" onClick={() => window.print()}>
              <Printer size={16} /> Print Booking
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
