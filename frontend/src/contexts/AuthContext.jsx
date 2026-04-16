import { createContext, useContext, useState, useEffect } from 'react'
import client from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('agro_token')
    const storedUser = localStorage.getItem('agro_user')
    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  async function login(email, password) {
    const res = await client.post('/auth/login', { email, password })
    const { token: t, user: u } = res.data
    localStorage.setItem('agro_token', t)
    localStorage.setItem('agro_user', JSON.stringify(u))
    setToken(t)
    setUser(u)
    return u
  }

  function logout() {
    localStorage.removeItem('agro_token')
    localStorage.removeItem('agro_user')
    localStorage.removeItem('agro_farm_id')
    setToken(null)
    setUser(null)
  }

  const isAuthenticated = !!token

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
