import { useStore } from '../store'
import {
  LayoutDashboard, Package, BookOpen, Wallet, Bell, Settings,
  LogOut, Store
} from 'lucide-react'
import { clsx } from 'clsx'

const navItems = [
  { key: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { key: 'orders', label: 'Orders', Icon: Package },
  { key: 'menu', label: 'Menu', Icon: BookOpen },
  { key: 'wallet', label: 'Wallet', Icon: Wallet },
  { key: 'notifications', label: 'Notifications', Icon: Bell },
  { key: 'settings', label: 'Settings', Icon: Settings },
]

function formatRp(n) {
  return `Rp ${n?.toLocaleString('id-ID') ?? '0'}`
}

export default function UmkmSidebar() {
  const tab = useStore((s) => s.umkm.tab)
  const umkmSetTab = useStore((s) => s.umkmSetTab)
  const umkmLogout = useStore((s) => s.umkmLogout)
  const name = useStore((s) => s.umkm.name)
  const balance = useStore((s) => s.umkm.balance)
  const openTopup = useStore((s) => s.openTopup)

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-bg-elevated border-r border-border z-30">
      <div className="px-5 py-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center text-white">
            <Store size={18} />
          </div>
          <div>
            <h1 className="text-sm font-bold text-text-primary">{name}</h1>
            <p className="text-xs text-text-tertiary">UMKM Dashboard</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ key, label, Icon }) => {
          const isActive = tab === key
          return (
            <button
              key={key}
              onClick={() => umkmSetTab(key)}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-accent-subtle text-accent'
                  : 'text-text-secondary hover:bg-bg-subtle hover:text-text-primary'
              )}
            >
              <Icon size={18} />
              {label}
            </button>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-border space-y-3">
        <div className="p-3 bg-bg-subtle rounded-xl">
          <p className="text-xs text-text-tertiary mb-1">Balance</p>
          <p className="text-lg font-bold text-text-primary">{formatRp(balance)}</p>
          <button
            onClick={() => openTopup('umkm')}
            className="mt-2 w-full text-xs font-semibold text-accent hover:text-accent-hover transition-colors"
          >
            Top Up
          </button>
        </div>

        <button
          onClick={umkmLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-tertiary hover:bg-danger-subtle hover:text-danger transition-all duration-150"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}
