import { useStore } from '../store'
import { LayoutDashboard, Package, BookOpen, Wallet, Bell, Settings } from 'lucide-react'
import { clsx } from 'clsx'

const tabs = [
  { key: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { key: 'orders', label: 'Orders', Icon: Package },
  { key: 'menu', label: 'Menu', Icon: BookOpen },
  { key: 'wallet', label: 'Wallet', Icon: Wallet },
  { key: 'notifications', label: 'Alerts', Icon: Bell },
  { key: 'settings', label: 'Settings', Icon: Settings },
]

export default function UmkmMobileNav() {
  const tab = useStore((s) => s.umkm.tab)
  const umkmSetTab = useStore((s) => s.umkmSetTab)

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-bg-elevated/90 backdrop-blur-md border-t border-border safe-area-bottom lg:hidden">
      <div className="max-w-lg mx-auto flex items-center">
        {tabs.map(({ key, label, Icon }) => {
          const isActive = tab === key
          return (
            <button
              key={key}
              onClick={() => umkmSetTab(key)}
              className="relative flex-1 flex flex-col items-center py-2 pt-3 transition-colors"
            >
              <Icon size={20} className={clsx('transition-colors', isActive ? 'text-accent' : 'text-text-tertiary')} />
              <span className={clsx('text-2xs mt-1 font-medium transition-colors', isActive ? 'text-accent' : 'text-text-tertiary')}>
                {label}
              </span>
              {isActive && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-accent" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
