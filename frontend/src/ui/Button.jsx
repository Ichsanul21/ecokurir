import { clsx } from 'clsx'

export function Button({ children, variant = 'primary', size = 'md', className, ...props }) {
  const variants = {
    primary: 'bg-accent text-white hover:bg-accent-hover shadow-sm hover:shadow-accent focus:ring-accent/30',
    secondary: 'bg-bg-subtle text-text-secondary hover:bg-bg-muted hover:text-text-primary focus:ring-border/30',
    ghost: 'bg-transparent text-text-secondary hover:bg-bg-subtle hover:text-text-primary',
    danger: 'bg-danger text-white hover:bg-danger/90 focus:ring-danger/30',
    outline: 'border border-border text-text-secondary bg-transparent hover:border-accent hover:text-accent',
  }
  const sizes = {
    xs: 'px-3 py-1.5 text-xs',
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  }
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-semibold rounded-lg',
        'transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2',
        'active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
