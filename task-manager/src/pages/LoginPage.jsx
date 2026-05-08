import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { availableUsers, login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (userId) => {
    setLoading(true)
    setError('')
    try {
      await login(userId)
      navigate('/tasks')
    } catch (err) {
      setError('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
          <h1 className="text-2xl font-bold text-white mb-1">✨ Task Manager</h1>
          <p className="text-blue-100 text-sm">Select a user to login and manage your tasks</p>
        </div>

        <div className="px-8 py-6">
          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg shadow-sm">
              <div className="flex items-center">
                <span className="text-lg mr-2">⚠️</span>
                <span className="text-sm font-medium">{error}</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {availableUsers.map((u, index) => (
              <button
                key={u._id}
                onClick={() => handleLogin(u._id)}
                disabled={loading}
                className="w-full text-left transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
              >
                <div className="bg-white border-2 border-gray-100 rounded-xl p-4 hover:border-blue-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-white disabled:opacity-50 disabled:hover:scale-100">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">👤</span>
                        <p className="font-semibold text-gray-800">{u.name}</p>
                      </div>
                      <div className="flex items-center gap-2 ml-6">
                        <span className="text-xs text-gray-400">📧</span>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block text-xs font-medium bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-3 py-1 rounded-full shadow-sm">
                        {u.role.replace('_', ' ')}
                      </span>
                      <p className="text-xs text-gray-400 mt-2">
                        🏢 {u.department}
                      </p>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {loading && (
            <div className="mt-6 text-center">
              <div className="inline-flex items-center gap-2 text-sm text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent"></div>
                Logging in...
              </div>
            </div>
          )}

          <div className="mt-8 pt-4 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">
              🔐 Secure login • Demo credentials provided
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}