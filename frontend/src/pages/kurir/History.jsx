import { useState } from 'react'
import { useStore } from '../../store'
import { EmptyState } from '../../ui/EmptyState'
import { StatusBadge } from '../../ui/Badge'
import { Package, Filter } from 'lucide-react'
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

export default function KurirHistory() {
  const { kurir } = useStore()
  const [filter, setFilter] = useState('all')

  const orders = kurir.completedOrders
  const filtered = filter === 'selesai'
    ? orders.filter((o) => o.status === 'delivered')
    : filter === 'gagal'
    ? orders.filter((o) => o.status === 'cancelled')
    : orders

  if (orders.length === 0) {
    return (
      <div className="space-y-4">
        <div className="bg-bg-elevated border-b border-border px-4 py-4">
          <h1 className="text-lg font-semibold text-text-primary">Riwayat Order</h1>
        </div>
        <EmptyState
          icon={<Package className="w-8 h-8 text-text-tertiary" />}
          title="Belum ada riwayat order"
          description="Orderan yang telah selesai akan muncul di sini"
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-text-primary">Riwayat Order</h1>
      </div>

      <div className="px-4">
        {/* Filter */}
        <div className="flex gap-2 mb-4">
          {[
            { key: 'all', label: 'Semua' },
            { key: 'selesai', label: 'Selesai' },
            { key: 'gagal', label: 'Gagal' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                filter === f.key
                  ? 'bg-accent text-white'
                  : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Order List */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Filter className="w-8 h-8 text-text-tertiary" />}
            title="Tidak ada data"
            description="Tidak ada order dengan filter ini"
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((o) => (
              <div key={o.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-sm font-semibold text-text-primary">{o.order_code}</p>
                    <p className="text-xs text-text-tertiary mt-0.5">{o.umkm_name}</p>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
                <div className="flex justify-between items-center mt-3 pt-3 border-t border-border">
                  <span className="text-xs text-text-tertiary">{formatRelative(o.created_at)}</span>
                  <span className="text-sm font-semibold text-text-primary">
                    Rp {o.delivery_fee.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
