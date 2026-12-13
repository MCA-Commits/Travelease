import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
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

export default function LoginPage() {
  const { login, rememberedEmail, resetPasswordDemo } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTarget = location.state?.from

  const [email, setEmail] = useState(rememberedEmail || '')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(Boolean(rememberedEmail))
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [errors, setErrors] = useState({})
  const [statusMessage, setStatusMessage] = useState(
    location.state?.notice ? { type: 'error', text: location.state.notice } : null
  )

  const [showForgot, setShowForgot] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetNewPassword, setResetNewPassword] = useState('')
  const [resetFeedback, setResetFeedback] = useState(null)

  const validate = () => {
    const nextErrors = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!email.trim()) {
      nextErrors.email = 'Email address is required.'
    } else if (!emailRegex.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatusMessage(null)

    if (!validate()) return

    setSubmitting(true)
    const result = await login({ email, password, rememberMe })
    setSubmitting(false)

    if (!result.ok) {
      setStatusMessage({ type: 'error', text: result.message })
      return
    }

    setStatusMessage({ type: 'success', text: result.message })
    const destination =
      result.user?.role === 'admin'
        ? redirectTarget || '/admin'
        : redirectTarget && !redirectTarget.startsWith('/admin')
          ? redirectTarget
          : '/destinations'

    setTimeout(() => {
      navigate(destination)
    }, 600)
  }

  const handleForgotSubmit = async (event) => {
    event.preventDefault()
    setResetFeedback(null)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(resetEmail.trim())) {
      setResetFeedback({ type: 'error', text: 'Enter a valid registered email address.' })
      return
    }
    if (resetNewPassword.length < 6) {
      setResetFeedback({ type: 'error', text: 'New password must be at least 6 characters.' })
      return
    }

    const res = await resetPasswordDemo(resetEmail, resetNewPassword)
    setResetFeedback({ type: res.ok ? 'success' : 'error', text: res.message })
    if (res.ok) {
      setEmail(resetEmail.trim())
      setResetNewPassword('')
    }
  }

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-layout">
          <aside className="auth-aside">
            <div>
              <span className="auth-aside-eyebrow">Traveler Access</span>
              <h1 className="auth-aside-title">
                Welcome Back to <span className="text-crimson">Travelease</span>
              </h1>
              <p className="auth-aside-text">
                Sign in to access your traveler profile and continue exploring India’s most
                breathtaking mountain, coastal, and heritage destinations.
              </p>
              <ul className="auth-perks">
                <li>
                  <span className="auth-perk-dot" />
                  <span>Remember Me convenience across visits</span>
                </li>
                <li>
                  <span className="auth-perk-dot" />
                  <span>Instant access to curated destination guides</span>
                </li>
                <li>
                  <span className="auth-perk-dot" />
                  <span>Interactive password recovery demo</span>
                </li>
              </ul>
            </div>

            <div className="auth-demo-note">
              <strong>Portal Access:</strong> Customers can sign in or register normally.{' '}
              Administrators can access <code>/admin</code> using{' '}
              <code>admin@travelease.com</code> / <code>Admin@123</code>.
            </div>

            <svg className="auth-aside-web" viewBox="0 0 180 180" width="160" height="160" aria-hidden="true">
              <path d="M180 180 L25 120 M180 180 L60 65 M180 180 L115 20" stroke="rgba(229,9,20,0.32)" strokeWidth="1" fill="none" />
              <path d="M75 140 Q105 95 140 72" stroke="rgba(255,255,255,0.16)" strokeWidth="1" fill="none" />
            </svg>
          </aside>

          <div className="auth-card">
            <div className="auth-card-header">
              <h2 className="auth-card-title">Login</h2>
              <p className="auth-card-subtitle">Enter your credentials to continue your journey.</p>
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
                <label htmlFor="login-email" className="form-label">
                  Email
                </label>
                <input
                  id="login-email"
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
                <label htmlFor="login-password" className="form-label">
                  Password
                </label>
                <div className="input-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input form-input--password ${errors.password ? 'has-error' : ''}`}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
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

              <div className="auth-row">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember Me</span>
                </label>

                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => {
                    setShowForgot((prev) => !prev)
                    setResetEmail(email)
                    setResetFeedback(null)
                  }}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" className="btn-crimson auth-submit-btn" disabled={submitting}>
                {submitting ? 'Signing In...' : 'Sign In to Travelease'}
              </button>
            </form>

            {showForgot && (
              <div className="forgot-panel">
                <div className="forgot-panel-head">
                  <h3>Reset Demo Password</h3>
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => setShowForgot(false)}
                  >
                    Close
                  </button>
                </div>

                {resetFeedback && (
                  <div className={`auth-alert auth-alert--${resetFeedback.type}`} role="status">
                    {resetFeedback.text}
                  </div>
                )}

                <form className="auth-form" onSubmit={handleForgotSubmit} noValidate>
                  <div className="form-field">
                    <label htmlFor="reset-email" className="form-label">
                      Registered Email
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      className="form-input"
                      placeholder="you@example.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="reset-new-password" className="form-label">
                      New Password
                    </label>
                    <input
                      id="reset-new-password"
                      type="password"
                      className="form-input"
                      placeholder="Minimum 6 characters"
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn-outline">
                    Update Demo Password
                  </button>
                </form>
              </div>
            )}

            <p className="auth-switch">
              New to Travelease? <Link to="/signup">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
