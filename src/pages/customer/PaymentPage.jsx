import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Lock,
  MapPin,
  ShieldCheck,
  Smartphone,
  Users,
  Wallet,
  XCircle,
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

const PAYMENT_METHODS = [
  {
    id: 'Card (Sandbox)',
    title: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay (Sandbox Token)',
    icon: CreditCard,
    presets: ['Sandbox Visa •••• 4242', 'Sandbox Mastercard •••• 5555'],
  },
  {
    id: 'UPI (Sandbox)',
    title: 'UPI Instant Transfer',
    subtitle: 'Instant UPI collect / QR (Sandbox)',
    icon: Smartphone,
    presets: ['Sandbox UPI · Instant', 'Sandbox QR Pay'],
  },
  {
    id: 'Net Banking (Sandbox)',
    title: 'Net Banking',
    subtitle: 'Major Indian & Global Banks (Sandbox)',
    icon: Building2,
    presets: ['Sandbox HDFC Demo Bank', 'Sandbox SBI Demo Bank'],
  },
  {
    id: 'Wallet (Sandbox)',
    title: 'Digital Wallet',
    subtitle: 'TravelEase & Partner Wallets (Sandbox)',
    icon: Wallet,
    presets: ['Sandbox TravelEase Wallet', 'Sandbox Pay Wallet'],
  },
];

const SANDBOX_OUTCOMES = [
  {
    value: 'success',
    label: 'Simulate Payment Success',
    hint: 'Verifies gateway response, confirms booking & generates invoice',
  },
  {
    value: 'pending',
    label: 'Simulate Pending Status',
    hint: 'Marks payment as Pending awaiting confirmation',
  },
  {
    value: 'failed',
    label: 'Simulate Payment Failure',
    hint: 'Simulates a declined authorization so you can test retry',
  },
];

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

