import { useState } from 'react'
import { useStore } from '../../store'
import { EmptyState } from '../../ui/EmptyState'
import { Bell, Package, Truck, CheckCircle, AlertCircle, Star, Wallet, Shield, Check } from 'lucide-react'
import { clsx } from 'clsx'

const iconMap = {
  order: Package,
  courier: Truck,
  delivery: CheckCircle,
  warning: AlertCircle,
  rating: Star,
  wallet: Wallet,
  system: Shield,
}

function getRelativeTime(isoString) {
  if (!isoString) return 'Baru saja'
  const now = new Date()
  const then = new Date(isoString)
  const diffMs = now - then
  const diffSec = Math.floor(diffMs / 1000)
  if (diffSec < 60) return 'Baru saja'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m lalu`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}j lalu`
  const diffDay = Math.floor(diffHr / 24)
  return `${diffDay} hari lalu`
}

export default function CustomerNotifications() {
  const { customer } = useStore()
  const [filter, setFilter] = useState('all')

  const notifications = customer.notifications || []
  const unreadCount = notifications.filter((n) => !n.read).length

  const filtered = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications

  const markAllRead = () => {
    const { customer: c } = useStore.getState()
    const updated = c.notifications.map((n) => ({ ...n, read: true }))
    useStore.setState({ customer: { ...c, notifications: updated } })
  }

  return (
    <div className="min-h-screen bg-bg pb-20">
      <div className="bg-bg-elevated border-b border-border px-4 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">Notifikasi</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-text-secondary">{unreadCount} belum dibaca</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 bg-accent-subtle text-accent hover:bg-accent hover:text-white px-3 py-2 rounded-lg text-xs font-semibold transition"
          >
            <Check className="w-3.5 h-3.5" />
            Tandai Semua Dibaca
          </button>
        )}
      </div>

      <div className="px-4 py-3 flex gap-2 bg-bg-elevated border-b border-border">
        <button
          onClick={() => setFilter('all')}
          className={clsx(
            'px-4 py-2 rounded-lg text-xs font-semibold transition-all',
            filter === 'all' ? 'bg-accent text-white' : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
          )}
        >
          Semua
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={clsx(
            'px-4 py-2 rounded-lg text-xs font-semibold transition-all',
            filter === 'unread' ? 'bg-accent text-white' : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
          )}
        >
          Belum Dibaca
        </button>
      </div>

      <div className="px-4 py-4 space-y-2">
        {filtered.map((notif) => {
          const Icon = iconMap[notif.type] || Bell
          return (
            <div
              key={notif.id}
              className={clsx(
                'bg-bg-elevated rounded-xl border shadow-sm p-4 transition-all',
                notif.read ? 'border-border' : 'border-accent/20 bg-accent-subtle/30'
              )}
            >
              <div className="flex gap-3">
                <div className={clsx(
                  'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                  notif.read ? 'bg-bg-subtle' : 'bg-accent-subtle'
                )}>
                  <Icon className={clsx('w-5 h-5', notif.read ? 'text-text-tertiary' : 'text-accent')} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={clsx('text-sm font-semibold', notif.read ? 'text-text-secondary' : 'text-text-primary')}>
                      {notif.title}
                    </p>
                    {!notif.read && (
                      <span className="w-2 h-2 bg-accent rounded-full flex-shrink-0 mt-1.5" />
                    )}
                  </div>
                  <p className="text-xs text-text-tertiary mt-0.5 leading-relaxed">{notif.body}</p>
                  <p className="text-[10px] text-text-tertiary mt-2">{getRelativeTime(notif.created_at)}</p>
                </div>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <EmptyState
            icon={<Bell className="w-7 h-7" />}
            title={filter === 'unread' ? 'Semua sudah dibaca' : 'Belum ada notifikasi'}
            description={filter === 'unread' ? 'Tidak ada notifikasi yang belum dibaca' : 'Notifikasi akan muncul di sini'}
          />
        )}
      </div>
    </div>
  )
}
