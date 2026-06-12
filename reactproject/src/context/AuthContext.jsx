/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('smartToken') || '')
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('smartUser')
    const savedToken = localStorage.getItem('smartToken')
    if (!saved || !savedToken) return null
    return JSON.parse(saved)
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (token) {
      localStorage.setItem('smartToken', token)
    } else {
      localStorage.removeItem('smartToken')
    }
  }, [token])

  useEffect(() => {
    if (user) {
      localStorage.setItem('smartUser', JSON.stringify(user))
    }
  }, [user])

  async function authFetch(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    })

    const data = await response.json().catch(() => null)
    if (!response.ok) {
      throw new Error(data?.message || response.statusText || 'Request failed')
    }
    return data
  }

  async function login(email, password) {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const result = await authFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      setToken(result.token)
      setUser(result.user)
      setMessage('Login successful')
      return result.user
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  async function register(name, email, password, role) {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const result = await authFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role }),
      })
      setToken(result.token)
      setUser(result.user)
      setMessage('Registration successful')
      return result.user
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    setToken('')
    setUser(null)
    setError('')
    setMessage('Logged out')
    localStorage.removeItem('smartToken')
    localStorage.removeItem('smartUser')
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, error, message, authFetch, login, register, logout, setError, setMessage }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
