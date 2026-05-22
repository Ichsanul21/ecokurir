import { clsx } from 'clsx'

export function Card({ children, className, elevated, onClick }) {
  return (
    <div
      className={clsx(
        'bg-bg-elevated rounded-xl border border-border shadow-sm',
        'transition-all duration-250',
        elevated && 'shadow-md border-border/50',
        onClick && 'cursor-pointer hover:shadow-md hover:border-border-hover',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className }) {
  return <div className={clsx('px-5 py-4 border-b border-border', className)}>{children}</div>
}

export function CardBody({ children, className }) {
  return <div className={clsx('px-5 py-4', className)}>{children}</div>
}

export function CardFooter({ children, className }) {
  return <div className={clsx('px-5 py-4 border-t border-border', className)}>{children}</div>
}
