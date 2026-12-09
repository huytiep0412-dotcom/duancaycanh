import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import Icon from '../Icon/Icon'

const DEFAULT_DURATIONS = {
  success: 3400,
  info: 3600,
  warning: 4200,
  error: 4200,
}

const VARIANT_STYLES = {
  success: {
    card: 'bg-surface-container-lowest border-primary/20 text-on-surface',
    badge: 'bg-primary-container text-on-primary-container',
    icon: 'check_circle',
    bar: 'bg-primary',
  },
  error: {
    card: 'bg-surface-container-lowest border-error/25 text-on-surface',
    badge: 'bg-error-container text-on-error-container',
    icon: 'error',
    bar: 'bg-error',
  },
  warning: {
    card: 'bg-surface-container-lowest border-gold/25 text-on-surface',
    badge: 'bg-gold-container text-on-gold-container',
    icon: 'warning',
    bar: 'bg-gold',
  },
  info: {
    card: 'bg-surface-container-lowest border-secondary/25 text-on-surface',
    badge: 'bg-secondary-container text-secondary',
    icon: 'info',
    bar: 'bg-secondary',
  },
}

let toastSeed = 0

export function showToast(messageOrOptions, type = 'success') {
  const raw =
    typeof messageOrOptions === 'string'
      ? { message: messageOrOptions, type }
      : { type: 'success', ...(messageOrOptions || {}) }

  const normalizedType = VARIANT_STYLES[raw.type] ? raw.type : 'info'
  const detail = {
    id: ++toastSeed,
    type: normalizedType,
    title: raw.title || '',
    message: raw.message || '',
    duration: typeof raw.duration === 'number' ? raw.duration : DEFAULT_DURATIONS[normalizedType],
  }

  window.dispatchEvent(new CustomEvent('aether-toast', { detail }))
}

function ToastItem({ item, onDismiss }) {
  const [paused, setPaused] = useState(false)
  const [progress, setProgress] = useState(100)
  const remainingRef = useRef(item.duration)
  const lastTickRef = useRef(null)

  useEffect(() => {
    if (item.duration <= 0) return

    let frameId = null
    lastTickRef.current = performance.now()

    const tick = (now) => {
      const elapsed = now - lastTickRef.current
      lastTickRef.current = now

      if (!paused) {
        remainingRef.current = Math.max(0, remainingRef.current - elapsed)
        setProgress((remainingRef.current / item.duration) * 100)
        if (remainingRef.current <= 0) {
          onDismiss(item.id)
          return
        }
      }
      frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)
    return () => {
      if (frameId) cancelAnimationFrame(frameId)
    }
  }, [item.id, item.duration, paused, onDismiss])

  const style = VARIANT_STYLES[item.type] || VARIANT_STYLES.info

  return (
    <Motion.div
      layout
      initial={{ opacity: 0, x: 48, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 36, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        lastTickRef.current = performance.now()
        setPaused(false)
      }}
      role={item.type === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={`pointer-events-auto relative overflow-hidden rounded-xl border shadow-xl backdrop-blur-sm ${style.card}`}
    >
      <div className="flex items-start gap-3 px-4 py-3.5 pr-10">
        <span
          className={`w-9 h-9 rounded-full shrink-0 inline-flex items-center justify-center mt-0.5 ${style.badge}`}
        >
          <Icon name={style.icon} className="text-[20px]" />
        </span>

        <div className="min-w-0 flex-1 flex flex-col gap-0.5">
          {item.title && (
            <p className="font-title text-label-lg font-semibold text-on-surface leading-snug">
              {item.title}
            </p>
          )}
          {item.message && (
            <p className="font-body text-body-md text-on-surface-variant leading-snug break-words">
              {item.message}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label="Đóng thông báo"
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
        >
          <Icon name="close" className="text-[18px]" />
        </button>
      </div>

      {item.duration > 0 && (
        <div className="h-1 w-full bg-surface-container">
          <div
            className={`h-full transition-[width] duration-75 ease-linear ${style.bar}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </Motion.div>
  )
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  useEffect(() => {
    const handleToast = (e) => {
      const detail = e.detail
      if (!detail || (!detail.message && !detail.title)) return
      setToasts((prev) => {
        const next = [...prev, detail]
        return next.slice(-4)
      })
    }

    window.addEventListener('aether-toast', handleToast)
    return () => window.removeEventListener('aether-toast', handleToast)
  }, [])

  return (
    <div className="fixed top-5 left-4 right-4 sm:left-auto sm:right-5 sm:w-[380px] z-[9999] pointer-events-none flex flex-col gap-2.5">
      <AnimatePresence initial={false}>
        {toasts.map((item) => (
          <ToastItem key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </AnimatePresence>
    </div>
  )
}

export default ToastContainer
