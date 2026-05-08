import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getTasks, createTask, updateTaskStatus, deleteTask } from '../api/tasks'
import { getAllUsers } from '../api/users'
import { ROLES, TASK_STATUS } from '../constants/roles'
import ErrorMessage from '../components/ErrorMessage'

const STATUS_LABELS = {
  todo: 'Todo',
  in_progress: 'In Progress',
  completed: 'Completed',
}

const STATUS_COLORS = {
  todo: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
}

export default function TasksPage() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [deptUsers, setDeptUsers] = useState([])
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ title: '', description: '', assignedTo: '' })
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const canCreateTask = user?.role === ROLES.DEPT_HEAD || user?.role === ROLES.MEMBER
  const canDeleteTask = user?.role === ROLES.ORG_ADMIN || user?.role === ROLES.DEPT_HEAD
  const isDeptHead = user?.role === ROLES.DEPT_HEAD

  const loadTasks = async () => {
    setError('')
    try {
      const res = await getTasks()
      setTasks(res.data)
    } catch (err) {
      if (err.response?.status === 403) {
        setError('403 Forbidden: You do not have permission to view tasks.')
      } else {
        setError(err.response?.data?.message || 'Failed to load tasks.')
      }
    }
  }

  const loadDeptUsers = async () => {
    if (isDeptHead) {
      try {
        const res = await getAllUsers()
        setDeptUsers(res.data.filter((u) => u.department === user.department && u.role === ROLES.MEMBER))
      } catch (err) {
        console.error('Could not load dept users', err)
      }
    }
  }

  useEffect(() => {
    loadTasks()
    loadDeptUsers()
  }, [user])

  const handleStatusChange = async (taskId, newStatus) => {
    setError('')
    try {
      const res = await updateTaskStatus(taskId, newStatus)
      setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data : t)))
    } catch (err) {
      if (err.response?.status === 403) {
        setError('403 Forbidden: You cannot update this task status.')
      } else {
        setError(err.response?.data?.message || 'Failed to update status.')
      }
    }
  }

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return
    setError('')
    try {
      await deleteTask(taskId)
      setTasks((prev) => prev.filter((t) => t._id !== taskId))
    } catch (err) {
      if (err.response?.status === 403) {
        setError('403 Forbidden: You cannot delete this task.')
      } else {
        setError(err.response?.data?.message || 'Failed to delete task.')
      }
    }
  }

  const handleCreateTask = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      const payload = { title: formData.title, description: formData.description }
      if (isDeptHead && formData.assignedTo) {
        payload.assignedTo = formData.assignedTo
      }
      const res = await createTask(payload)
      setTasks((prev) => [res.data, ...prev])
      setFormData({ title: '', description: '', assignedTo: '' })
      setShowForm(false)
    } catch (err) {
      if (err.response?.status === 403) {
        setFormError('403 Forbidden: You cannot create tasks.')
      } else {
        setFormError(err.response?.data?.message || 'Failed to create task.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const canUpdateStatus = (task) => {
    if (user?.role === ROLES.DEPT_HEAD) return true
    if (user?.role === ROLES.MEMBER && task.assignedTo?._id === user?.id) return true
    return false
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">📋 Tasks</h2>
              <p className="text-gray-500 text-sm">Manage and track your team's tasks</p>
            </div>
            {canCreateTask && (
              <button
                onClick={() => setShowForm(!showForm)}
                className={`transition-all duration-200 transform hover:scale-105 active:scale-95 text-white px-5 py-2.5 rounded-xl font-medium shadow-md ${
                  showForm 
                    ? 'bg-gray-600 hover:bg-gray-700' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                }`}
              >
                {showForm ? '✖ Cancel' : '+ Create New Task'}
              </button>
            )}
          </div>
        </div>

        <ErrorMessage message={error} />

        {showForm && (
          <div className="bg-white rounded-xl shadow-lg mb-8 overflow-hidden transform transition-all duration-300">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3">
              <h3 className="text-white font-semibold text-lg">✨ Create New Task</h3>
            </div>
            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  placeholder="Enter task title..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  placeholder="Enter task description (optional)..."
                />
              </div>

              {isDeptHead && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Assign To
                  </label>
                  <select
                    value={formData.assignedTo}
                    onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  >
                    <option value="">-- Select a team member --</option>
                    {deptUsers.map((u) => (
                      <option key={u._id} value={u._id}>👤 {u.name}</option>
                    ))}
                  </select>
                </div>
              )}
              {formError && (
                <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-2 rounded">
                  <p className="text-sm">{formError}</p>
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              >
                {submitting ? '⏳ Creating...' : '🚀 Create Task'}
              </button>
            </form>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-gray-800 to-gray-900">
                <tr>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-200 uppercase tracking-wider">Title</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-200 uppercase tracking-wider">Department</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-200 uppercase tracking-wider">Assigned To</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-200 uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-200 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tasks.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <span className="text-5xl mb-3">📭</span>
                        <p className="text-gray-400 text-sm">No tasks found. Create your first task!</p>
                      </div>
                    </td>
                  </tr>
                )}
                {tasks.map((task, index) => (
                  <tr key={task._id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{task.title}</div>
                      {task.description && (
                        <div className="text-xs text-gray-500 mt-1 line-clamp-1">{task.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        🏢 {task.department}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {(task.assignedTo?.name || task.assignedToName || '?').charAt(0).toUpperCase()}
                        </div>
                        <span className="text-gray-700">{task.assignedTo?.name || task.assignedToName || '-'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {canUpdateStatus(task) ? (
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task._id, e.target.value)}
                          className={`border-2 rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-300 transition-all cursor-pointer ${STATUS_COLORS[task.status]}`}
                        >
                          {Object.values(TASK_STATUS).map((s) => (
                            <option key={s} value={s} className="text-gray-800">{STATUS_LABELS[s]}</option>
                          ))}
                        </select>
                      ) : (
                        <span className={`inline-flex px-3 py-1.5 rounded-lg text-xs font-medium ${STATUS_COLORS[task.status]}`}>
                          {STATUS_LABELS[task.status]}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {canDeleteTask && (
                        <button
                          onClick={() => handleDelete(task._id)}
                          className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 border border-red-300 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-all duration-200 text-xs font-medium"
                        >
                          🗑️ Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {tasks.length > 0 && (
          <div className="mt-6 flex items-center justify-between text-xs text-gray-500">
            <div className="flex gap-4">
              <span>✅ Completed: {tasks.filter(t => t.status === 'completed').length}</span>
              <span>🟡 In Progress: {tasks.filter(t => t.status === 'in_progress').length}</span>
              <span>⚪ Todo: {tasks.filter(t => t.status === 'todo').length}</span>
            </div>
            <div>📊 Total Tasks: {tasks.length}</div>
          </div>
        )}
      </div>
    </div>
  )
}