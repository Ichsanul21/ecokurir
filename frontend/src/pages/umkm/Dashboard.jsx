import { useStore, UMKM_DATA } from '../../store'
import { Button } from '../../ui/Button'
import { StatusBadge } from '../../ui/Badge'
import { Wallet, Store, Package, TrendingUp, Star, Plus, Check, Clock } from 'lucide-react'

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

export default function UmkmDashboard() {
  const { umkm, customer, umkmToggleOpen, umkmConfirmOrder, openTopup, viewDetail } = useStore()

  const umkmData = UMKM_DATA.find((u) => u.id === 1)
  const menuCount = umkmData?.menu?.length || 0

  const pendingOrders = customer.orders.filter(
    (o) => o.umkm_id === 1 && o.status === 'pending'
  )

  const todayOrders = customer.orders.filter((o) => {
    const d = new Date(o.created_at)
    const now = new Date()
    return o.umkm_id === 1 && d.toDateString() === now.toDateString()
  })

  const todayRevenue = todayOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.items_total, 0)

  const activeOrders = customer.orders.filter(
    (o) => o.umkm_id === 1 && !['delivered', 'cancelled'].includes(o.status)
  )

  return (
    <div className="space-y-5">
      <div className="bg-bg-elevated border-b border-border px-4 lg:px-6 py-4">
        <h1 className="text-lg font-semibold">Dashboard</h1>
      </div>

      <div className="p-4 lg:p-6 space-y-5">
        {/* Wallet Card */}
        <div className="bg-accent rounded-xl p-5 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 opacity-80" />
              <p className="text-sm opacity-80">Saldo UMKM</p>
            </div>
            <button
              onClick={() => openTopup('umkm')}
              className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Top Up
            </button>
          </div>
          <h2 className="text-2xl font-semibold">Rp {umkm.balance.toLocaleString('id-ID')}</h2>
        </div>

        {/* Store Toggle + Active Orders */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-accent" />
                <div>
                  <p className="text-xs text-text-tertiary">Status Toko</p>
                  <p className={`text-sm font-semibold ${umkm.isOpen ? 'text-success' : 'text-danger'}`}>
                    {umkm.isOpen ? 'Buka' : 'Tutup'}
                  </p>
                </div>
              </div>
              <button
                onClick={umkmToggleOpen}
                className={`relative w-12 h-7 rounded-full transition-colors duration-300 ease-out ${
                  umkm.isOpen ? 'bg-accent' : 'bg-bg-muted'
                }`}
                role="switch"
                aria-checked={umkm.isOpen}
              >
                <span
                  className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ease-out ${
                    umkm.isOpen ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-accent" />
              <div>
                <p className="text-xs text-text-tertiary">Pesanan Aktif</p>
                <p className="text-sm font-semibold text-text-primary">{activeOrders.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 text-center">
            <TrendingUp className="w-5 h-5 text-accent mx-auto mb-2" />
            <p className="text-lg font-semibold text-text-primary">{todayOrders.length}</p>
            <p className="text-2xs text-text-tertiary">Order Hari Ini</p>
          </div>
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 text-center">
            <Wallet className="w-5 h-5 text-accent mx-auto mb-2" />
            <p className="text-sm font-semibold text-text-primary">Rp {todayRevenue.toLocaleString('id-ID')}</p>
            <p className="text-2xs text-text-tertiary">Revenue Hari Ini</p>
          </div>
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 text-center">
            <Star className="w-5 h-5 text-accent mx-auto mb-2" />
            <p className="text-lg font-semibold text-text-primary">{umkmData?.rating || 0}</p>
            <p className="text-2xs text-text-tertiary">Rating</p>
          </div>
        </div>

        {/* Incoming Orders */}
        {pendingOrders.length > 0 && (
          <div>
            <h3 className="font-semibold text-sm text-text-primary mb-3">Pesanan Masuk</h3>
            <div className="space-y-3">
              {pendingOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4"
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
                    <Button
                      variant="primary"
                      size="xs"
                      onClick={() => umkmConfirmOrder(order.id)}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Konfirmasi
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
