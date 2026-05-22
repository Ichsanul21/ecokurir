import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { MapPin, Plus, Edit2, Trash2, Star, X, ChevronDown, Check } from 'lucide-react'
import { clsx } from 'clsx'

const labelOptions = ['Rumah', 'Kantor', 'Toko', 'Keluarga', 'Lainnya']

const zoneColors = {
  zona_a: 'bg-success-subtle text-success',
  zona_b: 'bg-info-subtle text-info',
  zona_c: 'bg-warning-subtle text-warning',
  zona_d: 'bg-accent-subtle text-accent',
  eksternal_close: 'bg-bg-subtle text-text-secondary',
  eksternal_far: 'bg-danger-subtle text-danger',
}

function detectZone(address) {
  const lower = address.toLowerCase()
  if (lower.includes('juanda') || lower.includes('sungai pinang')) return 'zona_a'
  if (lower.includes('soeharto') || lower.includes('bukit')) return 'zona_b'
  if (lower.includes('madura') || lower.includes('hasan')) return 'zona_c'
  if (lower.includes('terasar')) return 'zona_d'
  return 'zona_a'
}

export default function CustomerAddresses() {
  const { customer, addAddress, updateAddress, deleteAddress, setDefaultAddress } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ label: 'Rumah', address: '', isDefault: false })
  const [showLabelDropdown, setShowLabelDropdown] = useState(false)

  const addresses = customer.addresses || []
  const maxReached = addresses.length >= 10

  const openAdd = () => {
    setForm({ label: 'Rumah', address: '', isDefault: addresses.length === 0 })
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (addr) => {
    setForm({ label: addr.label, address: addr.address, isDefault: addr.isDefault })
    setEditingId(addr.id)
    setShowForm(true)
  }

  const handleSave = () => {
    if (!form.address.trim()) return
    const zone = detectZone(form.address)
    if (editingId) {
      updateAddress(editingId, { ...form, zone })
    } else {
      addAddress({ ...form, zone, lat: -0.4982, lng: 117.1456 })
    }
    setShowForm(false)
    setEditingId(null)
  }

  const handleDelete = (id) => {
    deleteAddress(id)
  }

  const handleSetDefault = (id) => {
    setDefaultAddress(id)
  }

  return (
    <div className="min-h-screen bg-bg pb-20">
      <div className="bg-bg-elevated border-b border-border px-4 py-4 flex justify-between items-center">
        <h1 className="text-lg font-semibold text-text-primary">Alamat Tersimpan</h1>
        {!maxReached && (
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 bg-accent-subtle text-accent hover:bg-accent hover:text-white px-3 py-2 rounded-lg text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah
          </button>
        )}
      </div>

      <div className="px-4 py-4 space-y-3">
        {addresses.map((addr) => (
          <div key={addr.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
            <div className="flex items-start gap-3">
              <div className={clsx(
                'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                addr.isDefault ? 'bg-accent-subtle' : 'bg-bg-subtle'
              )}>
                <MapPin className={clsx('w-5 h-5', addr.isDefault ? 'text-accent' : 'text-text-tertiary')} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-text-primary">{addr.label}</span>
                  {addr.isDefault && (
                    <span className="text-[10px] px-2 py-0.5 bg-accent text-white rounded-full font-semibold">Default</span>
                  )}
                </div>
                <p className="text-sm text-text-secondary mt-1 leading-relaxed">{addr.address}</p>
                <span className={clsx('text-[10px] px-2 py-0.5 rounded-full font-semibold mt-2 inline-block', zoneColors[addr.zone] || 'bg-bg-subtle text-text-tertiary')}>
                  {addr.zone?.replace('_', ' ')}
                </span>
              </div>
            </div>
            <div className="flex gap-2 mt-3 pt-3 border-t border-border">
              {!addr.isDefault && (
                <button
                  onClick={() => handleSetDefault(addr.id)}
                  className="flex items-center gap-1.5 text-xs text-accent font-semibold hover:bg-accent-subtle px-2 py-1 rounded-lg transition"
                >
                  <Star className="w-3.5 h-3.5" />
                  Jadikan Default
                </button>
              )}
              <div className="flex-1" />
              <button
                onClick={() => openEdit(addr)}
                className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary px-2 py-1 rounded-lg transition"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                onClick={() => handleDelete(addr.id)}
                className="flex items-center gap-1.5 text-xs text-danger hover:bg-danger-subtle px-2 py-1 rounded-lg transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
            </div>
          </div>
        ))}

        {addresses.length === 0 && (
          <EmptyState
            icon={<MapPin className="w-7 h-7" />}
            title="Belum ada alamat tersimpan"
            description="Tambahkan alamat untuk memudahkan pemesanan"
            actionText="Tambah Alamat"
            onAction={openAdd}
          />
        )}

        {maxReached && (
          <div className="bg-warning-subtle border border-warning/20 rounded-xl p-3 text-center">
            <p className="text-xs text-warning font-semibold">Maksimal 10 alamat tercapai</p>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center">
          <div className="bg-bg-elevated w-full max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-bg-elevated border-b border-border px-4 py-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-text-primary">{editingId ? 'Edit Alamat' : 'Tambah Alamat Baru'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-bg-subtle rounded-lg transition">
                <X className="w-5 h-5 text-text-tertiary" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Label</label>
                <div className="relative">
                  <button
                    onClick={() => setShowLabelDropdown(!showLabelDropdown)}
                    className="w-full flex items-center justify-between bg-bg-subtle border border-border rounded-lg px-4 py-3 text-sm text-left hover:border-border-hover transition"
                  >
                    <span>{form.label}</span>
                    <ChevronDown className="w-4 h-4 text-text-tertiary" />
                  </button>
                  {showLabelDropdown && (
                    <div className="absolute top-full left-0 right-0 bg-bg-elevated border border-border rounded-lg shadow-lg mt-1 z-10 overflow-hidden">
                      {labelOptions.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => { setForm({ ...form, label: opt }); setShowLabelDropdown(false) }}
                          className={clsx(
                            'w-full px-4 py-2.5 text-sm text-left hover:bg-bg-subtle transition flex items-center justify-between',
                            form.label === opt && 'text-accent font-semibold'
                          )}
                        >
                          {opt}
                          {form.label === opt && <Check className="w-4 h-4" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Alamat Lengkap</label>
                <textarea
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  rows={3}
                  className="w-full bg-bg-subtle border border-border rounded-lg px-4 py-3 text-sm text-text-primary placeholder:text-text-tertiary outline-none focus:border-accent focus:ring-1 focus:ring-accent/10 transition resize-none"
                  placeholder="Jl. Contoh No. 123, Kelurahan, Kecamatan"
                />
              </div>

              {form.address.trim() && (
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1.5">Zona Terdeteksi</label>
                  <div className={clsx('inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold', zoneColors[detectZone(form.address)] || 'bg-bg-subtle text-text-tertiary')}>
                    <MapPin className="w-4 h-4" />
                    {detectZone(form.address).replace('_', ' ')}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between bg-bg-subtle rounded-lg p-3">
                <div>
                  <p className="text-sm font-semibold text-text-primary">Jadikan Alamat Default</p>
                  <p className="text-xs text-text-tertiary">Akan digunakan saat checkout</p>
                </div>
                <button
                  onClick={() => setForm({ ...form, isDefault: !form.isDefault })}
                  className={clsx(
                    'w-12 h-7 rounded-full transition-all relative',
                    form.isDefault ? 'bg-accent' : 'bg-bg-muted'
                  )}
                >
                  <div className={clsx(
                    'absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-all',
                    form.isDefault ? 'left-5' : 'left-0.5'
                  )} />
                </button>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleSave}
                disabled={!form.address.trim()}
              >
                {editingId ? 'Simpan Perubahan' : 'Tambah Alamat'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
