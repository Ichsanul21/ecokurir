import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { Battery, BatteryMedium, BatteryWarning, Play, Square, Wifi, WifiOff, Package, TrendingUp, Banknote } from 'lucide-react'

export default function KurirHome() {
  const { kurir, kurirToggleOnline, kurirStartShift, kurirEndShift } = useStore()
  const [batteryInput, setBatteryInput] = useState(kurir.batteryInput)

  const batteryLevel = kurir.battery
  const isGood = batteryLevel > 50
  const isMedium = batteryLevel >= 20 && batteryLevel <= 50
  const isLow = batteryLevel < 20

  const batteryColor = isGood ? 'text-success' : isMedium ? 'text-warning' : 'text-danger'
  const batteryBgColor = isGood ? 'bg-success-subtle' : isMedium ? 'bg-warning-subtle' : 'bg-danger-subtle'
  const batteryBarColor = isGood ? 'bg-success' : isMedium ? 'bg-warning' : 'bg-danger'
  const BatteryIcon = isGood ? Battery : isMedium ? BatteryMedium : BatteryWarning
  const batteryLabel = isGood ? 'Baik' : isMedium ? 'Sedang' : 'Rendah'

  const handleStartShift = () => {
    useStore.setState({ kurir: { ...kurir, batteryInput } })
    kurirStartShift()
  }

  return (
    <div className="space-y-4">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-text-primary">Dashboard</h1>
      </div>

      <div className="px-4 space-y-4 pb-4">
        {/* Battery Card */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold text-text-primary">Status Baterai</h2>
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${batteryBgColor} ${batteryColor}`}>
              <BatteryIcon className="w-3.5 h-3.5" />
              <span className="text-xs font-semibold">{batteryLabel}</span>
            </div>
          </div>

          <div className="text-center mb-4">
            <span className={`text-4xl font-bold ${batteryColor}`}>{batteryLevel}%</span>
          </div>

          <div className="w-full bg-bg-muted rounded-full h-2.5 mb-2 overflow-hidden">
            <div
              className={`h-2.5 rounded-full transition-all duration-500 ${batteryBarColor}`}
              style={{ width: `${batteryLevel}%` }}
            />
          </div>

          <div className="mt-4 pt-4 border-t border-border">
            <label className="text-xs font-medium text-text-secondary mb-2 block">Update Baterai</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={batteryInput}
                onChange={(e) => setBatteryInput(parseInt(e.target.value) || 0)}
                min={0}
                max={100}
                className="flex-1 px-3 py-2 rounded-lg border border-border bg-bg-elevated text-text-primary text-sm text-center font-semibold outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
              />
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  useStore.setState({ kurir: { ...useStore.getState().kurir, batteryInput } })
                  useStore.getState().kurirUpdateBattery()
                }}
              >
                Update
              </Button>
            </div>
          </div>
        </div>

        {/* Shift Control */}
        {!kurir.shiftStarted ? (
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
            <h2 className="text-sm font-semibold text-text-primary mb-4">Kontrol Shift</h2>
            <Button variant="primary" size="lg" className="w-full" onClick={handleStartShift}>
              <Play className="w-4 h-4" />
              Mulai Shift
            </Button>
          </div>
        ) : (
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-sm font-semibold text-text-primary">Shift Aktif</h2>
                <p className="text-xs text-text-tertiary mt-0.5">
                  Mulai: {new Date(kurir.shiftStart).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <Button variant="danger" size="sm" onClick={kurirEndShift}>
                <Square className="w-3.5 h-3.5" />
                Akhiri
              </Button>
            </div>
          </div>
        )}

        {/* Online Toggle */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${kurir.online ? 'bg-success-subtle text-success' : 'bg-bg-muted text-text-tertiary'}`}>
              {kurir.online ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-text-primary">{kurir.online ? 'Online' : 'Offline'}</h3>
              <p className="text-xs text-text-tertiary">
                {kurir.online ? 'Menerima orderan' : 'Tidak menerima orderan'}
              </p>
            </div>
          </div>
          <button
            onClick={kurirToggleOnline}
            disabled={!kurir.shiftStarted || isLow}
            className={`relative w-12 h-7 rounded-full transition-all duration-300 ${
              kurir.online ? 'bg-accent' : 'bg-bg-muted'
            } ${!kurir.shiftStarted || isLow ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all duration-300 ${
              kurir.online ? 'left-6' : 'left-1'
            }`} />
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 text-center">
            <div className="w-9 h-9 rounded-lg bg-accent-subtle flex items-center justify-center mx-auto mb-2">
              <Package className="w-4 h-4 text-accent" />
            </div>
            <p className="text-xl font-bold text-text-primary">{kurir.stats.orders}</p>
            <p className="text-xs text-text-tertiary mt-0.5">Selesai</p>
          </div>
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 text-center">
            <div className="w-9 h-9 rounded-lg bg-success-subtle flex items-center justify-center mx-auto mb-2">
              <TrendingUp className="w-4 h-4 text-success" />
            </div>
            <p className="text-sm font-bold text-text-primary">Rp {kurir.stats.earnings.toLocaleString('id-ID')}</p>
            <p className="text-xs text-text-tertiary mt-0.5">Pendapatan</p>
          </div>
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 text-center">
            <div className="w-9 h-9 rounded-lg bg-info-subtle flex items-center justify-center mx-auto mb-2">
              <Banknote className="w-4 h-4 text-info" />
            </div>
            <p className="text-sm font-bold text-text-primary">Rp {kurir.stats.codCollected.toLocaleString('id-ID')}</p>
            <p className="text-xs text-text-tertiary mt-0.5">COD</p>
          </div>
        </div>
      </div>
    </div>
  )
}
