import { useState } from 'react'
import { useStore } from '../../store'
import { StatusBadge } from '../../ui/Badge'
import { EmptyState } from '../../ui/EmptyState'
import { Package, Star, Truck } from 'lucide-react'

export default function CustomerOrders() {
  const { customer, customerSetTab, viewDetail } = useStore()
  const [statusFilter, setStatusFilter] = useState('all')

  const filtered = statusFilter === 'all'
    ? customer.orders
    : customer.orders.filter((o) => {
        if (statusFilter === 'active') return !['delivered', 'cancelled'].includes(o.status)
        if (statusFilter === 'completed') return o.status === 'delivered'
        if (statusFilter === 'cancelled') return o.status === 'cancelled'
        return true
      })

  const filters = [
    { id: 'all', label: 'Semua' },
    { id: 'active', label: 'Aktif' },
    { id: 'completed', label: 'Selesai' },
    { id: 'cancelled', label: 'Dibatalkan' },
  ]

  return (
    <div className="min-h-screen bg-bg pb-20">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-text-primary">Pesanan Saya</h1>
      </div>

      <div className="px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar bg-bg-elevated border-b border-border">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setStatusFilter(f.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              statusFilter === f.id ? 'bg-accent text-white' : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="px-4 py-4 space-y-3">
        {filtered.map((o) => (
          <button
            key={o.id}
            onClick={() => viewDetail(o)}
            className="w-full bg-bg-elevated rounded-xl border border-border shadow-sm p-4 text-left hover:shadow-md hover:border-border-hover transition-all"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="font-semibold text-sm text-text-primary">{o.order_code}</span>
                <p className="text-xs text-text-tertiary mt-0.5">{o.umkm_name}</p>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2 text-xs text-text-tertiary">
                <Package className="w-3.5 h-3.5" />
                <span>{o.items?.length || 0} item</span>
                <span className="font-semibold text-text-primary">Rp {o.grand_total?.toLocaleString('id-ID')}</span>
              </div>
              {o.rating && (
                <div className="flex items-center gap-1 text-accent">
                  <Star className="w-3 h-3 fill-accent" />
                  <span className="text-xs font-semibold">{o.rating}</span>
                </div>
              )}
            </div>
            {o.kurir_name && (
              <div className="flex items-center gap-1.5 mt-2 text-xs text-text-secondary">
                <Truck className="w-3.5 h-3.5" />
                <span>{o.kurir_name}</span>
                {o.kurir_motor_plate && <span className="text-text-tertiary">• {o.kurir_motor_plate}</span>}
              </div>
            )}
          </button>
        ))}
        {filtered.length === 0 && (
          <EmptyState
            icon={<Package className="w-7 h-7" />}
            title={statusFilter === 'all' ? 'Belum ada pesanan' : `Tidak ada pesanan ${filters.find(f => f.id === statusFilter)?.label?.toLowerCase()}`}
            actionText="Mulai Belanja"
            onAction={() => customerSetTab('home')}
          />
        )}
      </div>
    </div>
  )
}
