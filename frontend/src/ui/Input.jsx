import { clsx } from 'clsx'

const inputBase = clsx(
  'w-full px-4 py-3 rounded-lg',
  'border border-border bg-bg-elevated',
  'text-text-primary placeholder:text-text-tertiary',
  'outline-none transition-all duration-150',
  'focus:border-accent focus:ring-2 focus:ring-accent/10',
  'disabled:opacity-50 disabled:cursor-not-allowed'
)

export function Input({ label, error, className, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-semibold text-text-secondary">{label}</label>}
      <input
        className={clsx(
          inputBase,
          error && 'border-danger focus:border-danger focus:ring-danger/10',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}

export function Textarea({ label, error, className, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-semibold text-text-secondary">{label}</label>}
      <textarea
        className={clsx(
          inputBase,
          'resize-none',
          error && 'border-danger focus:border-danger focus:ring-danger/10',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}

export function Select({ label, error, className, children, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-semibold text-text-secondary">{label}</label>}
      <select
        className={clsx(
          inputBase,
          error && 'border-danger focus:border-danger focus:ring-danger/10',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}
