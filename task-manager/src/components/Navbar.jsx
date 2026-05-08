import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../constants/roles'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <span className="font-bold text-xl text-white tracking-wide">
          TaskManager
        </span>
        <div className="flex gap-2">
          <Link
            to="/tasks"
            className={`px-4 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
              isActive('/tasks')
                ? 'bg-white text-blue-600 shadow-md'
                : 'text-blue-100 hover:bg-blue-500 hover:text-white'
            }`}
          >
            📋 Tasks
          </Link>
          {user?.role !== ROLES.MEMBER && (
            <Link
              to="/users"
              className={`px-4 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                isActive('/users')
                  ? 'bg-white text-blue-600 shadow-md'
                  : 'text-blue-100 hover:bg-blue-500 hover:text-white'
              }`}
            >
              👥 Users
            </Link>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="bg-blue-500 bg-opacity-30 rounded-lg px-4 py-2 backdrop-blur-sm">
          <span className="text-sm text-white">
            👋 {user?.name} &middot; 
            <span className="capitalize ml-1 font-medium"> {user?.role?.replace('_', ' ')}</span> 
            &middot; <span className="text-blue-100">{user?.department}</span>
          </span>
        </div>
        <button
          onClick={logout}
          className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-all duration-200 shadow-md hover:shadow-lg"
        >
          🚪 Logout
        </button>
      </div>
    </nav>
  )
}