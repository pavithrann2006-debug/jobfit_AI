import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

export const AuthContext = createContext(null)

const DEMO_USER = {
  id: 1,
  full_name: 'Alex Mercer',
  email: 'demo@jobfit.ai',
  target_role: 'Senior Full-Stack Engineer',
  education: 'B.S. Computer Science',
  skills: 'React, Node.js, Python, FastAPI, TypeScript, PostgreSQL, Docker'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('jobfit_user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(false)

  const login = async (email, password) => {
    setLoading(true)
    try {
      const res = await authAPI.login({ email, password })
      const { access_token, user: userData } = res.data
      localStorage.setItem('jobfit_token', access_token)
      localStorage.setItem('jobfit_user', JSON.stringify(userData))
      setUser(userData)
      return { success: true }
    } catch (err) {
      if (email === 'demo@jobfit.ai' || email === 'demo') {
        return demoLogin()
      }
      return { success: false, error: err.response?.data?.detail || 'Login failed. Invalid email or password.' }
    } finally {
      setLoading(false)
    }
  }

  const demoLogin = async () => {
    setLoading(true)
    try {
      // First try to authenticate against backend demo user
      const res = await authAPI.login({ email: 'demo@jobfit.ai', password: 'password123' })
      const { access_token, user: userData } = res.data
      localStorage.setItem('jobfit_token', access_token)
      localStorage.setItem('jobfit_user', JSON.stringify(userData))
      setUser(userData)
      return { success: true }
    } catch {
      // Fallback if backend API is offline
      localStorage.setItem('jobfit_token', 'demo_token_123')
      localStorage.setItem('jobfit_user', JSON.stringify(DEMO_USER))
      setUser(DEMO_USER)
      return { success: true }
    } finally {
      setLoading(false)
    }
  }

  const register = async (formData) => {
    setLoading(true)
    try {
      const res = await authAPI.register(formData)
      const { access_token, user: userData } = res.data
      localStorage.setItem('jobfit_token', access_token)
      localStorage.setItem('jobfit_user', JSON.stringify(userData))
      setUser(userData)
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.detail || err.message || 'Registration failed'
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('jobfit_token')
    localStorage.removeItem('jobfit_user')
    setUser(null)
  }

  const refreshUser = async () => {
    try {
      const res = await authAPI.getMe()
      setUser(res.data)
      localStorage.setItem('jobfit_user', JSON.stringify(res.data))
    } catch {
      // Silent fail if backend offline
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, demoLogin, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}


