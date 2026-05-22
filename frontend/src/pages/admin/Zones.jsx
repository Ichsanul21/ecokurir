import { useState } from 'react'
import { useStore, ZONE_RATES } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Input } from '../../ui/Input'
import { MapPin, Edit, ToggleLeft, ToggleRight, X } from 'lucide-react'

export default function AdminZones() {
  const [zones, setZones] = useState(
    Object.entries(ZONE_RATES).map(([code, rate], i) => ({
      code,
      name: code.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      rate,
      is_active: code !== 'eksternal_far',
    }))
  )
  const [editZone, setEditZone] = useState(null)

  const toggleActive = (code) => {
    setZones(zones.map((z) => z.code === code ? { ...z, is_active: !z.is_active } : z))
    useStore.getState().toast(`Zone ${code} ${zones.find((z) => z.code === code)?.is_active ? 'dinonaktifkan' : 'diaktifkan'}`, 'info')
  }

  return (
    <div className="space-y-4">
      <div className="bg-bg-elevated rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-3 bg-text-primary text-white text-xs font-bold uppercase tracking-wider">
          <div className="col-span-2">Kode</div>
          <div className="col-span-3">Nama Zona</div>
          <div className="col-span-2">Flat Rate</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-3">Aksi</div>
        </div>

        {zones.length === 0 ? (
          <EmptyState icon={<MapPin className="w-8 h-8 text-text-tertiary" />} title="Tidak ada zona" />
        ) : (
          <div className="divide-y divide-border">
            {zones.map((z) => (
              <div key={z.code} className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 px-4 py-3 items-center">
                <div className="sm:col-span-2">
                  <p className="text-xs text-text-tertiary sm:hidden">Kode</p>
                  <p className="font-mono text-sm font-bold text-text-primary">{z.code}</p>
                </div>
                <div className="sm:col-span-3">
                  <p className="text-xs text-text-tertiary sm:hidden">Nama</p>
                  <p className="text-sm text-text-primary">{z.name}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-text-tertiary sm:hidden">Rate</p>
                  <p className="text-sm font-bold text-text-primary">Rp {z.rate.toLocaleString('id-ID')}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-text-tertiary sm:hidden">Status</p>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${z.is_active ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                    {z.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="sm:col-span-3 flex gap-2">
                  <Button variant="ghost" size="xs" onClick={() => setEditZone(z)}>
                    <Edit className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => toggleActive(z.code)}>
                    {z.is_active ? <ToggleRight className="w-4 h-4 text-success" /> : <ToggleLeft className="w-4 h-4 text-text-tertiary" />}
                    {z.is_active ? 'Nonaktif' : 'Aktif'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editZone && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-elevated rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-text-primary">Edit Zona</h3>
              <button onClick={() => setEditZone(null)} className="text-text-tertiary hover:text-text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Kode Zona</label>
                <input
                  value={editZone.code}
                  disabled
                  className="w-full px-4 py-3 rounded-lg border border-border bg-bg-subtle text-text-tertiary"
                />
              </div>
              <Input label="Nama Zona" value={editZone.name} onChange={(e) => setEditZone({ ...editZone, name: e.target.value })} />
              <Input label="Flat Rate (Rp)" type="number" value={editZone.rate} onChange={(e) => setEditZone({ ...editZone, rate: parseInt(e.target.value) })} />
              <div className="flex gap-2 pt-2">
                <Button variant="primary" size="sm" className="flex-1" onClick={() => {
                  setZones(zones.map((z) => z.code === editZone.code ? editZone : z))
                  setEditZone(null)
                  useStore.getState().toast('Zona diperbarui', 'success')
                }}>Simpan</Button>
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => setEditZone(null)}>Batal</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
