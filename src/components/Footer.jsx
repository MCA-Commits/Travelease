import { Link } from 'react-router-dom'
import { TraveleaseLogo } from './Navbar'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="site-footer no-print">
      <div className="footer-web-accent" aria-hidden="true">
        <svg viewBox="0 0 200 200" width="180" height="180">
          <path
            d="M200 200 L20 140 M200 200 L55 75 M200 200 L120 25"
            stroke="rgba(229,9,20,0.22)"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M80 160 Q110 115 150 90"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M120 175 Q140 140 170 120"
            stroke="rgba(229,9,20,0.25)"
            strokeWidth="1"
            fill="none"
          />
        </svg>
      </div>

      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" aria-label="Travelease Home">
            <TraveleaseLogo />
          </Link>
          <p className="footer-desc">
            Crafting bold, unforgettable journeys across India’s misty peaks, golden shores, and
            royal heritage cities — woven together with precision and style.
          </p>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Explore</h4>
          <ul className="footer-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/destinations">Destinations</Link></li>
            <li><Link to="/book">Tour Booking</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/signup">Sign Up</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Top Places</h4>
          <ul className="footer-links">
            <li><Link to="/destinations?search=Ooty">Ooty, Tamil Nadu</Link></li>
            <li><Link to="/destinations?search=Kodaikanal">Kodaikanal, Tamil Nadu</Link></li>
            <li><Link to="/destinations?search=Goa">Goa Coastline</Link></li>
            <li><Link to="/destinations?search=Kerala">Kerala Backwaters</Link></li>
            <li><Link to="/destinations?search=Manali">Manali Himalayas</Link></li>
            <li><Link to="/destinations?search=Jaipur">Jaipur Heritage</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Connect</h4>
          <ul className="footer-contact">
            <li>hello@travelease.example</li>
            <li>+91 98765 43210</li>
            <li>Chennai & Bengaluru, India</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© {new Date().getFullYear()} Travelease. All rights reserved.</p>
          <p className="footer-tag">Module 1 · User & Destination Management</p>
        </div>
      </div>
    </footer>
  )
}

