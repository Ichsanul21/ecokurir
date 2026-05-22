import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Input, Select } from '../../ui/Input'
import { Truck, Battery, BatteryCharging, BatteryWarning, Eye, PowerOff, Key, UserX, UserPlus, X, Search } from 'lucide-react'

export default function AdminFleet() {
  const { admin, adminForceOffline } = useStore()
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterOnline, setFilterOnline] = useState('all')
  const [filterBattery, setFilterBattery] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [search, setSearch] = useState('')
  const [newKurir, setNewKurir] = useState({ name: '', phone: '', password: '', plate: '', brand: '' })

  const kurirList = admin.kurirList || []

  const filtered = kurirList.filter((k) => {
    if (filterStatus !== 'all' && k.status !== filterStatus) return false
    if (filterOnline === 'online' && !k.online) return false
    if (filterOnline === 'offline' && k.online) return false
    if (filterBattery === 'low' && k.battery >= 30) return false
    if (search && !k.name.toLowerCase().includes(search.toLowerCase()) && !k.plate.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const getBatteryIcon = (bat) => {
    if (bat > 50) return <Battery className="w-4 h-4 text-success" />
    if (bat >= 20) return <BatteryCharging className="w-4 h-4 text-warning" />
    return <BatteryWarning className="w-4 h-4 text-danger" />
  }

  const getBatteryColor = (bat) => {
    if (bat > 50) return 'text-success'
    if (bat >= 20) return 'text-warning'
    return 'text-danger'
  }

  const handleAddKurir = () => {
    if (!newKurir.name || !newKurir.phone) return
    const newId = Math.max(0, ...kurirList.map((k) => k.id)) + 1
    const updated = [...kurirList, { ...newKurir, id: newId, battery: 100, online: false, status: 'available', ordersToday: 0, rating: 0 }]
    useStore.setState({ admin: { ...admin, kurirList: updated } })
    setShowAddModal(false)
    setNewKurir({ name: '', phone: '', password: '', plate: '', brand: '' })
    useStore.getState().toast('Kurir ditambahkan', 'success')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
              placeholder="Cari kurir..."
            />
          </div>
          <div className="flex gap-2">
            <Select value={filterOnline} onChange={(e) => setFilterOnline(e.target.value)} className="py-2 text-sm">
              <option value="all">Semua Status</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </Select>
            <Select value={filterBattery} onChange={(e) => setFilterBattery(e.target.value)} className="py-2 text-sm">
              <option value="all">Semua Baterai</option>
              <option value="low">Low Battery</option>
            </Select>
          </div>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowAddModal(true)}>
          <UserPlus className="w-4 h-4" />
          Tambah Kurir
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Truck className="w-8 h-8 text-text-tertiary" />} title="Tidak ada kurir" />
      ) : (
        <div className="space-y-2">
          {filtered.map((k) => (
            <div key={k.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${k.online ? 'bg-success-subtle text-success' : 'bg-bg-subtle text-text-tertiary'}`}>
                    {k.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-text-primary">{k.name}</p>
                      <span className={`w-2 h-2 rounded-full ${k.online ? 'bg-success' : 'bg-bg-muted'}`} />
                    </div>
                    <p className="text-xs text-text-tertiary">{k.phone} - {k.plate} - {k.brand}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    {getBatteryIcon(k.battery)}
                    <span className={`text-sm font-bold ${getBatteryColor(k.battery)}`}>{k.battery}%</span>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-text-tertiary">Order bulan ini</p>
                    <p className="text-sm font-bold text-text-primary">{k.ordersToday || 0}</p>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-text-tertiary">Rating</p>
                    <p className="text-sm font-bold text-text-primary">{k.rating || '—'}</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border">
                <Button variant="ghost" size="xs" onClick={() => useStore.getState().toast(`Detail ${k.name}`, 'info')}>
                  <Eye className="w-3.5 h-3.5" />
                  Detail
                </Button>
                {k.online && (
                  <Button variant="danger" size="xs" onClick={() => adminForceOffline(k.id)}>
                    <PowerOff className="w-3.5 h-3.5" />
                    Force Offline
                  </Button>
                )}
                <Button variant="ghost" size="xs" onClick={() => useStore.getState().toast(`Reset password ${k.name}`, 'info')}>
                  <Key className="w-3.5 h-3.5" />
                  Reset PW
                </Button>
                <Button variant="ghost" size="xs" className="text-danger" onClick={() => useStore.getState().toast(`Deactivate ${k.name}`, 'info')}>
                  <UserX className="w-3.5 h-3.5" />
                  Deactivate
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-elevated rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-text-primary">Tambah Kurir</h3>
              <button onClick={() => setShowAddModal(false)} className="text-text-tertiary hover:text-text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <Input label="Nama" value={newKurir.name} onChange={(e) => setNewKurir({ ...newKurir, name: e.target.value })} placeholder="Nama lengkap" />
              <Input label="No. HP" value={newKurir.phone} onChange={(e) => setNewKurir({ ...newKurir, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
              <Input label="Password" type="password" value={newKurir.password} onChange={(e) => setNewKurir({ ...newKurir, password: e.target.value })} placeholder="Password" />
              <Input label="Plat Motor" value={newKurir.plate} onChange={(e) => setNewKurir({ ...newKurir, plate: e.target.value })} placeholder="KT 1234 AB" />
              <Input label="Merek Motor" value={newKurir.brand} onChange={(e) => setNewKurir({ ...newKurir, brand: e.target.value })} placeholder="Volta EV-200" />
              <div className="flex gap-2 pt-2">
                <Button variant="primary" size="sm" className="flex-1" onClick={handleAddKurir}>Simpan</Button>
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => setShowAddModal(false)}>Batal</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
