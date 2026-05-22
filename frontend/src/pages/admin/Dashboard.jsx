import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { Package, DollarSign, Users, Truck, AlertTriangle, Wallet, TrendingUp, CheckCircle, Shield } from 'lucide-react'

const formatTime = (iso) => {
  const now = new Date()
  const date = new Date(iso)
  const diff = Math.floor((now - date) / 1000)
  if (diff < 60) return 'Baru saja'
  if (diff < 3600) return `${Math.floor(diff / 60)}m lalu`
  if (diff < 86400) return `${Math.floor(diff / 3600)}j lalu`
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

export default function AdminDashboard() {
  const { customer, admin, umkm, adminForceOffline } = useStore()

  const orders = customer.orders || []
  const kurirList = admin.kurirList || []
  const todayOrders = orders.filter((o) => {
    const d = new Date(o.created_at)
    const now = new Date()
    return d.toDateString() === now.toDateString()
  })
  const todayRevenue = todayOrders.reduce((s, o) => s + o.grand_total, 0)
  const kurirOnline = kurirList.filter((k) => k.online).length
  const activeOrders = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length
  const deliveredOrders = orders.filter((o) => o.status === 'delivered').length
  const failedOrders = orders.filter((o) => o.status === 'cancelled').length
  const failureRate = orders.length > 0 ? ((failedOrders / orders.length) * 100).toFixed(1) : 0

  const barData = [65, 42, 78, 55, 90, 38, todayOrders.length || 25]
  const dayLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
  const maxBar = Math.max(...barData, 1)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-accent-subtle rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-accent" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">{todayOrders.length}</p>
          <p className="text-xs text-text-tertiary mt-0.5">Order Hari Ini</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-success-subtle rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-success" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">Rp {todayRevenue.toLocaleString('id-ID')}</p>
          <p className="text-xs text-text-tertiary mt-0.5">Revenue Hari Ini</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-info-subtle rounded-lg flex items-center justify-center">
              <Truck className="w-4 h-4 text-info" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">{kurirOnline}</p>
          <p className="text-xs text-text-tertiary mt-0.5">Kurir Online</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-warning-subtle rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-warning" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">{activeOrders}</p>
          <p className="text-xs text-text-tertiary mt-0.5">Order Aktif</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-danger-subtle rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-danger" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">{failureRate}%</p>
          <p className="text-xs text-text-tertiary mt-0.5">Failure Rate</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-success-subtle rounded-lg flex items-center justify-center">
              <Wallet className="w-4 h-4 text-success" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">Rp {umkm.balance.toLocaleString('id-ID')}</p>
          <p className="text-xs text-text-tertiary mt-0.5">Saldo UMKM</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-info-subtle rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-info" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">Rp {customer.balance.toLocaleString('id-ID')}</p>
          <p className="text-xs text-text-tertiary mt-0.5">Saldo Customer</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-success-subtle rounded-lg flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-success" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">{deliveredOrders}</p>
          <p className="text-xs text-text-tertiary mt-0.5">Selesai</p>
        </div>
      </div>

      <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
        <h3 className="font-bold text-text-primary mb-4">Order Trend 7 Hari</h3>
        <div className="flex items-end gap-2 h-40">
          {barData.map((val, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-2xs text-text-tertiary font-medium">{val}</span>
              <div
                className="w-full bg-accent/20 rounded-t-md transition-all duration-300"
                style={{ height: `${(val / maxBar) * 100}%` }}
              />
              <span className="text-2xs text-text-tertiary">{dayLabels[i]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
        <h3 className="font-bold text-text-primary mb-3">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Button variant="outline" size="sm" className="w-full" onClick={() => useStore.getState().toast('Force offline semua kurir', 'info')}>
            <Shield className="w-4 h-4" />
            Force Offline Kurir
          </Button>
          <Button variant="outline" size="sm" className="w-full" onClick={() => useStore.getState().adminSetTab('refunds')}>
            <DollarSign className="w-4 h-4" />
            Approve Refund
          </Button>
          <Button variant="outline" size="sm" className="w-full" onClick={() => useStore.getState().adminSetTab('settlements')}>
            <CheckCircle className="w-4 h-4" />
            Verify Settlement
          </Button>
        </div>
      </div>

      <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
        <h3 className="font-bold text-text-primary mb-3">Recent Orders</h3>
        {orders.length === 0 ? (
          <p className="text-sm text-text-tertiary text-center py-4">Belum ada order</p>
        ) : (
          <div className="space-y-2">
            {orders.slice(0, 5).map((o) => (
              <div key={o.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-semibold text-text-primary">{o.order_code}</p>
                  <p className="text-xs text-text-tertiary">{o.customer_name} - {o.umkm_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-text-primary">Rp {o.grand_total.toLocaleString('id-ID')}</p>
                  <p className="text-xs text-text-tertiary">{formatTime(o.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
