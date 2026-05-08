import api from './axios'

export const getAvailableUsers = () => api.get('/auth/users')

export const mockLogin = (userId) => api.post('/auth/login', { userId })

export const getCurrentUser = () => api.get('/auth/me')
