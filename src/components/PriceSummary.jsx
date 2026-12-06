export default function PriceSummary({ selectedPackage, travellers }) {
  const totalAmount = selectedPackage.pricePerPerson * Number(travellers || 1);

  return (
    <aside className="booking-panel">
      <img
        src={selectedPackage.image}
        alt={selectedPackage.destination}
        style={{
          width: '100%',
          height: 185,
          objectFit: 'cover',
          borderRadius: 12,
          marginBottom: 16,
          border: '1px solid var(--border-red)',
        }}
      />

      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 4 }}>
        {selectedPackage.packageName}
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 18 }}>
        {selectedPackage.destination} &bull; {selectedPackage.duration}
      </p>

      <div className="booking-summary-row">
        <span style={{ color: 'var(--text-secondary)' }}>Package Price (per person)</span>
        <strong>${selectedPackage.pricePerPerson}</strong>
      </div>
      <div className="booking-summary-row">
        <span style={{ color: 'var(--text-secondary)' }}>Number of Travellers</span>
        <strong>{travellers}</strong>
      </div>
      <div className="booking-summary-total">
        <strong>Total Amount</strong>
        <strong>${totalAmount.toLocaleString('en-US')}</strong>
      </div>
    </aside>
  );
}
