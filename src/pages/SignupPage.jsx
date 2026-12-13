import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import './AuthPages.css'

function EyeIcon({ visible }) {
  return visible ? (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.94" strokeLinecap="round" />
      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.78 21.78 0 0 1-2.16 3.19" strokeLinecap="round" />
      <path d="M1 1l22 22" strokeLinecap="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export default function SignupPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [errors, setErrors] = useState({})
  const [statusMessage, setStatusMessage] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const nextErrors = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const phoneDigits = phone.replace(/\D/g, '')

    if (!fullName.trim()) {
      nextErrors.fullName = 'Full name is required.'
    } else if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.'
    }

    if (!email.trim()) {
      nextErrors.email = 'Email address is required.'
    } else if (!emailRegex.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!phone.trim()) {
      nextErrors.phone = 'Phone number is required.'
    } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      nextErrors.phone = 'Enter a valid phone number (10–15 digits).'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.'
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatusMessage(null)

    if (!validate()) return

    setSubmitting(true)
    const result = await register({
      fullName,
      email,
      phone,
      password,
    })
    setSubmitting(false)

    if (!result.ok) {
      setStatusMessage({ type: 'error', text: result.message })
      return
    }

    setStatusMessage({ type: 'success', text: result.message })
    setTimeout(() => {
      navigate('/destinations')
    }, 800)
  }

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-layout">
          <aside className="auth-aside">
            <div>
              <span className="auth-aside-eyebrow">New Explorer</span>
              <h1 className="auth-aside-title">
                Join <span className="text-crimson">Travelease</span> Today
              </h1>
              <p className="auth-aside-text">
                Register your traveler profile in under a minute and unlock curated destination
                highlights across mountains, beaches, heritage sites, and alpine adventures.
              </p>
              <ul className="auth-perks">
                <li>
                  <span className="auth-perk-dot" />
                  <span>Fast profile validation & instant onboarding</span>
                </li>
                <li>
                  <span className="auth-perk-dot" />
                  <span>Explore Ooty, Kodaikanal, Goa, Kerala, Manali & Jaipur</span>
                </li>
                <li>
                  <span className="auth-perk-dot" />
                  <span>Clean red-and-black luxury travel experience</span>
                </li>
              </ul>
            </div>

            <div className="auth-demo-note">
              <strong>Frontend Demo Notice:</strong> Registration stores demo user accounts in your
              browser’s <code>localStorage</code> for demonstration purposes only — not secure
              backend authentication.
            </div>

            <svg className="auth-aside-web" viewBox="0 0 180 180" width="160" height="160" aria-hidden="true">
              <path d="M180 180 L25 120 M180 180 L60 65 M180 180 L115 20" stroke="rgba(229,9,20,0.32)" strokeWidth="1" fill="none" />
              <path d="M75 140 Q105 95 140 72" stroke="rgba(255,255,255,0.16)" strokeWidth="1" fill="none" />
            </svg>
          </aside>

          <div className="auth-card">
            <div className="auth-card-header">
              <h2 className="auth-card-title">Sign Up</h2>
              <p className="auth-card-subtitle">Create your Travelease explorer account.</p>
            </div>

            {statusMessage && (
              <div
                className={`auth-alert auth-alert--${statusMessage.type}`}
                role="alert"
              >
                {statusMessage.text}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="signup-fullname" className="form-label">
                  Full Name
                </label>
                <input
                  id="signup-fullname"
                  type="text"
                  className={`form-input ${errors.fullName ? 'has-error' : ''}`}
                  placeholder="Aarav Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                />
                {errors.fullName && <span className="field-error">{errors.fullName}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="signup-email" className="form-label">
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  className={`form-input ${errors.email ? 'has-error' : ''}`}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="signup-phone" className="form-label">
                  Phone Number
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  className={`form-input ${errors.phone ? 'has-error' : ''}`}
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="signup-password" className="form-label">
                  Password
                </label>
                <div className="input-wrap">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input form-input--password ${errors.password ? 'has-error' : ''}`}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>
                {errors.password && <span className="field-error">{errors.password}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="signup-confirm-password" className="form-label">
                  Confirm Password
                </label>
                <div className="input-wrap">
                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className={`form-input form-input--password ${
                      errors.confirmPassword ? 'has-error' : ''
                    }`}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="field-error">{errors.confirmPassword}</span>
                )}
              </div>

              <button type="submit" className="btn-crimson auth-submit-btn" disabled={submitting}>
                {submitting ? 'Creating Account...' : 'Create Travelease Account'}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account? <Link to="/login">Login here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
