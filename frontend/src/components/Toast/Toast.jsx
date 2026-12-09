import { useState, useEffect } from 'react'
import Icon from '../Icon/Icon'

export function showToast(message, type = 'success') {
  window.dispatchEvent(new CustomEvent('aether-toast', { detail: { message, type } }))
}

export function ToastContainer() {
  const [toast, setToast] = useState(null)

  useEffect(() => {
    let timer
    const handleToast = (e) => {
      const detail = typeof e.detail === 'string' ? { message: e.detail, type: 'success' } : e.detail
      setToast(detail)
      clearTimeout(timer)
      timer = setTimeout(() => setToast(null), 2800)
    }
    window.addEventListener('aether-toast', handleToast)
    return () => {
      window.removeEventListener('aether-toast', handleToast)
      clearTimeout(timer)
    }
  }, [])

  if (!toast) return null

  const isError = toast.type === 'error'
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-full shadow-lg border transition-all duration-surface-enter ${
        isError
          ? 'bg-error-container text-on-error-container border-error/20'
          : 'bg-primary text-on-primary border-secondary/30'
      }`}
    >
      <Icon name={isError ? 'error' : 'check_circle'} className="text-[18px]" />
      <span className="font-label text-label-lg">{toast.message}</span>
    </div>
  )
}

export default ToastContainer
