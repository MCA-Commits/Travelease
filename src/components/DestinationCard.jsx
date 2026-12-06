import './DestinationCard.css'

export default function DestinationCard({ destination, onViewMore, delay = 0 }) {
  return (
    <article
      className="dest-card reveal"
      style={{ '--reveal-delay': `${delay}ms` }}
    >
      <div className="dest-card-media">
        <img
          src={destination.image}
          alt={`${destination.name}, ${destination.location}`}
          className="dest-card-img"
          loading="lazy"
        />
        <div className="dest-card-scrim" />
        <span className="dest-card-badge">{destination.category}</span>
        <div className="dest-card-web" aria-hidden="true">
          <svg viewBox="0 0 80 80" width="76" height="76">
            <path
              d="M80 0 L20 20 M80 0 L42 44 M80 0 L64 68"
              stroke="rgba(229,9,20,0.45)"
              strokeWidth="1"
              fill="none"
            />
            <path
              d="M44 12 Q52 28 68 36"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="0.9"
              fill="none"
            />
          </svg>
        </div>
      </div>

      <div className="dest-card-body">
        <div className="dest-card-top">
          <h3 className="dest-card-title">{destination.name}</h3>
          <p className="dest-card-location">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10z" />
              <circle cx="12" cy="11" r="2.2" />
            </svg>
            <span>{destination.location}</span>
          </p>
        </div>

        <p className="dest-card-desc">{destination.shortDescription}</p>

        <div className="dest-card-meta">
          <span className="dest-meta-label">Best Time to Visit</span>
          <span className="dest-meta-value">{destination.bestTime}</span>
        </div>

        <button
          type="button"
          className="btn-crimson dest-card-btn"
          onClick={() => onViewMore(destination)}
        >
          <span>View More</span>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </article>
  )
}

