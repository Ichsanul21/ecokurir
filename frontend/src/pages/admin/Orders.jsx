import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { StatusBadge } from '../../ui/Badge'
import { Input, Select } from '../../ui/Input'
import { Package, Eye, UserPlus, X, Search } from 'lucide-react'

const formatTime = (iso) => {
  const now = new Date()
  const date = new Date(iso)
  const diff = Math.floor((now - date) / 1000)
  if (diff < 60) return 'Baru saja'
  if (diff < 3600) return `${Math.floor(diff / 60)}m lalu`
  if (diff < 86400) return `${Math.floor(diff / 3600)}j lalu`
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function AdminOrders() {
  const { customer, admin } = useStore()
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterKurir, setFilterKurir] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const orders = customer.orders || []
  const kurirList = admin.kurirList || []

  const filtered = orders.filter((o) => {
    if (filterStatus !== 'all' && o.status !== filterStatus) return false
    if (filterKurir !== 'all' && o.kurir_name !== filterKurir) return false
    if (search && !o.order_code.toLowerCase().includes(search.toLowerCase()) && !o.customer_name.toLowerCase().includes(search.toLowerCase()) && !o.umkm_name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const kurirNames = [...new Set(kurirList.map((k) => k.name))]

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
            placeholder="Cari order..."
          />
        </div>
        <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="py-2 text-sm">
          <option value="all">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="searching_courier">Searching Courier</option>
          <option value="assigned">Assigned</option>
          <option value="picked_up">Picked Up</option>
          <option value="in_transit">In Transit</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </Select>
        <Select value={filterKurir} onChange={(e) => setFilterKurir(e.target.value)} className="py-2 text-sm">
          <option value="all">Semua Kurir</option>
          {kurirNames.map((n) => <option key={n} value={n}>{n}</option>)}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Package className="w-8 h-8 text-text-tertiary" />} title="Tidak ada order" />
      ) : (
        <div className="space-y-2">
          {filtered.map((o) => (
            <div key={o.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-sm text-text-primary">{o.order_code}</p>
                    <StatusBadge status={o.status} />
                  </div>
                  <p className="text-xs text-text-tertiary">
                    <span className="font-medium text-text-primary">{o.customer_name}</span> - {o.umkm_name}
                  </p>
                  {o.kurir_name && (
                    <p className="text-xs text-text-tertiary mt-0.5">Kurir: {o.kurir_name} {o.kurir_motor_plate ? `(${o.kurir_motor_plate})` : ''}</p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-bold text-text-primary">Rp {o.grand_total.toLocaleString('id-ID')}</p>
                    <p className="text-2xs text-text-tertiary">{o.payment_method === 'customer_wallet' ? 'Wallet' : 'COD'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-text-tertiary">{formatTime(o.created_at)}</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border">
                <Button variant="ghost" size="xs" onClick={() => setSelectedOrder(o)}>
                  <Eye className="w-3.5 h-3.5" />
                  Detail
                </Button>
                {!o.kurir_name && o.status === 'searching_courier' && (
                  <Button variant="primary" size="xs" onClick={() => useStore.getState().toast('Assign kurir manually', 'info')}>
                    <UserPlus className="w-3.5 h-3.5" />
                    Assign Kurir
                  </Button>
                )}
                {o.status !== 'delivered' && o.status !== 'cancelled' && (
                  <Button variant="ghost" size="xs" className="text-danger" onClick={() => {
                    useStore.setState({
                      customer: { ...customer, orders: customer.orders.map((x) => x.id === o.id ? { ...x, status: 'cancelled' } : x) }
                    })
                    useStore.getState().toast(`Order ${o.order_code} overridden to cancelled`, 'info')
                  }}>
                    Override Fail
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-elevated rounded-2xl w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-text-primary">{selectedOrder.order_code}</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-text-tertiary hover:text-text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-text-tertiary">Customer</p>
                  <p className="font-medium text-text-primary">{selectedOrder.customer_name}</p>
                </div>
                <div>
                  <p className="text-xs text-text-tertiary">UMKM</p>
                  <p className="font-medium text-text-primary">{selectedOrder.umkm_name}</p>
                </div>
                <div>
                  <p className="text-xs text-text-tertiary">Status</p>
                  <StatusBadge status={selectedOrder.status} />
                </div>
                <div>
                  <p className="text-xs text-text-tertiary">Payment</p>
                  <p className="font-medium text-text-primary">{selectedOrder.payment_method === 'customer_wallet' ? 'Wallet' : 'COD'}</p>
                </div>
              </div>
              <div className="bg-bg-subtle rounded-lg p-3">
                <p className="text-xs font-bold text-text-tertiary mb-2">ITEMS</p>
                {selectedOrder.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm py-1">
                    <span>{item.qty}x {item.name}</span>
                    <span>Rp {(item.price * item.qty).toLocaleString('id-ID')}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm font-bold">
                <span>Grand Total</span>
                <span>Rp {selectedOrder.grand_total.toLocaleString('id-ID')}</span>
              </div>
              <div>
                <p className="text-xs text-text-tertiary mb-1">Address</p>
                <p className="text-sm text-text-primary">{selectedOrder.delivery_address}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
