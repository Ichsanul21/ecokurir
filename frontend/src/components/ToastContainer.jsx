import { useStore } from '../store'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, Info, X } from 'lucide-react'
import { clsx } from 'clsx'

const iconMap = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
}

const borderMap = {
  success: 'border-success',
  error: 'border-danger',
  info: 'border-accent',
}

export default function ToastContainer() {
  const toasts = useStore((s) => s.toasts)

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = iconMap[toast.type] || Info
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={clsx(
                'pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl',
                'bg-bg-elevated border shadow-md min-w-[280px] max-w-sm',
                borderMap[toast.type] || 'border-border'
              )}
            >
              <Icon
                size={16}
                className={clsx(
                  'shrink-0',
                  toast.type === 'success' && 'text-success',
                  toast.type === 'error' && 'text-danger',
                  toast.type === 'info' && 'text-accent'
                )}
              />
              <span className="text-sm text-text-primary flex-1">{toast.msg}</span>
              <button className="shrink-0 text-text-tertiary hover:text-text-secondary transition-colors">
                <X size={14} />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
