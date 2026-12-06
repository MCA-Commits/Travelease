import { MapPin, Clock, Eye, CalendarCheck } from 'lucide-react';

export default function PackageCard({ pkg, isSelected, onViewDetails, onBookNow }) {
  return (
    <article className={`pkg-card ${isSelected ? 'selected' : ''}`}>
      <div className="pkg-card-img-wrap">
        <img src={pkg.image} alt={pkg.destination} className="pkg-card-img" loading="lazy" />
        <span className="pkg-duration-pill">
          <Clock size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
          {pkg.duration}
        </span>
      </div>

      <div className="pkg-card-body">
        <span className="pkg-card-location">
          <MapPin size={13} /> {pkg.location}
        </span>
        <h3 className="pkg-card-title">{pkg.destination}</h3>
        <p className="pkg-card-desc">{pkg.description}</p>

        <div className="pkg-card-price">
          <span className="pkg-price-amount">${pkg.pricePerPerson}</span>
          <span className="pkg-price-unit">/ person</span>
        </div>

        <div className="pkg-card-actions">
          <button
            type="button"
            className="booking-btn booking-btn-outline"
            onClick={() => onViewDetails(pkg)}
          >
            <Eye size={15} /> View Details
          </button>
          <button
            type="button"
            className="booking-btn booking-btn-primary"
            onClick={() => onBookNow(pkg)}
          >
            <CalendarCheck size={15} /> Book Now
          </button>
        </div>
      </div>
    </article>
  );
}
