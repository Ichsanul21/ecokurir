import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { MapPin, Phone, Clock, Package, Truck, CheckCircle, AlertCircle, Navigation, Store } from 'lucide-react'
import { clsx } from 'clsx'

const timelineSteps = [
  { status: 'pending', label: 'Pesanan Dibuat', icon: Package },
  { status: 'confirmed', label: 'Dikonfirmasi UMKM', icon: CheckCircle },
  { status: 'searching_courier', label: 'Mencari Kurir', icon: AlertCircle },
  { status: 'assigned', label: 'Kurir Ditemukan', icon: Truck },
  { status: 'picked_up', label: 'Barang Diambil', icon: Package },
  { status: 'in_transit', label: 'Dalam Pengiriman', icon: Truck },
  { status: 'delivered', label: 'Diterima', icon: CheckCircle },
]

const cancelEligible = ['pending', 'confirmed', 'searching_courier', 'assigned']

const etaMap = {
  pending: 'Menunggu konfirmasi',
  confirmed: 'Estimasi 15-20 menit',
  searching_courier: 'Mencari kurir terdekat...',
  assigned: 'Estimasi 15-20 menit',
  picked_up: 'Estimasi 10-15 menit',
  in_transit: 'Estimasi 5-10 menit',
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

export default function CustomerOrderTracking() {
  const { customer, customerSetTab, cancelCustomerOrder } = useStore()

  const activeOrders = customer.orders.filter((o) => !['delivered', 'cancelled'].includes(o.status))

  if (activeOrders.length === 0) {
    return (
      <div className="min-h-screen bg-bg pb-20">
        <div className="bg-bg-elevated border-b border-border px-4 py-4">
          <h1 className="text-lg font-semibold text-text-primary">Lacak Pesanan</h1>
        </div>
        <div className="px-4 py-4">
          <EmptyState
            icon={<Package className="w-7 h-7" />}
            title="Tidak ada pesanan aktif"
            description="Pesanan kamu akan muncul di sini setelah checkout"
            actionText="Lihat Semua Pesanan"
            onAction={() => customerSetTab('orders')}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg pb-20">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-text-primary">Lacak Pesanan</h1>
        <p className="text-sm text-text-secondary">{activeOrders[0].order_code}</p>
      </div>

      {activeOrders.map((order) => {
        const currentIdx = timelineSteps.findIndex((s) => s.status === order.status)
        const canCancel = cancelEligible.includes(order.status)

        return (
          <div key={order.id} className="px-4 py-4 space-y-4">
            <div className="bg-bg-elevated rounded-xl border border-border shadow-sm overflow-hidden">
              <div className="relative h-52 bg-bg-subtle overflow-hidden">
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: 'linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />
                {order.status !== 'pending' && order.status !== 'confirmed' && order.status !== 'searching_courier' && (
                  <>
                    <div className="absolute top-1/4 left-1/4">
                      <div className="relative">
                        <div className="w-5 h-5 bg-accent rounded-full border-2 border-white shadow-md" />
                        <div className="absolute inset-0 rounded-full bg-accent animate-ping opacity-20" />
                      </div>
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-bg-elevated px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shadow-sm border border-border">
                        Kurir
                      </div>
                    </div>
                    <div className="absolute bottom-1/3 right-1/4">
                      <div className="w-4 h-4 bg-danger rounded-full border-2 border-white shadow-md" />
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-bg-elevated px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shadow-sm border border-border">
                        Tujuan
                      </div>
                    </div>
                    <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
                      <line x1="28%" y1="30%" x2="72%" y2="62%" stroke="rgba(249,115,22,0.3)" strokeWidth="2" strokeDasharray="6 4" />
                    </svg>
                  </>
                )}
                {order.status === 'pending' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <Clock className="w-10 h-10 text-text-tertiary mx-auto mb-2" />
                      <p className="text-sm font-semibold text-text-tertiary">Menunggu konfirmasi UMKM</p>
                    </div>
                  </div>
                )}
                {order.status === 'confirmed' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <AlertCircle className="w-10 h-10 text-warning mx-auto mb-2" />
                      <p className="text-sm font-semibold text-warning">Mencari kurir terdekat...</p>
                    </div>
                  </div>
                )}
                {order.status === 'searching_courier' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      <p className="text-sm font-semibold text-accent">Mencari kurir...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-accent-subtle rounded-full flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Estimasi Tiba</p>
                <p className="text-sm font-semibold text-text-primary">{etaMap[order.status] || 'Mengirim...'}</p>
              </div>
            </div>

            <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
              <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-4">Status Pengiriman</h3>
              <div className="space-y-0">
                {timelineSteps.map((t, i) => {
                  const Icon = t.icon
                  const isDone = i <= currentIdx
                  const isCurrent = i === currentIdx
                  return (
                    <div key={t.status} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={clsx(
                          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all',
                          isDone ? 'bg-accent text-white' : 'bg-bg-subtle text-text-tertiary',
                          isCurrent && 'ring-2 ring-accent/30'
                        )}>
                          <Icon className="w-4 h-4" />
                        </div>
                        {i < timelineSteps.length - 1 && (
                          <div className={clsx('w-0.5 h-8', isDone ? 'bg-accent' : 'bg-bg-muted')} />
                        )}
                      </div>
                      <div className="pb-4">
                        <p className={clsx('text-sm font-semibold', isDone ? 'text-text-primary' : 'text-text-tertiary')}>
                          {t.label}
                        </p>
                        {isDone && order.timeline?.find((tl) => tl.status === t.status) && (
                          <p className="text-[10px] text-text-tertiary mt-0.5">
                            {getRelativeTime(order.timeline.find((tl) => tl.status === t.status).timestamp)}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {order.kurir_name && (
              <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
                <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-3">Info Kurir</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-accent-subtle rounded-full flex items-center justify-center text-accent font-bold text-lg flex-shrink-0">
                    {order.kurir_name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-text-primary">{order.kurir_name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-text-tertiary">{order.kurir_motor_plate}</span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-accent-subtle text-accent rounded font-semibold">EV</span>
                    </div>
                    <p className="text-xs text-text-tertiary mt-0.5">{order.kurir_phone_masked}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Phone className="w-4 h-4" />
                    Telepon
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Navigation className="w-4 h-4" />
                    Navigasi
                  </Button>
                </div>
              </div>
            )}

            <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
              <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-3">Ringkasan</h3>
              <p className="text-sm font-semibold text-text-primary mb-1">{order.umkm_name}</p>
              <p className="text-xs text-text-tertiary mb-3">{order.delivery_address}</p>
              <div className="space-y-1">
                {order.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-text-secondary">{item.qty}x {item.name}</span>
                    <span className="text-text-tertiary">Rp {(item.price * item.qty).toLocaleString('id-ID')}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-2 mt-2 space-y-1">
                  <div className="flex justify-between text-xs text-text-tertiary">
                    <span>Ongkos Kirim</span>
                    <span>Rp {order.delivery_fee?.toLocaleString('id-ID')}</span>
                  </div>
                  {order.tip_amount > 0 && (
                    <div className="flex justify-between text-xs text-text-tertiary">
                      <span>Tip</span>
                      <span>Rp {order.tip_amount.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-semibold text-text-primary pt-1 border-t border-border">
                    <span>Total</span>
                    <span>Rp {order.grand_total?.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>
            </div>

            {canCancel && (
              <Button
                variant="danger"
                size="lg"
                className="w-full"
                onClick={() => cancelCustomerOrder(order.id)}
              >
                <AlertCircle className="w-5 h-5" />
                Batalkan Pesanan
              </Button>
            )}
          </div>
        )
      })}
    </div>
  )
}
