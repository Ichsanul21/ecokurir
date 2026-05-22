import { useStore } from '../../store'
import { Battery, BatteryCharging, BatteryWarning, Truck, Package, AlertTriangle, Bike } from 'lucide-react'

export default function AdminMap() {
  const { admin } = useStore()
  const kurirList = admin.kurirList || []

  const kurirOnline = kurirList.filter((k) => k.online)
  const totalActiveOrders = kurirOnline.filter((k) => k.status === 'in_use').length
  const lowBattery = kurirList.filter((k) => k.battery < 20).length

  const getBatteryColor = (bat) => {
    if (bat > 50) return 'bg-success'
    if (bat >= 20) return 'bg-warning'
    return 'bg-danger'
  }

  const getBatteryIcon = (bat) => {
    if (bat > 50) return <Battery className="w-3.5 h-3.5 text-success" />
    if (bat >= 20) return <BatteryCharging className="w-3.5 h-3.5 text-warning" />
    return <BatteryWarning className="w-3.5 h-3.5 text-danger" />
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-success-subtle rounded-lg flex items-center justify-center">
              <Truck className="w-4 h-4 text-success" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">{kurirOnline.length}</p>
          <p className="text-xs text-text-tertiary">Kurir Online</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-info-subtle rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-info" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">{totalActiveOrders}</p>
          <p className="text-xs text-text-tertiary">Active Orders</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-danger-subtle rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-danger" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">{lowBattery}</p>
          <p className="text-xs text-text-tertiary">Low Battery</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-bg-subtle rounded-lg flex items-center justify-center">
              <Bike className="w-4 h-4 text-text-secondary" />
            </div>
          </div>
          <p className="text-2xl font-bold text-text-primary">{kurirList.length}</p>
          <p className="text-xs text-text-tertiary">Total Fleet</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm overflow-hidden">
            <div className="h-64 lg:h-96 bg-bg-subtle relative">
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: 'linear-gradient(rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.04) 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}
              />

              {kurirList.map((k) => (
                <div
                  key={k.id}
                  className="absolute transition-all duration-1000"
                  style={{
                    left: `${k.lng}%`,
                    top: `${k.lat}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div className="relative">
                    <div className={`w-5 h-5 rounded-full border-2 border-white shadow-lg ${getBatteryColor(k.battery)} ${k.online ? '' : 'opacity-40'}`} />
                    {!k.online && (
                      <div className="absolute inset-0 w-5 h-5 rounded-full bg-bg-muted border-2 border-white shadow-lg" />
                    )}
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white px-1.5 py-0.5 rounded text-2xs font-bold whitespace-nowrap shadow border border-border">
                      {k.name}
                    </div>
                  </div>
                </div>
              ))}

              <div className="absolute bottom-3 left-3 bg-bg-elevated/90 backdrop-blur rounded-lg p-2 text-2xs space-y-1 border border-border">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-success" />
                  <span className="text-text-secondary">&gt;50% Battery</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-warning" />
                  <span className="text-text-secondary">20-50% Battery</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-danger" />
                  <span className="text-text-secondary">&lt;20% Battery</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-bg-muted" />
                  <span className="text-text-secondary">Offline</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:w-72">
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
            <h3 className="font-bold text-text-primary mb-3">Motor Grid</h3>
            <div className="space-y-2 max-h-64 lg:max-h-96 overflow-y-auto">
              {kurirList.map((k) => (
                <div key={k.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-bg-subtle transition">
                  <div className={`w-3 h-3 rounded-full ${getBatteryColor(k.battery)} ${k.online ? '' : 'opacity-40'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{k.name}</p>
                    <p className="text-2xs text-text-tertiary">{k.plate}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {getBatteryIcon(k.battery)}
                    <span className="text-xs font-bold text-text-primary">{k.battery}%</span>
                  </div>
                  <span className={`w-2 h-2 rounded-full ${k.online ? 'bg-success' : 'bg-bg-muted'}`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
