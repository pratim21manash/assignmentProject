import { createContext, useContext, useState, useEffect } from 'react'
import { getAvailableUsers, mockLogin, getCurrentUser } from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [availableUsers, setAvailableUsers] = useState([])
  const [loading, setLoading] = useState(true)

  // fetch all users for the login switcher
  useEffect(() => {
    getAvailableUsers()
      .then((res) => setAvailableUsers(res.data))
      .catch((err) => console.error('Failed to fetch users', err))
  }, [])

  useEffect(() => {
    const userId = localStorage.getItem('userId')
    if (!userId) {
      setLoading(false)
      return
    }
    getCurrentUser()
      .then((res) => setUser(res.data))
      .catch(() => {
        localStorage.removeItem('userId')
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (userId) => {
    const res = await mockLogin(userId)
    localStorage.setItem('userId', userId)
    setUser(res.data.user)
  }

  const logout = () => {
    localStorage.removeItem('userId')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, availableUsers, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
