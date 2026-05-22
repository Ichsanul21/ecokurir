import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { MapPin, Camera, Truck, CheckCircle, Phone, Navigation, Package, Clock } from 'lucide-react'

const steps = [
  { label: 'Menuju UMKM', icon: MapPin },
  { label: 'Foto Pickup', icon: Camera },
  { label: 'Mengantar', icon: Truck },
  { label: 'Selesai', icon: CheckCircle },
]

const btnConfig = [
  { text: 'Sampai di UMKM', icon: MapPin },
  { text: 'Foto & Ambil Barang', icon: Camera },
  { text: 'Sampai di Tujuan', icon: Truck },
  { text: 'Foto & Selesai', icon: CheckCircle },
]

const formatRelative = (iso) => {
  const now = new Date()
  const date = new Date(iso)
  const diff = Math.floor((now - date) / 1000)
  if (diff < 60) return 'Baru saja'
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

export default function KurirActiveOrder() {
  const { kurir, activeOrder, kurirNextStep } = useStore()

  if (!activeOrder) {
    return (
      <div className="space-y-4">
        <div className="bg-bg-elevated border-b border-border px-4 py-4">
          <h1 className="text-lg font-semibold text-text-primary">Order Aktif</h1>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center px-6">
          <div className="w-16 h-16 bg-bg-subtle rounded-2xl flex items-center justify-center mb-4">
            <Package className="w-8 h-8 text-text-tertiary" />
          </div>
          <h3 className="text-base font-semibold text-text-primary mb-1">Tidak ada order aktif</h3>
          <p className="text-sm text-text-tertiary">Nyalakan status online untuk menerima orderan</p>
        </div>
      </div>
    )
  }

  const currentStep = kurir.step >= 4 ? 3 : kurir.step
  const btn = btnConfig[currentStep]
  const BtnIcon = btn.icon
  const isComplete = kurir.step >= 4

  const statusLabel = kurir.step === 0 ? 'Menuju UMKM' : kurir.step === 1 ? 'Barang Diambil' : kurir.step === 2 ? 'Mengantar ke Customer' : 'Selesai'

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      {/* Map Placeholder */}
      <div className="relative h-48 bg-bg-subtle overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-4 h-4 bg-accent rounded-full border-2 border-white shadow-md relative">
            <div className="absolute inset-0 rounded-full bg-accent animate-ping opacity-30" />
          </div>
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-bg-elevated px-1.5 py-0.5 rounded text-2xs font-semibold whitespace-nowrap shadow-sm">Anda</div>
        </div>
        {kurir.step < 2 ? (
          <div className="absolute top-1/4 left-1/4">
            <div className="w-3.5 h-3.5 bg-info rounded-full border-2 border-white shadow-sm" />
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-bg-elevated px-1.5 py-0.5 rounded text-2xs font-semibold whitespace-nowrap shadow-sm">UMKM</div>
          </div>
        ) : (
          <div className="absolute top-1/3 right-1/4">
            <div className="w-3.5 h-3.5 bg-success rounded-full border-2 border-white shadow-sm" />
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-bg-elevated px-1.5 py-0.5 rounded text-2xs font-semibold whitespace-nowrap shadow-sm">Tujuan</div>
          </div>
        )}
      </div>

      {/* Action Sheet */}
      <div className="flex-1 bg-bg-elevated rounded-t-2xl -mt-4 relative z-10 p-5 flex flex-col overflow-y-auto">
        <div className="w-10 h-1 bg-bg-muted rounded-full mx-auto mb-4" />

        {/* Status */}
        <div className="mb-5">
          <span className="text-2xs font-semibold text-accent uppercase tracking-wider">{statusLabel}</span>
          <h2 className="text-lg font-semibold text-text-primary mt-0.5">{activeOrder.umkm_name}</h2>
          <p className="text-xs text-text-tertiary mt-0.5">
            {kurir.step < 2 ? `Pickup dari ${activeOrder.umkm_name}` : `Antar ke: ${activeOrder.delivery_address}`}
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex justify-between mb-6">
          {steps.map((step, i) => {
            const Icon = step.icon
            const isCompleted = i < kurir.step
            const isCurrent = i === kurir.step
            return (
              <div key={step.label} className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 transition-all ${
                  isCompleted ? 'bg-success text-white' : isCurrent ? 'bg-accent text-white' : 'bg-bg-muted text-text-tertiary'
                }`}>
                  {isCompleted ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <span className="text-2xs text-text-tertiary text-center leading-tight">{step.label}</span>
              </div>
            )
          })}
        </div>

        {/* Order Info */}
        <div className="bg-bg-subtle rounded-xl p-4 mb-4">
          <p className="text-2xs font-semibold text-text-tertiary uppercase tracking-wider mb-3">Detail Pesanan</p>
          {activeOrder.items?.map((item, i) => (
            <div key={i} className="flex justify-between text-sm py-1.5">
              <span className="text-text-secondary">{item.qty}x {item.name}</span>
              <span className="text-xs text-text-tertiary">Rp {(item.price * item.qty).toLocaleString('id-ID')}</span>
            </div>
          ))}
          <div className="border-t border-border mt-2 pt-3 flex justify-between text-sm font-semibold">
            <span className="text-text-primary">Ongkir</span>
            <span className="text-text-primary">Rp {activeOrder.delivery_fee?.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between text-sm font-semibold mt-1">
            <span className="text-text-primary">Total</span>
            <span className="text-accent">Rp {(activeOrder.items_total + activeOrder.delivery_fee).toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* Action Button */}
        {!isComplete ? (
          <Button variant="primary" size="lg" className="w-full" onClick={kurirNextStep}>
            <BtnIcon className="w-5 h-5" />
            {btn.text}
          </Button>
        ) : (
          <div className="text-center py-4">
            <div className="w-12 h-12 bg-success-subtle rounded-full flex items-center justify-center mx-auto mb-2">
              <CheckCircle className="w-6 h-6 text-success" />
            </div>
            <p className="text-base font-semibold text-success">Order Selesai</p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex gap-3 mt-3">
          <Button variant="outline" size="md" className="flex-1">
            <Phone className="w-4 h-4" />
            Hubungi
          </Button>
          <Button variant="outline" size="md" className="flex-1">
            <Navigation className="w-4 h-4" />
            Navigasi
          </Button>
        </div>
      </div>
    </div>
  )
}
