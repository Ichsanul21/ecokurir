import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { Textarea } from '../../ui/Input'
import { Bike, Battery, Wrench, AlertCircle } from 'lucide-react'

export default function KurirMotor() {
  const { kurir, kurirUpdateBattery, kurirReportMaintenance, kurirEndShift } = useStore()
  const [batteryInput, setBatteryInput] = useState(kurir.batteryInput)
  const [maintIssue, setMaintIssue] = useState('')

  const batteryLevel = kurir.battery
  const isGood = batteryLevel > 50
  const isMedium = batteryLevel >= 20 && batteryLevel <= 50
  const isLow = batteryLevel < 20

  const batteryColor = isGood ? 'text-success' : isMedium ? 'text-warning' : 'text-danger'
  const batteryBgColor = isGood ? 'bg-success-subtle' : isMedium ? 'bg-warning-subtle' : 'bg-danger-subtle'
  const batteryBarColor = isGood ? 'bg-success' : isMedium ? 'bg-warning' : 'bg-danger'
  const statusLabel = isGood ? 'Baik' : isMedium ? 'Sedang' : 'Rendah'

  const handleUpdateBattery = () => {
    useStore.setState({ kurir: { ...useStore.getState().kurir, batteryInput } })
    kurirUpdateBattery()
  }

  const handleReportMaintenance = () => {
    useStore.setState({ kurir: { ...useStore.getState().kurir, maintIssue } })
    kurirReportMaintenance()
    setMaintIssue('')
  }

  return (
    <div className="space-y-4">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-text-primary">Motor</h1>
      </div>

      <div className="px-4 space-y-4 pb-4">
        {/* Motor Info Card */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 bg-accent-subtle rounded-xl flex items-center justify-center">
              <Bike className="w-7 h-7 text-accent" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-text-primary">{kurir.plate}</h2>
              <p className="text-sm text-text-tertiary">{kurir.brand}</p>
            </div>
          </div>

          {/* Battery Status */}
          <div className="bg-bg-subtle rounded-lg p-4">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <Battery className={`w-4 h-4 ${batteryColor}`} />
                <span className="text-sm font-medium text-text-secondary">Baterai</span>
              </div>
              <span className={`text-sm font-bold ${batteryColor}`}>{batteryLevel}%</span>
            </div>
            <div className="w-full bg-bg-muted rounded-full h-2 overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${batteryBarColor}`}
                style={{ width: `${batteryLevel}%` }}
              />
            </div>
            <p className="text-xs text-text-tertiary mt-2">Status: {statusLabel}</p>
          </div>
        </div>

        {/* Battery Update Form */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
          <h2 className="text-sm font-semibold text-text-primary mb-4">Update Baterai</h2>
          <div className="flex gap-2">
            <input
              type="number"
              value={batteryInput}
              onChange={(e) => setBatteryInput(parseInt(e.target.value) || 0)}
              min={0}
              max={100}
              className="flex-1 px-3 py-2.5 rounded-lg border border-border bg-bg-elevated text-text-primary text-sm text-center font-semibold outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
              placeholder="0-100"
            />
            <Button variant="primary" size="md" onClick={handleUpdateBattery}>
              Update
            </Button>
          </div>
        </div>

        {/* Maintenance Report */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
          <h2 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Wrench className="w-4 h-4" />
            Lapor Kerusakan
          </h2>
          <Textarea
            value={maintIssue}
            onChange={(e) => setMaintIssue(e.target.value)}
            placeholder="Deskripsikan kerusakan atau masalah pada motor..."
            rows={3}
          />
          <Button
            variant="primary"
            size="md"
            className="w-full mt-3"
            onClick={handleReportMaintenance}
          >
            <AlertCircle className="w-4 h-4" />
            Kirim Laporan
          </Button>
        </div>

        {/* End Shift */}
        {kurir.shiftStarted && (
          <Button variant="danger" size="md" className="w-full" onClick={kurirEndShift}>
            Akhiri Shift
          </Button>
        )}
      </div>
    </div>
  )
}
