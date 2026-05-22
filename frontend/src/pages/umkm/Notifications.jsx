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
  if (!isoString) return 'baru saja'
  const now = new Date()
  const then = new Date(isoString)
  const diffMs = now - then
  const diffSec = Math.floor(diffMs / 1000)
  if (diffSec < 60) return 'baru saja'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} menit lalu`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr} jam lalu`
  const diffDay = Math.floor(diffHr / 24)
  return `${diffDay} hari lalu`
}

export default function UmkmNotifications() {
  const { umkm } = useStore()
  const [filter, setFilter] = useState('all')

  const notifications = umkm.notifications || []
  const unreadCount = notifications.filter((n) => !n.read).length

  const filtered = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications

  const markAllRead = () => {
    const { umkm: u } = useStore.getState()
    const updated = u.notifications.map((n) => ({ ...n, read: true }))
    useStore.setState({ umkm: { ...u, notifications: updated } })
  }

  return (
    <div className="space-y-0">
      <div className="bg-bg-elevated border-b border-border px-4 lg:px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Notifikasi</h1>
        {unreadCount > 0 && (
          <span className="bg-accent text-white text-2xs font-semibold px-2 py-0.5 rounded-full">
            {unreadCount}
          </span>
        )}
      </div>

      <div className="p-4 lg:p-6 space-y-4">
        {/* Filter + Mark All */}
        <div className="flex gap-2 items-center">
          <button
            onClick={() => setFilter('all')}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition',
              filter === 'all' ? 'bg-accent text-white' : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
            )}
          >
            Semua
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition',
              filter === 'unread' ? 'bg-accent text-white' : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
            )}
          >
            Belum Dibaca
          </button>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="ml-auto flex items-center gap-1.5 bg-accent-subtle text-accent hover:bg-accent/10 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
            >
              <Check className="w-3.5 h-3.5" />
              Tandai Semua Dibaca
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="space-y-2">
          {filtered.map((notif) => {
            const Icon = iconMap[notif.type] || Bell
            return (
              <div
                key={notif.id}
                className={clsx(
                  'bg-bg-elevated rounded-xl border shadow-sm p-4 transition-all duration-200',
                  notif.read ? 'border-border' : 'border-accent-subtle bg-accent-subtle/30'
                )}
              >
                <div className="flex gap-3">
                  <div className={clsx(
                    'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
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
                    <p className="text-2xs text-text-tertiary mt-2">{getRelativeTime(notif.created_at)}</p>
                  </div>
                </div>
              </div>
            )
          })}

          {filtered.length === 0 && (
            <EmptyState
              icon={<Bell className="w-8 h-8 text-text-tertiary" />}
              title={filter === 'unread' ? 'Semua sudah dibaca' : 'Belum ada notifikasi'}
              description={filter === 'unread' ? 'Tidak ada notifikasi yang belum dibaca' : 'Notifikasi akan muncul di sini'}
            />
          )}
        </div>
      </div>
    </div>
  )
}
