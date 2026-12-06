import { useState } from 'react'
import { AuthContext } from './authContextInstance'

const USERS_STORAGE_KEY = 'travelease_demo_users'
const SESSION_STORAGE_KEY = 'travelease_demo_session'
const REMEMBER_EMAIL_KEY = 'travelease_remembered_email'

function readStoredUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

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

function readRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || ''
  } catch {
    return ''
  }
}

/**
 * Frontend-only demonstration authentication provider backed by browser storage.
 * Not intended as secure backend authentication.
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => readStoredSession())
  const [rememberedEmail, setRememberedEmail] = useState(() => readRememberedEmail())

  const register = ({ fullName, email, phone, password }) => {
    const normalizedEmail = email.trim().toLowerCase()
    const users = readStoredUsers()

    if (users.some((u) => u.email === normalizedEmail)) {
      return {
        ok: false,
        message: 'An account with this email is already registered in this browser.',
      }
    }

    const newUser = {
      id: `user_${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password,
      createdAt: new Date().toISOString(),
    }

    const updatedUsers = [...users, newUser]
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers))

    const publicSession = {
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
      phone: newUser.phone,
    }
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(publicSession))
    setCurrentUser(publicSession)

    return {
      ok: true,
      user: publicSession,
      message: `Welcome aboard, ${newUser.fullName}! Your demo account has been created.`,
    }
  }

  const login = ({ email, password, rememberMe }) => {
    const normalizedEmail = email.trim().toLowerCase()
    const users = readStoredUsers()
    const matched = users.find(
      (u) => u.email === normalizedEmail && u.password === password
    )

    if (!matched) {
      return {
        ok: false,
        message: 'Invalid email or password. Please verify your details or sign up first.',
      }
    }

    const publicSession = {
      id: matched.id,
      fullName: matched.fullName,
      email: matched.email,
      phone: matched.phone,
    }

    if (rememberMe) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(publicSession))
      localStorage.setItem(REMEMBER_EMAIL_KEY, normalizedEmail)
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
      setRememberedEmail(normalizedEmail)
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(publicSession))
      localStorage.removeItem(SESSION_STORAGE_KEY)
      localStorage.removeItem(REMEMBER_EMAIL_KEY)
      setRememberedEmail('')
    }

    setCurrentUser(publicSession)

    return {
      ok: true,
      user: publicSession,
      message: `Welcome back, ${matched.fullName}!`,
    }
  }

  const resetPasswordDemo = (email, newPassword) => {
    const normalizedEmail = email.trim().toLowerCase()
    const users = readStoredUsers()
    const index = users.findIndex((u) => u.email === normalizedEmail)

    if (index === -1) {
      return {
        ok: false,
        message: 'No registered demo account found for that email address.',
      }
    }

    const updated = users.map((u, idx) =>
      idx === index ? { ...u, password: newPassword } : u
    )
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updated))

    return {
      ok: true,
      message: 'Demo password updated locally. You can now log in with your new password.',
    }
  }

  const logout = () => {
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
    localStorage.removeItem(SESSION_STORAGE_KEY)
    setCurrentUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        rememberedEmail,
        register,
        login,
        logout,
        resetPasswordDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
