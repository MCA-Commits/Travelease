import { Link } from 'react-router-dom'
import { useScrollReveal } from '../hooks/useScrollReveal'
import './AboutPage.css'

const WHY_TRAVELEASE = [
  {
    num: '01',
    title: 'Handpicked Escapes',
    text: 'Every destination in our catalog is selected for scenic beauty, cultural depth, and memorable traveler experiences.',
  },
  {
    num: '02',
    title: 'Seasonal Precision',
    text: 'Clear best-time-to-visit and climate guidance helps explorers experience each destination at its finest.',
  },
  {
    num: '03',
    title: 'Effortless Discovery',
    text: 'Intuitive search and category filtering connect you with mountain retreats, beaches, heritage forts, and adventures.',
  },
]

const OUR_SERVICES = [
  {
    num: 'S1',
    title: 'Destination Curation',
    text: 'In-depth destination showcases featuring visual previews, highlights, climate profiles, and ideal trip durations.',
  },
  {
    num: 'S2',
    title: 'Category & Search Discovery',
    text: 'Smart exploration across Mountains, Beaches, Historical Places, and Adventure destinations tailored to your travel mood.',
  },
  {
    num: 'S3',
    title: 'Traveler Account Portal',
    text: 'Streamlined registration and sign-in experience designed to personalize how travelers explore Travelease.',
  },
]

export default function AboutPage() {
  useScrollReveal('about')

  return (
    <div className="about-page section-pad">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">About Travelease</span>
          <h1 className="section-title">
            Weaving Unforgettable <span className="text-crimson">Journeys</span>
          </h1>
          <p className="section-subtitle">
            Built with precision, elegance, and a passion for discovery—Travelease connects modern
            travelers with iconic landscapes and timeless heritage.
          </p>
        </div>

        {/* Company Introduction */}
        <section className="about-intro-card reveal">
          <div className="about-intro-grid">
            <div>
              <span className="section-eyebrow">Company Introduction</span>
              <h2 className="about-intro-title">
                A Modern Gateway to India’s Most Captivating Destinations
              </h2>
              <p className="about-intro-text">
                Travelease is a next-generation digital tourism platform crafted to make travel
                discovery bold, intuitive, and inspiring. Whether you dream of mist-shrouded tea
                hills in Ooty, tranquil pine valleys in Kodaikanal, sun-drenched coves in Goa,
                serene backwaters in Kerala, thrilling Himalayan passes in Manali, or royal forts
                in Jaipur, we bring every destination vividly to life.
              </p>
              <p className="about-intro-text">
                Inspired by the intricate precision of a silk web, our platform connects travelers,
                regional highlights, and seasonal insights into one sleek, responsive experience.
              </p>
            </div>

            <div className="about-stat-stack">
              <div className="about-stat-card">
                <strong>6</strong>
                <span>Iconic Destinations</span>
              </div>
              <div className="about-stat-card">
                <strong>4</strong>
                <span>Travel Categories</span>
              </div>
              <div className="about-stat-card">
                <strong>24/7</strong>
                <span>Digital Discovery</span>
              </div>
              <div className="about-stat-card">
                <strong>100%</strong>
                <span>Curated Quality</span>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="mission-vision-grid">
          <article className="mv-card reveal">
            <span className="mv-badge">Our Mission</span>
            <h2 className="mv-title">Inspire Effortless Exploration</h2>
            <p className="mv-text">
              To empower every traveler with clear, inspiring, and richly visual destination
              intelligence—turning curiosity into confident travel planning without clutter or
              complexity.
            </p>
          </article>

          <article className="mv-card reveal" style={{ '--reveal-delay': '120ms' }}>
            <span className="mv-badge">Our Vision</span>
            <h2 className="mv-title">Redefine Digital Tourism</h2>
            <p className="mv-text">
              To become the most trusted and visually distinctive travel discovery companion,
              connecting explorers seamlessly across mountain sanctuaries, coastal escapes, and
              heritage wonders.
            </p>
          </article>
        </section>

        {/* Why Choose Travelease? */}
        <section className="about-section-block">
          <div className="section-header reveal">
            <span className="section-eyebrow">Our Distinction</span>
            <h2 className="section-title">
              Why Choose <span className="text-crimson">Travelease</span>?
            </h2>
          </div>

          <div className="about-why-grid">
            {WHY_TRAVELEASE.map((item, idx) => (
              <div
                key={item.num}
                className="about-feature-card reveal"
                style={{ '--reveal-delay': `${idx * 100}ms` }}
              >
                <span className="about-feature-num">{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Services */}
        <section className="about-section-block">
          <div className="section-header reveal">
            <span className="section-eyebrow">What We Offer</span>
            <h2 className="section-title">
              Our <span className="text-crimson">Services</span>
            </h2>
          </div>

          <div className="services-grid">
            {OUR_SERVICES.map((service, idx) => (
              <div
                key={service.num}
                className="about-feature-card reveal"
                style={{ '--reveal-delay': `${idx * 100}ms` }}
              >
                <span className="about-feature-num">{service.num}</span>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="about-cta-wrap reveal">
          <h2>Start Exploring with Travelease</h2>
          <p>
            Browse our curated destinations or sign up for your traveler profile to begin your
            journey.
          </p>
          <Link to="/destinations" className="btn-crimson">
            Explore Destinations
          </Link>
        </div>
      </div>
    </div>
  )
}

