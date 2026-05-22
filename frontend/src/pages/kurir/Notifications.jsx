import { useState } from 'react'
import { useStore } from '../../store'
import { EmptyState } from '../../ui/EmptyState'
import { Bell, CheckCheck, Package, Wallet, AlertTriangle, Info } from 'lucide-react'
import { clsx } from 'clsx'

const formatRelative = (iso) => {
  const now = new Date()
  const date = new Date(iso)
  const diff = Math.floor((now - date) / 1000)
  if (diff < 60) return 'Baru saja'
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`
  if (diff < 604800) return `${Math.floor(diff / 86400)} hari lalu`
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

const iconByType = {
  order: <Package className="w-5 h-5" />,
  wallet: <Wallet className="w-5 h-5" />,
  alert: <AlertTriangle className="w-5 h-5" />,
  info: <Info className="w-5 h-5" />,
}

const colorByType = {
  order: 'bg-accent-subtle text-accent',
  wallet: 'bg-success-subtle text-success',
  alert: 'bg-danger-subtle text-danger',
  info: 'bg-info-subtle text-info',
}

export default function KurirNotifications() {
  const { kurir } = useStore()
  const [filter, setFilter] = useState('all')

  const unreadCount = kurir.notifications.filter((n) => !n.read).length

  const filtered = filter === 'unread'
    ? kurir.notifications.filter((n) => !n.read)
    : kurir.notifications

  const markAllRead = () => {
    const updated = kurir.notifications.map((n) => ({ ...n, read: true }))
    useStore.setState({ kurir: { ...kurir, notifications: updated } })
    useStore.getState().toast('Semua notifikasi ditandai dibaca', 'success')
  }

  return (
    <div className="space-y-4">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold text-text-primary">Notifikasi</h1>
            {unreadCount > 0 && (
              <span className="bg-accent text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="text-xs text-accent font-medium hover:text-accent-hover transition-colors">
              Tandai Semua Dibaca
            </button>
          )}
        </div>
      </div>

      <div className="px-4 space-y-3 pb-4">
        {/* Filter */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
              filter === 'all'
                ? 'bg-accent text-white'
                : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
            )}
          >
            Semua
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
              filter === 'unread'
                ? 'bg-accent text-white'
                : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
            )}
          >
            Belum Dibaca
          </button>
        </div>

        {/* Notification List */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-8 h-8 text-text-tertiary" />}
            title="Belum ada notifikasi"
            description="Notifikasi akan muncul di sini"
          />
        ) : (
          <div className="space-y-2">
            {filtered.map((n) => (
              <div
                key={n.id}
                className={clsx(
                  'bg-bg-elevated rounded-xl border shadow-sm p-4 flex gap-3 transition-colors',
                  n.read ? 'border-border' : 'border-accent/30 bg-accent-subtle/30'
                )}
              >
                <div className={clsx(
                  'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                  colorByType[n.type] || colorByType.info
                )}>
                  {iconByType[n.type] || iconByType.info}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <p className="text-sm font-semibold text-text-primary">{n.title}</p>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-accent flex-shrink-0 mt-1.5" />}
                  </div>
                  <p className="text-xs text-text-secondary mt-0.5 line-clamp-2">{n.body}</p>
                  <p className="text-xs text-text-tertiary mt-1.5">{formatRelative(n.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
