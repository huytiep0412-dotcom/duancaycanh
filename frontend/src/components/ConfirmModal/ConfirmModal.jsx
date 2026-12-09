import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import Icon from '../Icon/Icon'

export function showConfirm(options) {
  const normalized =
    typeof options === 'string'
      ? { title: 'Xác nhận thao tác', message: options }
      : options || {}

  return new Promise((resolve) => {
    window.dispatchEvent(
      new CustomEvent('aether-confirm', {
        detail: {
          title: normalized.title || 'Xác nhận thao tác',
          message: normalized.message || 'Bạn có chắc chắn muốn thực hiện thao tác này?',
          confirmText: normalized.confirmText || 'Xác nhận',
          cancelText: normalized.cancelText || 'Hủy',
          variant: normalized.variant || 'danger',
          resolve,
        },
      })
    )
  })
}

export function ConfirmModalHost() {
  const [queue, setQueue] = useState([])
  const active = queue[0] || null
  const activeRef = useRef(null)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    const handleConfirm = (e) => {
      if (!e.detail) return
      setQueue((prev) => [...prev, e.detail])
    }
    window.addEventListener('aether-confirm', handleConfirm)
    return () => window.removeEventListener('aether-confirm', handleConfirm)
  }, [])

  const closeCurrent = useCallback((accepted) => {
    const current = activeRef.current
    if (!current) return
    current.resolve(accepted)
    setQueue((prev) => prev.slice(1))
  }, [])

  useEffect(() => {
    if (!active) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeCurrent(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active, closeCurrent])

  const isDanger = active?.variant !== 'primary'

  return (
    <AnimatePresence>
      {active && (
        <div
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aether-confirm-title"
        >
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => closeCurrent(false)}
            className="fixed inset-0 bg-charcoal/45 backdrop-blur-[2px]"
          />

          <Motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-md rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-2xl p-6 flex flex-col gap-5"
          >
            <div className="flex items-start gap-3.5">
              <span
                className={`w-11 h-11 rounded-full shrink-0 inline-flex items-center justify-center ${
                  isDanger
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-secondary-container text-primary'
                }`}
              >
                <Icon name={isDanger ? 'warning' : 'help'} className="text-[24px]" />
              </span>

              <div className="min-w-0 flex-1 flex flex-col gap-1">
                <h3
                  id="aether-confirm-title"
                  className="font-headline text-title-lg text-on-surface"
                >
                  {active.title}
                </h3>
                <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                  {active.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => closeCurrent(false)}
                className="px-4 py-2 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors"
              >
                {active.cancelText}
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => closeCurrent(true)}
                className={`px-5 py-2 rounded-full font-label text-label-lg transition-colors ${
                  isDanger
                    ? 'bg-error text-on-error hover:opacity-90'
                    : 'bg-primary text-on-primary hover:bg-secondary'
                }`}
              >
                {active.confirmText}
              </button>
            </div>
          </Motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default ConfirmModalHost
