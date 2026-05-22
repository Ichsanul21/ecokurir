import { useStore } from '../store'
import { LayoutDashboard, Map, Package, DollarSign, Users, MoreHorizontal, MapPin, Truck, AlertCircle, CheckCircle, FileText, Bell, UserCog } from 'lucide-react'
import { clsx } from 'clsx'
import { useState } from 'react'

const mainTabs = [
  { key: 'dashboard', label: 'Home', Icon: LayoutDashboard },
  { key: 'map', label: 'Map', Icon: Map },
  { key: 'orders', label: 'Orders', Icon: Package },
  { key: 'finance', label: 'Finance', Icon: DollarSign },
  { key: 'users', label: 'Users', Icon: Users },
]

const moreTabs = [
  { key: 'fleet', label: 'Fleet', Icon: Truck },
  { key: 'motors', label: 'Motors', Icon: MapPin },
  { key: 'zones', label: 'Zones', Icon: Map },
  { key: 'refunds', label: 'Refunds', Icon: AlertCircle },
  { key: 'settlements', label: 'Settlements', Icon: CheckCircle },
  { key: 'logs', label: 'Logs', Icon: FileText },
  { key: 'notifications', label: 'Alerts', Icon: Bell },
  { key: 'profile', label: 'Profile', Icon: UserCog },
]

export default function AdminMobileNav() {
  const tab = useStore((s) => s.admin.tab)
  const adminSetTab = useStore((s) => s.adminSetTab)
  const [showMore, setShowMore] = useState(false)

  const isMore = moreTabs.some((t) => t.key === tab)
  const activeMoreTab = moreTabs.find((t) => t.key === tab)

  return (
    <>
      {showMore && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowMore(false)} />
          <div className="relative w-full bg-bg-elevated rounded-t-2xl border-t border-border shadow-lg animate-slide-up">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="text-sm font-bold text-text-primary">More</h3>
            </div>
            <div className="grid grid-cols-4 gap-3 p-4">
              {moreTabs.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  onClick={() => { adminSetTab(key); setShowMore(false) }}
                  className={clsx(
                    'flex flex-col items-center gap-2 p-3 rounded-xl transition-colors',
                    tab === key
                      ? 'bg-accent-subtle text-accent'
                      : 'bg-bg-subtle text-text-tertiary hover:bg-bg-muted'
                  )}
                >
                  <Icon size={20} />
                  <span className="text-2xs font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-text-primary border-t border-white/10 safe-area-bottom lg:hidden">
        <div className="max-w-lg mx-auto flex items-center">
          {mainTabs.map(({ key, label, Icon }) => {
            const isActive = tab === key
            return (
              <button
                key={key}
                onClick={() => adminSetTab(key)}
                className="relative flex-1 flex flex-col items-center py-2 pt-3 transition-colors"
              >
                <Icon size={20} className={clsx('transition-colors', isActive ? 'text-accent' : 'text-white/50')} />
                <span className={clsx('text-2xs mt-1 font-medium transition-colors', isActive ? 'text-accent' : 'text-white/50')}>
                  {label}
                </span>
              </button>
            )
          })}

          <button
            onClick={() => setShowMore(true)}
            className="relative flex-1 flex flex-col items-center py-2 pt-3 transition-colors"
          >
            <MoreHorizontal size={20} className={clsx('transition-colors', isMore ? 'text-accent' : 'text-white/50')} />
            <span className={clsx('text-2xs mt-1 font-medium transition-colors', isMore ? 'text-accent' : 'text-white/50')}>
              {activeMoreTab?.label || 'More'}
            </span>
          </button>
        </div>
      </nav>
    </>
  )
}
