import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Input } from '../../ui/Input'
import { Bike, Battery, BatteryCharging, BatteryWarning, Edit, Wrench, Power, X, Plus } from 'lucide-react'

const SEED_MOTORS = [
  { id: 1, plate: 'KT 1234 AB', brand: 'Volta EV-200', battery: 85, status: 'available', assignedKurir: 'Budi' },
  { id: 2, plate: 'KT 5678 CD', brand: 'Gesits', battery: 45, status: 'in_use', assignedKurir: 'Andi' },
  { id: 3, plate: 'KT 9012 EF', brand: 'Volta EV-200', battery: 15, status: 'charging', assignedKurir: null },
  { id: 4, plate: 'KT 3456 GH', brand: 'Selis', battery: 92, status: 'available', assignedKurir: null },
  { id: 5, plate: 'KT 7890 IJ', brand: 'Gesits', battery: 60, status: 'maintenance', assignedKurir: null },
]

export default function AdminMotors() {
  const { admin } = useStore()
  const [motors, setMotors] = useState(SEED_MOTORS)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editMotor, setEditMotor] = useState(null)
  const [newMotor, setNewMotor] = useState({ plate: '', brand: '' })

  const statusConfig = {
    available: { color: 'bg-success-subtle text-success', label: 'Available' },
    in_use: { color: 'bg-info-subtle text-info', label: 'In Use' },
    charging: { color: 'bg-warning-subtle text-warning', label: 'Charging' },
    maintenance: { color: 'bg-danger-subtle text-danger', label: 'Maintenance' },
  }

  const getBatteryIcon = (bat) => {
    if (bat > 50) return <Battery className="w-4 h-4 text-success" />
    if (bat >= 20) return <BatteryCharging className="w-4 h-4 text-warning" />
    return <BatteryWarning className="w-4 h-4 text-danger" />
  }

  const handleAddMotor = () => {
    if (!newMotor.plate || !newMotor.brand) return
    const newId = Math.max(0, ...motors.map((m) => m.id)) + 1
    setMotors([...motors, { ...newMotor, id: newId, battery: 100, status: 'available', assignedKurir: null }])
    setShowAddModal(false)
    setNewMotor({ plate: '', brand: '' })
    useStore.getState().toast('Motor ditambahkan', 'success')
  }

  const updateMotorStatus = (id, status) => {
    setMotors(motors.map((m) => m.id === id ? { ...m, status, assignedKurir: status === 'in_use' ? m.assignedKurir : null } : m))
    useStore.getState().toast(`Status motor diubah ke ${status}`, 'success')
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-text-primary">Motor Management</h2>
        <Button variant="primary" size="sm" onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" />
          Tambah Motor
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {motors.map((m) => {
          const sc = statusConfig[m.status]
          return (
            <div key={m.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-bg-subtle rounded-lg flex items-center justify-center">
                    <Bike className="w-5 h-5 text-text-secondary" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-text-primary">{m.plate}</p>
                    <p className="text-xs text-text-tertiary">{m.brand}</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-2xs font-bold ${sc.color}`}>
                  {sc.label}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-3">
                {getBatteryIcon(m.battery)}
                <div className="flex-1 bg-bg-subtle rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${m.battery > 50 ? 'bg-success' : m.battery >= 20 ? 'bg-warning' : 'bg-danger'}`}
                    style={{ width: `${m.battery}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-text-primary">{m.battery}%</span>
              </div>

              {m.assignedKurir && (
                <p className="text-xs text-text-tertiary mb-3">Kurir: {m.assignedKurir}</p>
              )}

              <div className="flex flex-wrap gap-1.5">
                <Button variant="ghost" size="xs" onClick={() => setEditMotor(m)}>
                  <Edit className="w-3 h-3" /> Edit
                </Button>
                {m.status !== 'charging' && (
                  <Button variant="ghost" size="xs" onClick={() => updateMotorStatus(m.id, 'charging')}>
                    <BatteryCharging className="w-3 h-3" /> Charge
                  </Button>
                )}
                {m.status !== 'maintenance' && (
                  <Button variant="ghost" size="xs" onClick={() => updateMotorStatus(m.id, 'maintenance')}>
                    <Wrench className="w-3 h-3" /> Maint
                  </Button>
                )}
                <Button variant="ghost" size="xs" className="text-danger" onClick={() => {
                  setMotors(motors.filter((x) => x.id !== m.id))
                  useStore.getState().toast(`Motor ${m.plate} retired`, 'info')
                }}>
                  <Power className="w-3 h-3" /> Retire
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-elevated rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-text-primary">Tambah Motor</h3>
              <button onClick={() => setShowAddModal(false)} className="text-text-tertiary hover:text-text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <Input label="Plat Nomor" value={newMotor.plate} onChange={(e) => setNewMotor({ ...newMotor, plate: e.target.value })} placeholder="KT 1234 AB" />
              <Input label="Merek" value={newMotor.brand} onChange={(e) => setNewMotor({ ...newMotor, brand: e.target.value })} placeholder="Volta EV-200" />
              <div className="flex gap-2 pt-2">
                <Button variant="primary" size="sm" className="flex-1" onClick={handleAddMotor}>Simpan</Button>
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => setShowAddModal(false)}>Batal</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editMotor && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-elevated rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-text-primary">Edit Motor</h3>
              <button onClick={() => setEditMotor(null)} className="text-text-tertiary hover:text-text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <Input label="Plat Nomor" value={editMotor.plate} onChange={(e) => setEditMotor({ ...editMotor, plate: e.target.value })} />
              <Input label="Merek" value={editMotor.brand} onChange={(e) => setEditMotor({ ...editMotor, brand: e.target.value })} />
              <Input label="Baterai %" type="number" value={editMotor.battery} onChange={(e) => setEditMotor({ ...editMotor, battery: parseInt(e.target.value) })} />
              <div className="flex gap-2 pt-2">
                <Button variant="primary" size="sm" className="flex-1" onClick={() => {
                  setMotors(motors.map((m) => m.id === editMotor.id ? editMotor : m))
                  setEditMotor(null)
                  useStore.getState().toast('Motor diperbarui', 'success')
                }}>Simpan</Button>
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => setEditMotor(null)}>Batal</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
