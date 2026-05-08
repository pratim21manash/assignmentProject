import api from './axios'

export const getAllUsers = () => api.get('/users')

export const updateUserRole = (userId, role) =>
  api.patch(`/users/${userId}/role`, { role })

export const updateUserDepartment = (userId, department) =>
  api.patch(`/users/${userId}/department`, { department })
