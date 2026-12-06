import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DESTINATIONS, HERO_IMAGE } from '../data/destinations'
import { useScrollReveal } from '../hooks/useScrollReveal'
import DestinationCard from '../components/DestinationCard'
import DestinationModal from '../components/DestinationModal'
import './HomePage.css'

const WHY_CHOOSE_ITEMS = [
  {
    id: 'curated',
    title: 'Curated Landscapes',
    description:
      'Every destination is hand-picked for unforgettable views—from misty Nilgiri tea ridges to royal Rajputana citadels.',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 2l2.6 5.5L20 9l-4.2 4.1 1 5.9L12 16.3 7.2 19l1-5.9L4 9l5.4-1.5L12 2z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'seamless',
    title: 'Seamless Discovery',
    description:
      'Filter seamlessly by mountains, beaches, heritage forts, or alpine adventures with seasonal insights at a glance.',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5" fill="currentColor" fillOpacity="0.25" />
      </svg>
    ),
  },
  {
    id: 'personalized',
    title: 'Traveler Profiles',
    description:
      'Create your personal Travelease traveler account in seconds for tailored destination exploration.',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-3.8 3.6-6.5 8-6.5s8 2.7 8 6.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'trusted',
    title: 'Trusted Insights',
    description:
      'Clear seasonal guidance, climate snapshots, and signature highlights ensure you travel at the ideal moment.',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" strokeLinejoin="round" />
        <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
]

export default function HomePage() {
  const [selectedDestination, setSelectedDestination] = useState(null)
  const popularDestinations = DESTINATIONS.filter((item) => item.popular)

  useScrollReveal('home')

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div
          className="hero-bg"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
          role="img"
          aria-label="Dramatic snow-capped mountain peak illuminated at sunset"
        />
        <div className="hero-overlay" />

        {/* Subtle Hero Web Corner Filament */}
        <svg className="hero-web-overlay" viewBox="0 0 600 400" aria-hidden="true">
          <path d="M0 0 L380 120 M0 0 L280 250 M0 0 L140 360" stroke="rgba(229,9,20,0.22)" strokeWidth="1" fill="none" />
          <path d="M220 68 Q175 148 95 210" stroke="rgba(255,255,255,0.12)" strokeWidth="1" fill="none" />
          <path d="M310 95 Q245 195 128 280" stroke="rgba(229,9,20,0.2)" strokeWidth="1" fill="none" />
        </svg>

        <div className="container hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            <span>Curated Journeys · Redefined</span>
          </div>

          <h1 className="hero-title">
            Explore the World with <span className="text-crimson">Travelease</span>
          </h1>

          <p className="hero-subtitle">
            Discover Amazing Destinations. Create Unforgettable Memories.
          </p>

          <div className="hero-actions">
            <Link to="/destinations" className="btn-crimson hero-cta">
              <span>Explore Destinations</span>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link to="/about" className="btn-outline">
              Our Story
            </Link>
          </div>

          <div className="hero-metrics">
            <div className="hero-metric">
              <strong>6+</strong>
              <span>Signature Escapes</span>
            </div>
            <div className="hero-metric-divider" />
            <div className="hero-metric">
              <strong>4</strong>
              <span>Travel Categories</span>
            </div>
            <div className="hero-metric-divider" />
            <div className="hero-metric">
              <strong>365</strong>
              <span>Days of Inspiration</span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations Section */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-eyebrow">Featured Escapes</span>
            <h2 className="section-title">
              Popular <span className="text-crimson">Destinations</span>
            </h2>
            <p className="section-subtitle">
              From mist-wrapped tea hills to sunlit Arabian Sea coves, explore our most sought-after
              travel experiences across India.
            </p>
          </div>

          <div className="popular-grid">
            {popularDestinations.map((dest, index) => (
              <DestinationCard
                key={dest.id}
                destination={dest}
                onViewMore={setSelectedDestination}
                delay={index * 110}
              />
            ))}
          </div>

          <div className="popular-footer reveal">
            <Link to="/destinations" className="btn-outline">
              View All 6 Destinations
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Travelease Section */}
      <section className="section-pad why-section">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-eyebrow">The Travelease Edge</span>
            <h2 className="section-title">
              Why Choose <span className="text-crimson">Travelease</span>?
            </h2>
            <p className="section-subtitle">
              Every journey is woven with meticulous destination intelligence, striking visual clarity,
              and effortless discovery.
            </p>
          </div>

          <div className="why-grid">
            {WHY_CHOOSE_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                className="why-card reveal"
                style={{ '--reveal-delay': `${idx * 100}ms` }}
              >
                <div className="why-icon" aria-hidden="true">
                  {item.icon}
                </div>
                <h3 className="why-card-title">{item.title}</h3>
                <p className="why-card-desc">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="section-pad cta-band-wrap">
        <div className="container">
          <div className="cta-band reveal">
            <div className="cta-band-copy">
              <span className="section-eyebrow">Join the Network</span>
              <h2 className="cta-band-title">Ready to Weave Your Next Adventure?</h2>
              <p className="cta-band-desc">
                Create your traveler account or explore our full destination collection tailored for
                mountains, beaches, heritage, and adventure.
              </p>
            </div>
            <div className="cta-band-actions">
              <Link to="/signup" className="btn-crimson">
                Create Free Account
              </Link>
              <Link to="/destinations" className="btn-outline">
                Browse Places
              </Link>
            </div>
          </div>
        </div>
      </section>

      <DestinationModal
        destination={selectedDestination}
        onClose={() => setSelectedDestination(null)}
      />
    </div>
  )
}

