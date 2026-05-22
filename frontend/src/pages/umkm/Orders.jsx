import { useState } from 'react'
import { useStore } from '../../store'
import { StatusBadge } from '../../ui/Badge'
import { EmptyState } from '../../ui/EmptyState'
import { Package } from 'lucide-react'

export default function UmkmOrders() {
  const { customer, viewDetail } = useStore()
  const [statusFilter, setStatusFilter] = useState('all')

  const umkmOrders = customer.orders.filter((o) => o.umkm_id === 1)

  const filtered = statusFilter === 'all'
    ? umkmOrders
    : umkmOrders.filter((o) => {
        if (statusFilter === 'pending') return o.status === 'pending'
        if (statusFilter === 'confirmed') return ['confirmed', 'searching_courier', 'assigned'].includes(o.status)
        if (statusFilter === 'active') return ['picked_up', 'in_transit'].includes(o.status)
        if (statusFilter === 'delivered') return o.status === 'delivered'
        if (statusFilter === 'cancelled') return o.status === 'cancelled'
        return true
      })

  const filters = [
    { id: 'all', label: 'Semua' },
    { id: 'pending', label: 'Pending' },
    { id: 'confirmed', label: 'Confirmed' },
    { id: 'active', label: 'Active' },
    { id: 'delivered', label: 'Selesai' },
    { id: 'cancelled', label: 'Dibatalkan' },
  ]

  return (
    <div className="space-y-0">
      <div className="bg-bg-elevated border-b border-border px-4 lg:px-6 py-4">
        <h1 className="text-lg font-semibold">Pesanan</h1>
      </div>

      <div className="p-4 lg:p-6 space-y-4">
        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                statusFilter === f.id
                  ? 'bg-accent text-white'
                  : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Orders List */}
        <div className="space-y-3">
          {filtered.map((order) => (
            <button
              key={order.id}
              onClick={() => viewDetail(order)}
              className="w-full bg-bg-elevated rounded-xl border border-border shadow-sm p-4 text-left hover:shadow-md transition-all duration-200"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className="font-semibold text-sm text-text-primary">{order.order_code}</span>
                  <p className="text-xs text-text-tertiary mt-0.5">
                    {order.customer_name.charAt(0)}***
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-text-tertiary">
                  <span className="flex items-center gap-1">
                    <Package className="w-3.5 h-3.5" />
                    {order.items?.length || 0} item
                  </span>
                  <span className="font-semibold text-text-primary">
                    Rp {order.grand_total?.toLocaleString('id-ID')}
                  </span>
                </div>
                <span className="text-2xs text-text-tertiary">
                  {new Date(order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <EmptyState
              icon={<Package className="w-8 h-8 text-text-tertiary" />}
              title="Belum ada pesanan"
              description="Pesanan akan muncul di sini"
            />
          )}
        </div>
      </div>
    </div>
  )
}
