import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getAllUsers, updateUserRole, updateUserDepartment } from '../api/users'
import { ROLES } from '../constants/roles'
import ErrorMessage from '../components/ErrorMessage'

export default function UsersPage() {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [editingUser, setEditingUser] = useState(null)
  const [editForm, setEditForm] = useState({ role: '', department: '' })
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

const canEditUsers = user?.role === ROLES.ORG_ADMIN || user?.role === ROLES.DEPT_HEAD

  const loadUsers = async () => {
    setError('')
    try {
      const res = await getAllUsers()
      setUsers(res.data)
    } catch (err) {
      if (err.response?.status === 403) {
        setError('403 Forbidden: You do not have permission to view users.')
      } else {
        setError(err.response?.data?.message || 'Failed to load users.')
      }
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const startEdit = (u) => {
    setEditingUser(u._id)
    setEditForm({ role: u.role, department: u.department })
    setSaveError('')
  }

  const cancelEdit = () => {
    setEditingUser(null)
    setSaveError('')
  }

  const handleSave = async (userId) => {
    setSaving(true)
    setSaveError('')
    const original = users.find((u) => u._id === userId)

    try {
      if (editForm.role !== original.role) {
        await updateUserRole(userId, editForm.role)
      }

      if (editForm.department !== original.department) {
        await updateUserDepartment(userId, editForm.department)
      }
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, role: editForm.role, department: editForm.department } : u
        )
      )
      setEditingUser(null)
    } catch (err) {
      if (err.response?.status === 403) {
        setSaveError('403 Forbidden: You cannot edit this user.')
      } else {
        setSaveError(err.response?.data?.message || 'Failed to save changes.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">👥 Users</h2>
              <p className="text-gray-500 text-sm">Manage team members and their roles</p>
            </div>
            <div className="text-sm text-gray-400">
              Total: <span className="font-semibold text-gray-600">{users.length}</span> users
            </div>
          </div>
        </div>

        <ErrorMessage message={error} />

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-gray-800 to-gray-900">
                <tr>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-200 uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <span>👤</span> Name
                    </div>
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-200 uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <span>📧</span> Email
                    </div>
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-200 uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <span>⚡</span> Role
                    </div>
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-200 uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <span>🏢</span> Department
                    </div>
                  </th>
      
                  {canEditUsers && (
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-200 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <span>⚙️</span> Actions
                      </div>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.length === 0 && !error && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <span className="text-5xl mb-3">👥</span>
                        <p className="text-gray-400 text-sm">No users found.</p>
                      </div>
                    </td>
                  </tr>
                )}
                {users.map((u, index) => (
                  <tr key={u._id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{u.name}</div>
                          {u._id === user?.id && (
                            <span className="inline-block text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded mt-0.5">
                              You
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">{u.email}</td>
                    <td className="px-6 py-4">
                      {editingUser === u._id ? (
                        <select
                          value={editForm.role}
                          onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                          className="border-2 border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all bg-white"
                        >
                          <option value="org_admin">👑 Org Admin</option>
                          <option value="dept_head">📊 Dept Head</option>
                          <option value="member">👤 Member</option>
                        </select>
                      ) : (
                        <span className={`inline-flex px-3 py-1.5 rounded-lg text-xs font-medium ${
                          u.role === 'org_admin' ? 'bg-purple-100 text-purple-800' :
                          u.role === 'dept_head' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {u.role === 'org_admin' ? '👑 ' : u.role === 'dept_head' ? '📊 ' : '👤 '}
                          {u.role.replace('_', ' ')}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {editingUser === u._id ? (
                        <input
                          type="text"
                          value={editForm.department}
                          onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                          className="border-2 border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all w-36"
                          placeholder="Department"
                        />
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-50 text-indigo-700">
                          🏢 {u.department}
                        </span>
                      )}
                    </td>
                    {canEditUsers && (
                      <td className="px-6 py-4">
                        {editingUser === u._id ? (
                          <div className="flex gap-2 items-center">
                            <button
                              onClick={() => handleSave(u._id)}
                              disabled={saving}
                              className="bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:from-green-600 hover:to-green-700 transition-all duration-200 disabled:opacity-50 shadow-sm"
                            >
                              💾 {saving ? 'Saving...' : 'Save'}
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-gray-200 transition-all duration-200"
                            >
                              ✖ Cancel
                            </button>
                            {saveError && (
                              <span className="text-xs text-red-500 ml-2">{saveError}</span>
                            )}
                          </div>
                        ) : (
                          <button
                            onClick={() => startEdit(u)}
                            className="text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-100 transition-all duration-200 border border-blue-200"
                          >
                            ✏️ Edit
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {canEditUsers && (
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="text-blue-500 text-lg">ℹ️</span>
              <div>
                <p className="text-sm text-blue-800 font-medium">Admin Access</p>
                <p className="text-xs text-blue-600 mt-1">
                  You can edit user roles and departments. Changes will take effect immediately.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-4 justify-center text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
            <span>Org Admin - Full access</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            <span>Dept Head - Department management</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
            <span>Member - Basic access</span>
          </div>
        </div>
      </div>
    </div>
  )
}