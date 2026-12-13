import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import './Navbar.css'

export function TraveleaseLogo() {
  return (
    <span className="brand-lockup">
      <span className="brand-emblem" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="36" height="36">
          <polygon
            points="20,2 34,10 38,20 34,30 20,38 6,30 2,20 6,10"
            fill="#121216"
            stroke="#E50914"
            strokeWidth="1.8"
          />
          <path
            d="M20 4 L20 36 M4 20 L36 20 M8 8 L32 32 M32 8 L8 32"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="0.9"
          />
          {/* Sleek spider-compass emblem */}
          <path
            d="M16 17 L10 13 M16 20 L9 20 M16 23 L10 27 M24 17 L30 13 M24 20 L31 20 M24 23 L30 27"
            stroke="#E50914"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <ellipse cx="20" cy="22" rx="3.4" ry="4.4" fill="#E50914" />
          <circle cx="20" cy="15.5" r="2.2" fill="#FFFFFF" />
        </svg>
      </span>
      <span className="brand-wordmark">
        TRAVEL<span className="brand-wordmark-red">EASE</span>
      </span>
    </span>
  )
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  const closeMenu = () => setMenuOpen(false)

  const handleLogout = () => {
    logout()
    closeMenu()
    navigate('/')
  }

  return (
    <header className="site-header no-print">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo" onClick={closeMenu} aria-label="Travelease Home">
          <TraveleaseLogo />
        </Link>

        <button
          type="button"
          className={`navbar-toggle ${menuOpen ? 'is-open' : ''}`}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <ul className="nav-links">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                onClick={closeMenu}
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/destinations"
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                onClick={closeMenu}
              >
                Destinations
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/book"
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                onClick={closeMenu}
              >
                Tour Booking
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/about"
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                onClick={closeMenu}
              >
                About Us
              </NavLink>
            </li>
            {currentUser && (
              <>
                <li>
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                    onClick={closeMenu}
                  >
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/my-bookings"
                    className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                    onClick={closeMenu}
                  >
                    My Bookings
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/invoices"
                    className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                    onClick={closeMenu}
                  >
                    Invoices
                  </NavLink>
                </li>
              </>
            )}
            {currentUser?.role === 'admin' && (
              <li>
                <NavLink
                  to="/admin"
                  className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={closeMenu}
                >
                  Admin
                </NavLink>
              </li>
            )}
          </ul>

          <div className="nav-auth">
            {currentUser ? (
              <>
                <Link
                  to="/profile"
                  className="nav-user-pill"
                  title={`Profile · ${currentUser.email}`}
                  onClick={closeMenu}
                >
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt=""
                      className="nav-user-avatar"
                    />
                  ) : (
                    <span className="nav-user-dot" />
                  )}
                  {currentUser.fullName.split(' ')[0]}
                </Link>
                <button type="button" className="btn-outline nav-btn" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `nav-link nav-login-link ${isActive ? 'is-active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  Login
                </NavLink>
                <NavLink
                  to="/signup"
                  className="btn-crimson nav-signup-btn"
                  onClick={closeMenu}
                >
                  Sign Up
                </NavLink>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}
