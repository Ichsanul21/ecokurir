import { useStore } from '../store'
import { X, Clock, MapPin, Phone, Bike, Wallet, CreditCard } from 'lucide-react'
import { StatusBadge } from '../ui/Badge'
import { Card, CardBody } from '../ui/Card'

function formatRp(n) {
  return `Rp ${n?.toLocaleString('id-ID') ?? '0'}`
}

function formatTime(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const timelineLabels = {
  pending: 'Order Dibuat',
  confirmed: 'Dikonfirmasi UMKM',
  searching_courier: 'Mencari Kurir',
  assigned: 'Kurir Ditugaskan',
  picked_up: 'Pesanan Diambil',
  in_transit: 'Dalam Perjalanan',
  delivered: 'Terkirim',
  cancelled: 'Dibatalkan',
}

export default function OrderDetailModal() {
  const detailOrder = useStore((s) => s.detailOrder)
  const closeDetail = useStore((s) => s.closeDetail)

  if (!detailOrder) return null

  const order = detailOrder

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={closeDetail}
    >
      <Card
        className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-b-none sm:rounded-2xl shadow-lg animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border sticky top-0 bg-bg-elevated z-10">
          <div>
            <h2 className="text-lg font-bold text-text-primary">{order.order_code}</h2>
            <p className="text-xs text-text-secondary">{formatTime(order.created_at)}</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={order.status} />
            <button onClick={closeDetail} className="p-1.5 rounded-lg hover:bg-bg-subtle text-text-tertiary transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        <CardBody className="space-y-5">
          <div>
            <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">Items</h3>
            <div className="space-y-2">
              {order.items?.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-text-primary">{item.name}</p>
                    <p className="text-xs text-text-tertiary">x{item.qty}</p>
                  </div>
                  <span className="text-sm font-semibold text-text-primary">{formatRp(item.price * item.qty)}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">Totals</h3>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Items</span>
                <span className="text-text-primary">{formatRp(order.items_total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Delivery Fee</span>
                <span className="text-text-primary">{formatRp(order.delivery_fee)}</span>
              </div>
              {order.tip_amount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Tip</span>
                  <span className="text-text-primary">{formatRp(order.tip_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold pt-2 border-t border-border">
                <span className="text-text-primary">Grand Total</span>
                <span className="text-accent">{formatRp(order.grand_total)}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">Timeline</h3>
            <div className="space-y-0">
              {order.timeline?.map((t, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-accent mt-1.5" />
                    {i < (order.timeline?.length ?? 0) - 1 && <div className="w-px h-full bg-border my-1" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-medium text-text-primary">{timelineLabels[t.status] || t.status}</p>
                    <p className="text-xs text-text-tertiary">{formatTime(t.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {order.kurir_name && (
            <div>
              <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">Courier</h3>
              <div className="flex items-center gap-3 p-3 bg-bg-subtle rounded-xl">
                <div className="w-10 h-10 rounded-full bg-accent-subtle flex items-center justify-center text-accent">
                  <Bike size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-text-primary">{order.kurir_name}</p>
                  <p className="text-xs text-text-tertiary">{order.kurir_motor_plate}</p>
                </div>
                {order.kurir_phone_masked && (
                  <Phone size={16} className="text-text-tertiary" />
                )}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">Delivery</h3>
            <div className="flex items-start gap-2 p-3 bg-bg-subtle rounded-xl">
              <MapPin size={16} className="text-text-tertiary mt-0.5 shrink-0" />
              <p className="text-sm text-text-secondary">{order.delivery_address}</p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">Payment</h3>
            <div className="flex items-center gap-3 p-3 bg-bg-subtle rounded-xl">
              {order.payment_method === 'customer_wallet' ? (
                <Wallet size={16} className="text-text-tertiary" />
              ) : (
                <CreditCard size={16} className="text-text-tertiary" />
              )}
              <div>
                <p className="text-sm font-medium text-text-primary capitalize">
                  {order.payment_method?.replace('customer_', '').replace('_', ' ')}
                </p>
                <p className="text-xs text-text-tertiary capitalize">Status: {order.payment_status}</p>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
