import { useEffect, useState } from 'react'
import { AuthContext } from './authContextInstance'
import {
  apiRequest,
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from '../services/apiClient'

const SESSION_STORAGE_KEY = 'travelease_demo_session'
const REMEMBER_EMAIL_KEY = 'travelease_remembered_email'

function readStoredSession() {
  try {
    const rawSession = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (rawSession) return JSON.parse(rawSession)
    const rawLocal = localStorage.getItem(SESSION_STORAGE_KEY)
    return rawLocal ? JSON.parse(rawLocal) : null
  } catch {
    return null
  }
}

function writeStoredSession(user, rememberMe) {
  try {
    if (rememberMe) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user))
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user))
      localStorage.removeItem(SESSION_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

function clearStoredSession() {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
    localStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

function readRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || ''
  } catch {
    return ''
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => readStoredSession())
  const [authLoading, setAuthLoading] = useState(() => Boolean(getAuthToken()))
  const [rememberedEmail, setRememberedEmail] = useState(() => readRememberedEmail())

  useEffect(() => {
    const token = getAuthToken()
    if (!token) {
      return
    }

    let cancelled = false
    apiRequest('/auth/me')
      .then((res) => {
        if (cancelled) return
        setCurrentUser(res.user)
        const isRemembered = Boolean(localStorage.getItem('travelease_token'))
        writeStoredSession(res.user, isRemembered)
      })
      .catch(() => {
        if (cancelled) return
        clearAuthToken()
        clearStoredSession()
        setCurrentUser(null)
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const register = async ({ fullName, email, phone, password }) => {
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: { fullName, email, phone, password },
      })

      setAuthToken(data.token, false)
      writeStoredSession(data.user, false)
      setCurrentUser(data.user)

      return {
        ok: true,
        user: data.user,
        message: data.message || `Welcome aboard, ${data.user.fullName}!`,
      }
    } catch (error) {
      return {
        ok: false,
        message: error.message || 'Unable to register right now.',
      }
    }
  }

  const login = async ({ email, password, rememberMe }) => {
    const normalizedEmail = email.trim().toLowerCase()
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email: normalizedEmail, password },
      })

      setAuthToken(data.token, Boolean(rememberMe))
      writeStoredSession(data.user, Boolean(rememberMe))

      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, normalizedEmail)
        setRememberedEmail(normalizedEmail)
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY)
        setRememberedEmail('')
      }

      setCurrentUser(data.user)

      return {
        ok: true,
        user: data.user,
        message: data.message || `Welcome back, ${data.user.fullName}!`,
      }
    } catch (error) {
      return {
        ok: false,
        message: error.message || 'Invalid email or password.',
      }
    }
  }

  const resetPasswordDemo = async (email, newPassword) => {
    try {
      const data = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { email, newPassword },
      })
      return {
        ok: true,
        message: data.message,
      }
    } catch (error) {
      return {
        ok: false,
        message: error.message || 'Unable to update password.',
      }
    }
  }

  const updateUserSession = (user, token) => {
    const isRemembered = Boolean(localStorage.getItem('travelease_token'))
    if (token) {
      setAuthToken(token, isRemembered)
    }
    writeStoredSession(user, isRemembered)
    if (isRemembered && user?.email) {
      try {
        localStorage.setItem(REMEMBER_EMAIL_KEY, user.email)
        setRememberedEmail(user.email)
      } catch {
        // Ignore storage errors
      }
    }
    setCurrentUser(user)
  }

  const logout = () => {
    clearAuthToken()
    clearStoredSession()
    setCurrentUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        rememberedEmail,
        register,
        login,
        logout,
        resetPasswordDemo,
        updateUserSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
