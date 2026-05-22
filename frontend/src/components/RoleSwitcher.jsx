import { useStore } from '../store'
import { RotateCcw } from 'lucide-react'
import { clsx } from 'clsx'

const roles = [
  { key: 'customer', label: 'Customer' },
  { key: 'kurir', label: 'Kurir' },
  { key: 'umkm', label: 'UMKM' },
  { key: 'admin', label: 'Admin' },
]

export default function RoleSwitcher() {
  const role = useStore((s) => s.role)
  const setRole = useStore((s) => s.setRole)
  const resetAll = useStore((s) => s.resetAll)

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
      <div className="flex items-center bg-bg-elevated/80 backdrop-blur-md border border-border rounded-full shadow-sm p-1">
        {roles.map((r) => (
          <button
            key={r.key}
            onClick={() => setRole(r.key)}
            className={clsx(
              'px-3 py-1.5 text-xs font-semibold rounded-full transition-all duration-150',
              role === r.key
                ? 'bg-accent text-white shadow-sm'
                : 'bg-bg-subtle text-text-tertiary hover:text-text-secondary'
            )}
          >
            {r.label}
          </button>
        ))}
      </div>
      <button
        onClick={resetAll}
        className="p-2 bg-bg-elevated/80 backdrop-blur-md border border-border rounded-full shadow-sm text-text-tertiary hover:text-text-secondary transition-all duration-150"
        title="Reset all data"
      >
        <RotateCcw size={14} />
      </button>
    </div>
  )
}