export default function PaymentPage() {
  const { bookingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [payableBookings, setPayableBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS[0].id);
  const [channelLabel, setChannelLabel] = useState(PAYMENT_METHODS[0].presets[0]);
  const [sandboxOutcome, setSandboxOutcome] = useState('success');
  const [processing, setProcessing] = useState(false);
  const [gatewayResult, setGatewayResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const fetchTarget = bookingId
      ? customerService.getBookingDetails(bookingId).then((res) => {
          if (cancelled) return;
          setBooking(res.booking);
          setError(null);
        })
      : customerService.getBookings().then((res) => {
          if (cancelled) return;
          const all = res.bookings || [];
          const payable = all.filter((b) => b.status !== 'Cancelled' && b.paymentStatus !== 'Paid');
          setPayableBookings(payable);
          setBooking(payable[0] || null);
          setError(null);
        });

    fetchTarget
      .catch((err) => {
        if (!cancelled) {
          setError({ type: 'error', text: err.message || 'Unable to load booking for payment.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  const handleMethodSelect = (methodObj) => {
    setSelectedMethod(methodObj.id);
    setChannelLabel(methodObj.presets[0]);
  };

  const handleProceedToPay = async (e) => {
    e.preventDefault();
    if (!booking || processing) return;

    setProcessing(true);
    setError(null);
    setGatewayResult(null);

    try {
      const initRes = await paymentService.initiatePayment({
        bookingId: booking.id,
        paymentMethod: selectedMethod,
        paymentChannelLabel: channelLabel,
        expectedAmount: booking.totalPrice,
      });

      const session = initRes.gatewaySession;
      const verifyRes = await paymentService.verifyPayment({
        gatewayOrderId: session.gatewayOrderId,
        verificationSignature: session.verificationSignature,
        outcome: sandboxOutcome,
        paymentMethod: selectedMethod,
        paymentChannelLabel: channelLabel,
      });

      if (verifyRes.booking) {
        setBooking(verifyRes.booking);
      }

      if (verifyRes.verified && verifyRes.status === 'Success') {
        navigate(`/payment-confirmation/${verifyRes.payment.id}`, {
          state: {
            payment: verifyRes.payment,
            booking: verifyRes.booking,
            invoice: verifyRes.invoice,
          },
        });
        return;
      }

      setGatewayResult({
        status: verifyRes.status,
        message: verifyRes.message,
        payment: verifyRes.payment,
      });
    } catch (err) {
      setError({ type: 'error', text: err.message || 'Payment could not be processed.' });
    } finally {
      setProcessing(false);
    }
  };

  const activeMethodObj =
    PAYMENT_METHODS.find((m) => m.id === selectedMethod) || PAYMENT_METHODS[0];

  return (
    <div className="customer-page-content">
      <div className="admin-page-head">
        <div>
          <span className="admin-page-eyebrow">Secure Checkout · Sandbox Gateway</span>
          <h1 className="admin-page-title">
            Complete Your <span className="text-crimson">Payment</span>
          </h1>
          <p className="admin-page-subtitle">
            Review your reservation summary and pay securely via TravelEase Sandbox Checkout.
          </p>
        </div>

        <div className="admin-head-actions">
          <Link to="/my-bookings" className="admin-btn-ghost">
            <ArrowLeft size={15} /> Back to My Bookings
          </Link>
        </div>
      </div>

      <AdminFeedback feedback={error} onDismiss={() => setError(null)} />

      {loading ? (
        <AdminLoadingState label="Verifying booking details for checkout..." />
      ) : !booking ? (
        <AdminEmptyState
          icon={CreditCard}
          title="No pending bookings to pay"
          description="All your active bookings are already paid, or you have no reservations awaiting payment."
          action={
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link to="/invoices" className="admin-btn-ghost">
                <FileText size={15} /> View My Invoices
              </Link>
              <Link to="/book" className="admin-btn-primary">
                Book a New Tour
              </Link>
            </div>
          }
        />
      ) : (
        <>
          {!bookingId && payableBookings.length > 1 && (
            <div className="admin-panel" style={{ marginBottom: '1.25rem', padding: '1.1rem 1.25rem' }}>
              <label htmlFor="select-payable-booking" className="admin-label" style={{ display: 'block', marginBottom: 8 }}>
                Select Booking Awaiting Payment
              </label>
              <select
                id="select-payable-booking"
                className="admin-select"
                value={booking.id}
                onChange={(e) => {
                  const chosen = payableBookings.find((b) => b.id === e.target.value);
                  if (chosen) {
                    setBooking(chosen);
                    setGatewayResult(null);
                  }
                }}
              >
                {payableBookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bookingReference} — {b.packageName} ({b.destination}) · $
                    {Number(b.totalPrice).toLocaleString('en-US')} [{b.paymentStatus}]
                  </option>
                ))}
              </select>
            </div>
          )}

          {booking.paymentStatus === 'Paid' ? (
            <div className="admin-panel" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
              <CheckCircle2 size={46} color="#4ade80" style={{ margin: '0 auto 12px' }} />
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: 8 }}>
                Booking {booking.bookingReference} is Already Paid
              </h2>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 520, margin: '0 auto 1.4rem' }}>
                Duplicate payments are disabled for paid reservations. You can inspect or download your
                official invoice below.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/invoices" className="admin-btn-primary">
                  <FileText size={15} /> View My Invoices
                </Link>
                <Link to="/my-bookings" className="admin-btn-ghost">
                  Back to My Bookings
                </Link>
              </div>
            </div>
          ) : booking.status === 'Cancelled' ? (
            <div className="admin-panel" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
              <XCircle size={46} color="#f87171" style={{ margin: '0 auto 12px' }} />
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: 8 }}>
                Booking {booking.bookingReference} is Cancelled
              </h2>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 500, margin: '0 auto 1.4rem' }}>
                Payments cannot be processed for cancelled reservations. Please create a new tour booking
                if you wish to travel.
              </p>
              <Link to="/book" className="admin-btn-primary">
                Explore Tour Packages
              </Link>
            </div>
          ) : (
            <div className="customer-payment-grid">
              <form className="admin-panel" onSubmit={handleProceedToPay}>
                <div className="payment-sandbox-banner">
                  <ShieldCheck size={18} color="#E50914" style={{ flexShrink: 0 }} />
                  <div>
                    <div className="admin-table-primary" style={{ fontSize: '0.9rem' }}>
                      Test / Sandbox Payment Gateway
                    </div>
                    <div className="admin-table-sub">
                      Simulated secure checkout for TravelEase. No real card numbers, CVV, or payment
                      credentials are collected or stored.
                    </div>
                  </div>
                </div>

                {gatewayResult && (
                  <div
                    className={`payment-status-callout ${
                      gatewayResult.status === 'Failed' ? 'is-failed' : 'is-pending'
                    }`}
                    role="status"
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      {gatewayResult.status === 'Failed' ? (
                        <XCircle size={20} color="#fca5a5" style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <Clock size={20} color="#fcd34d" style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <div>
                        <div className="admin-table-primary">
                          Payment {gatewayResult.status} · {gatewayResult.payment?.transactionId}
                        </div>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                          {gatewayResult.message}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6 }}>
                          Choose a payment method or switch the sandbox simulation below to retry and
                          complete confirmation.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.85rem' }}>
                  1. Select Payment Method
                </h2>

                <div className="payment-method-grid" role="radiogroup" aria-label="Payment methods">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    const isSelected = selectedMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`payment-method-card ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => handleMethodSelect(method)}
                      >
                        <div className="payment-method-head">
                          <span className="admin-kpi-icon" style={{ width: 34, height: 34 }}>
                            <Icon size={17} />
                          </span>
                          <span className="payment-method-radio" aria-hidden="true" />
                        </div>
                        <div className="admin-table-primary" style={{ fontSize: '0.94rem' }}>
                          {method.title}
                        </div>
                        <div className="admin-table-sub">{method.subtitle}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="payment-channel-box">
                  <label htmlFor="sandbox-channel-preset" className="admin-label" style={{ display: 'block', marginBottom: 6 }}>
                    2. Sandbox Token / Channel Label (Non-Sensitive)
                  </label>
                  <select
                    id="sandbox-channel-preset"
                    className="admin-select"
                    value={channelLabel}
                    onChange={(e) => setChannelLabel(e.target.value)}
                  >
                    {activeMethodObj.presets.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                  </select>
                  <p className="admin-field-hint" style={{ marginTop: 6 }}>
                    <Lock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    Sensitive card numbers, CVV, and bank passwords are never entered or stored in
                    TravelEase.
                  </p>
                </div>

                <div className="payment-channel-box">
                  <div className="admin-label" style={{ marginBottom: 8 }}>
                    3. Sandbox Gateway Response Simulator
                  </div>
                  <div className="payment-outcome-list">
                    {SANDBOX_OUTCOMES.map((opt) => (
                      <label
                        key={opt.value}
                        className={`payment-outcome-option ${sandboxOutcome === opt.value ? 'is-active' : ''}`}
                      >
                        <input
                          type="radio"
                          name="sandboxOutcome"
                          value={opt.value}
                          checked={sandboxOutcome === opt.value}
                          onChange={(e) => setSandboxOutcome(e.target.value)}
                        />
                        <div>
                          <div className="admin-table-primary" style={{ fontSize: '0.88rem' }}>
                            {opt.label}
                          </div>
                          <div className="admin-table-sub">{opt.hint}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="admin-btn-primary"
                  style={{ width: '100%', padding: '0.95rem 1.4rem', fontSize: '0.98rem', marginTop: '0.5rem' }}
                  disabled={processing}
                >
                  <Lock size={16} />
                  {processing
                    ? 'Verifying with Sandbox Gateway...'
                    : `Pay $${Number(booking.totalPrice).toLocaleString('en-US')} (Sandbox)`}
                </button>
              </form>

              <aside className="admin-panel customer-payment-summary">
                <span className="admin-page-eyebrow">Booking Summary</span>
                <h2 style={{ fontSize: '1.22rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                  {booking.packageName}
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={14} color="#E50914" /> {booking.destination}
                  {booking.packageDuration ? ` · ${booking.packageDuration}` : ''}
                </p>

                <div className="payment-summary-rows">
                  <div className="booking-summary-row">
                    <span style={{ color: 'var(--text-secondary)' }}>Booking ID</span>
                    <strong style={{ color: 'var(--primary-red)' }}>{booking.bookingReference}</strong>
                  </div>
                  <div className="booking-summary-row">
                    <span style={{ color: 'var(--text-secondary)' }}>Traveller</span>
                    <strong>{booking.customerName}</strong>
                  </div>
                  <div className="booking-summary-row">
                    <span style={{ color: 'var(--text-secondary)' }}>Travel Date</span>
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Calendar size={14} color="#E50914" /> {formatDate(booking.travelDate)}
                    </strong>
                  </div>
                  <div className="booking-summary-row">
                    <span style={{ color: 'var(--text-secondary)' }}>Number of Travellers</span>
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Users size={14} color="#E50914" /> {booking.travellers}
                    </strong>
                  </div>
                  <div className="booking-summary-row">
                    <span style={{ color: 'var(--text-secondary)' }}>Booking Status</span>
                    <StatusBadge status={booking.status} />
                  </div>
                  <div className="booking-summary-row">
                    <span style={{ color: 'var(--text-secondary)' }}>Payment Status</span>
                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </div>
                </div>

                <div className="booking-summary-total">
                  <strong>Total Amount</strong>
                  <strong>${Number(booking.totalPrice).toLocaleString('en-US')}</strong>
                </div>

                <div
                  style={{
                    marginTop: '1rem',
                    padding: '0.75rem 0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    gap: 8,
                  }}
                >
                  <AlertTriangle size={15} color="#fbbf24" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    Amount is validated server-side from your booking record before confirmation and
                    automatic invoice generation.
                  </span>
                </div>
              </aside>
            </div>
          )}
        </>
      )}
    </div>
  );
}
