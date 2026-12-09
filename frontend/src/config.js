export const API_ORIGIN =
  import.meta.env.VITE_API_ORIGIN ||
  (typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : 'https://duancaycanh.onrender.com')

export const API_BASE = `${API_ORIGIN}/api`
