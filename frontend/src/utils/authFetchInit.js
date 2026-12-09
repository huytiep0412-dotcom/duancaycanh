import { API_ORIGIN } from '../config'

// Tự động đính kèm Authorization Bearer token cho các request tới API_ORIGIN
if (typeof window !== 'undefined' && typeof window.fetch === 'function') {
  const originalFetch = window.fetch.bind(window)
  window.fetch = (input, init = {}) => {
    const url = typeof input === 'string' ? input : input?.url || ''
    if (url.startsWith(`${API_ORIGIN}/api`)) {
      const token = sessionStorage.getItem('token') || sessionStorage.getItem('adminToken')
      if (token) {
        const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined))
        if (!headers.has('Authorization')) {
          headers.set('Authorization', `Bearer ${token}`)
        }
        return originalFetch(input, { ...init, headers })
      }
    }
    return originalFetch(input, init)
  }
}
