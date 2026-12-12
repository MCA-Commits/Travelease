import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Sparkles, X, CheckCircle2, XCircle, Users } from 'lucide-react';
import { TOUR_PACKAGES, bookingService } from '../services/bookingService';
import PackageCard from '../components/PackageCard';
import BookingForm from '../components/BookingForm';
import PriceSummary from '../components/PriceSummary';
import './BookingPages.css';

export default function BookingPage() {
  const navigate = useNavigate();
  const { id: routePackageId } = useParams();
  const bookingSectionRef = useRef(null);

  const [packages, setPackages] = useState(TOUR_PACKAGES);
  const [selectedPackage, setSelectedPackage] = useState(TOUR_PACKAGES[0]);
  const [detailModalPkg, setDetailModalPkg] = useState(null);
  const [travellers, setTravellers] = useState(2);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    let cancelled = false;
    bookingService.getPackages().then((loaded) => {
      if (cancelled || !loaded.length) return;
      setPackages(loaded);
      const matched = routePackageId
        ? loaded.find((p) => p._id === routePackageId || p.id === routePackageId)
        : null;
      setSelectedPackage(matched || loaded[0]);
    });
    return () => {
      cancelled = true;
    };
  }, [routePackageId]);

  const handleBookNow = (pkg) => {
    setSelectedPackage(pkg);
    setBookingError('');
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookingSubmit = async (formData) => {
    setSubmitting(true);
    setBookingError('');
    try {
      const totalPrice = selectedPackage.pricePerPerson * Number(formData.travellers);
      const booking = await bookingService.create({
        ...formData,
        packageId: selectedPackage._id || selectedPackage.id,
        destination: selectedPackage.destination,
        packageName: selectedPackage.packageName,
        totalPrice,
      });
      navigate('/booking-confirmation', { state: { booking } });
    } catch (error) {
      setBookingError(error.message || 'Unable to complete booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="booking-page">
      <section className="booking-hero">
        <div className="booking-container">
          <div className="booking-hero-badge">
            <Sparkles size={15} color="#E50914" /> TravelEase Tour Booking
          </div>
          <h1 className="booking-hero-title">Your Next Adventure Starts Here</h1>
          <p className="booking-hero-subtitle">
            Choose your dream destination and make unforgettable memories.
          </p>
        </div>
      </section>

      <section className="booking-section">
        <div className="booking-container">
          <h2 className="booking-section-title">
            Select Your <span>Tour Package</span>
          </h2>
          <p className="booking-section-subtitle">
            Handpicked Indian getaways with transparent per-person pricing
          </p>

          <div className="booking-grid-3">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg._id || pkg.id}
                pkg={pkg}
                isSelected={(selectedPackage._id || selectedPackage.id) === (pkg._id || pkg.id)}
                onViewDetails={(p) => setDetailModalPkg(p)}
                onBookNow={handleBookNow}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="booking-section" ref={bookingSectionRef}>
        <div className="booking-container">
          <h2 className="booking-section-title">
            Complete Your <span>Reservation</span>
          </h2>
          <p className="booking-section-subtitle">
            Currently selected: <strong style={{ color: '#fff' }}>{selectedPackage.packageName}</strong>
          </p>

          <div className="booking-layout">
            <BookingForm
              selectedPackage={selectedPackage}
              travellers={travellers}
              onTravellersChange={setTravellers}
              onSubmit={handleBookingSubmit}
              submitting={submitting}
              serverError={bookingError}
            />
            <PriceSummary selectedPackage={selectedPackage} travellers={travellers} />
          </div>
        </div>
      </section>

      {detailModalPkg && (
        <div className="booking-modal-backdrop" onClick={() => setDetailModalPkg(null)}>
          <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
            <img
              src={detailModalPkg.image}
              alt={detailModalPkg.destination}
              style={{ width: '100%', height: 220, objectFit: 'cover' }}
            />
            <div style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800 }}>{detailModalPkg.packageName}</h3>
                <button
                  type="button"
                  onClick={() => setDetailModalPkg(null)}
                  style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
                >
                  <X size={22} />
                </button>
              </div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                {detailModalPkg.description}
              </p>
              {typeof detailModalPkg.availableSeats === 'number' && (
                <p style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: '#4ade80', marginBottom: 14 }}>
                  <Users size={15} /> {detailModalPkg.availableSeats} seats currently available
                </p>
              )}
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 10, color: 'var(--primary-red)' }}>
                Package Highlights
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18, padding: 0 }}>
                {(detailModalPkg.highlights || []).map((item) => (
                  <li key={item} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                    <CheckCircle2 size={16} color="#E50914" /> {item}
                  </li>
                ))}
              </ul>
              {detailModalPkg.inclusions?.length > 0 && (
                <div style={{ marginBottom: 14 }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 6, color: '#4ade80' }}>
                    Inclusions
                  </h4>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5, padding: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {detailModalPkg.inclusions.map((inc) => (
                      <li key={inc} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <CheckCircle2 size={14} color="#4ade80" /> {inc}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {detailModalPkg.exclusions?.length > 0 && (
                <div style={{ marginBottom: 18 }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 6, color: '#f87171' }}>
                    Exclusions
                  </h4>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5, padding: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {detailModalPkg.exclusions.map((exc) => (
                      <li key={exc} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <XCircle size={14} color="#f87171" /> {exc}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <button
                type="button"
                className="booking-btn booking-btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  handleBookNow(detailModalPkg);
                  setDetailModalPkg(null);
                }}
              >
                Book {detailModalPkg.destination} (${detailModalPkg.pricePerPerson} / person)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
