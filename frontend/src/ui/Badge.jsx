import { clsx } from 'clsx'

const variantStyles = {
  neutral: 'bg-bg-muted text-text-tertiary',
  accent: 'bg-accent-subtle text-accent',
  success: 'bg-success-subtle text-success',
  warning: 'bg-warning-subtle text-warning',
  danger: 'bg-danger-subtle text-danger',
  info: 'bg-info-subtle text-info',
}

export function Badge({ children, variant = 'neutral', className }) {
  return (
    <span className={clsx(
      'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-semibold',
      variantStyles[variant],
      className
    )}>
      {children}
    </span>
  )
}

const statusConfig = {
  pending: { label: 'Pending', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'info' },
  searching_courier: { label: 'Searching Courier', variant: 'accent' },
  assigned: { label: 'Assigned', variant: 'info' },
  picked_up: { label: 'Picked Up', variant: 'accent' },
  in_transit: { label: 'In Transit', variant: 'accent' },
  delivered: { label: 'Delivered', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
}

export function StatusBadge({ status, className }) {
  const config = statusConfig[status] || { label: status, variant: 'neutral' }
  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  )
}
