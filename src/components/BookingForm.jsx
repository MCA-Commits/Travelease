import { useState } from 'react';
import { useAuth } from '../context/useAuth';

export default function BookingForm({
  selectedPackage,
  travellers,
  onTravellersChange,
  onSubmit,
  submitting,
  serverError,
}) {
  const { currentUser } = useAuth();
  const [form, setForm] = useState({
    customerName: currentUser?.fullName || '',
    customerEmail: currentUser?.email || '',
    customerPhone: currentUser?.phone || '',
    travelDate: '',
    specialRequests: '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    if (!form.customerName.trim()) nextErrors.customerName = 'Full name is required.';
    if (!form.customerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail)) {
      nextErrors.customerEmail = 'Please enter a valid email address.';
    }
    if (!form.customerPhone.trim() || form.customerPhone.trim().length < 7) {
      nextErrors.customerPhone = 'Please enter a valid phone number.';
    }
    if (!form.travelDate) {
      nextErrors.travelDate = 'Please select a travel date.';
    }
    if (!travellers || Number(travellers) < 1) {
      nextErrors.travellers = 'At least 1 traveller is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      travellers: Number(travellers),
    });
  };

  return (
    <form className="booking-panel" onSubmit={handleSubmit} noValidate>
      <h2 className="booking-section-title" style={{ fontSize: '1.45rem', marginBottom: 18 }}>
        Traveller <span>Details</span>
      </h2>

      {serverError && (
        <div
          role="alert"
          style={{
            padding: '10px 14px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(229, 9, 20, 0.14)',
            border: '1px solid rgba(229, 9, 20, 0.55)',
            color: '#ffb8bd',
            fontSize: '0.88rem',
            marginBottom: 16,
          }}
        >
          {serverError}
        </div>
      )}

      <div className="booking-form-grid">
        <div className="booking-form-group">
          <label className="booking-label">Full Name *</label>
          <input
            type="text"
            className="booking-input"
            placeholder="John Doe"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
          />
          {errors.customerName && <p className="booking-error-text">{errors.customerName}</p>}
        </div>

        <div className="booking-form-group">
          <label className="booking-label">Email Address *</label>
          <input
            type="email"
            className="booking-input"
            placeholder="john@example.com"
            value={form.customerEmail}
            onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
          />
          {errors.customerEmail && <p className="booking-error-text">{errors.customerEmail}</p>}
        </div>

        <div className="booking-form-group">
          <label className="booking-label">Phone Number *</label>
          <input
            type="tel"
            className="booking-input"
            placeholder="+91 98765 43210"
            value={form.customerPhone}
            onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
          />
          {errors.customerPhone && <p className="booking-error-text">{errors.customerPhone}</p>}
        </div>

        <div className="booking-form-group">
          <label className="booking-label">Selected Destination</label>
          <input
            type="text"
            className="booking-input"
            value={selectedPackage.destination}
            readOnly
          />
        </div>

        <div className="booking-form-group">
          <label className="booking-label">Selected Tour Package</label>
          <input
            type="text"
            className="booking-input"
            value={selectedPackage.packageName}
            readOnly
          />
        </div>

        <div className="booking-form-group">
          <label className="booking-label">Travel Date *</label>
          <input
            type="date"
            className="booking-input"
            min={new Date().toISOString().split('T')[0]}
            value={form.travelDate}
            onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
          />
          {errors.travelDate && <p className="booking-error-text">{errors.travelDate}</p>}
        </div>
      </div>

      <div className="booking-form-group">
        <label className="booking-label">Number of Travellers *</label>
        <input
          type="number"
          min="1"
          max="20"
          className="booking-input"
          value={travellers}
          onChange={(e) => onTravellersChange(Math.max(1, Number(e.target.value) || 1))}
        />
        {errors.travellers && <p className="booking-error-text">{errors.travellers}</p>}
      </div>

      <div className="booking-form-group">
        <label className="booking-label">Special Requests (Optional)</label>
        <textarea
          rows="3"
          className="booking-input"
          placeholder="Dietary preferences, hotel room requests, etc."
          value={form.specialRequests}
          onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
        />
      </div>

      <button
        type="submit"
        className="booking-btn booking-btn-primary"
        style={{ width: '100%', padding: '14px 20px', fontSize: '1rem' }}
        disabled={submitting}
      >
        {submitting ? 'Confirming Booking...' : 'Confirm & Book Now'}
      </button>
    </form>
  );
}
