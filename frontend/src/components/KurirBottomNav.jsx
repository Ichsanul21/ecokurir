import { useStore } from '../store'
import { Home, Package, History, Wrench, Wallet, User, Bell } from 'lucide-react'
import { clsx } from 'clsx'

const tabs = [
  { key: 'home', label: 'Home', Icon: Home },
  { key: 'history', label: 'History', Icon: History },
  { key: 'motor', label: 'Motor', Icon: Wrench },
  { key: 'wallet', label: 'Wallet', Icon: Wallet },
  { key: 'notifications', label: 'Notifikasi', Icon: Bell },
  { key: 'profile', label: 'Profile', Icon: User },
]

export default function KurirBottomNav() {
  const tab = useStore((s) => s.kurir.tab)
  const kurirSetTab = useStore((s) => s.kurirSetTab)
  const activeOrder = useStore((s) => s.activeOrder)
  const unreadCount = useStore((s) => s.kurir.notifications.filter((n) => !n.read).length)

  if (activeOrder) return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-bg-elevated/90 backdrop-blur-md border-t border-border safe-area-bottom">
      <div className="max-w-lg mx-auto flex items-center">
        {tabs.map(({ key, label, Icon }) => {
          const isActive = tab === key
          const showBadge = key === 'notifications' && unreadCount > 0
          return (
            <button
              key={key}
              onClick={() => kurirSetTab(key)}
              className="relative flex-1 flex flex-col items-center py-2 pt-3 transition-colors"
            >
              <div className="relative">
                <Icon size={22} className={clsx('transition-colors', isActive ? 'text-accent' : 'text-text-tertiary')} />
                {showBadge && (
                  <span className="absolute -top-1 -right-1.5 w-4 h-4 bg-accent text-white text-2xs font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9' : unreadCount}
                  </span>
                )}
              </div>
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
