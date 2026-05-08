import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

// attach x-user-id from localStorage to every request
api.interceptors.request.use((config) => {
  const userId = localStorage.getItem('userId')
  if (userId) {
    config.headers['x-user-id'] = userId
  }
  return config
})

export default api
