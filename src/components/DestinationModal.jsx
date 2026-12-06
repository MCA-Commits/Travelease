import { useEffect } from 'react'
import './DestinationModal.css'

export default function DestinationModal({ destination, onClose }) {
  useEffect(() => {
    if (!destination) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [destination, onClose])

  if (!destination) return null

  return (
    <div
      className="dest-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-dest-title"
      onClick={onClose}
    >
      <div className="dest-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="dest-modal-close"
          onClick={onClose}
          aria-label="Close destination details"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
          </svg>
        </button>

        <div className="dest-modal-hero">
          <img
            src={destination.image}
            alt={`${destination.name}, ${destination.location}`}
            className="dest-modal-img"
          />
          <div className="dest-modal-hero-scrim" />
          <div className="dest-modal-hero-content">
            <div className="dest-modal-tags">
              {destination.tags.map((tag) => (
                <span key={tag} className="dest-modal-tag">
                  {tag}
                </span>
              ))}
            </div>
            <h2 id="modal-dest-title" className="dest-modal-title">
              {destination.name}
            </h2>
            <p className="dest-modal-location">{destination.location}</p>
          </div>
        </div>

        <div className="dest-modal-body">
          <p className="dest-modal-overview">{destination.fullDescription}</p>

          <div className="dest-modal-stats">
            <div className="dest-stat-box">
              <span className="dest-stat-label">Best Time to Visit</span>
              <strong className="dest-stat-value">{destination.bestTime}</strong>
            </div>
            <div className="dest-stat-box">
              <span className="dest-stat-label">Ideal Duration</span>
              <strong className="dest-stat-value">{destination.idealDuration}</strong>
            </div>
            <div className="dest-stat-box">
              <span className="dest-stat-label">Climate</span>
              <strong className="dest-stat-value">{destination.climate}</strong>
            </div>
          </div>

          <div className="dest-modal-highlights">
            <h3 className="dest-highlights-title">Signature Experiences</h3>
            <ul className="dest-highlights-list">
              {destination.highlights.map((item) => (
                <li key={item}>
                  <span className="highlight-dot" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="dest-modal-footer">
            <button type="button" className="btn-crimson" onClick={onClose}>
              Back to Destinations
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

