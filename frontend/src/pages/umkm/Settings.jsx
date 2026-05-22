import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { Input, Textarea } from '../../ui/Input'
import { Store, Clock, Phone, Mail, Lock, Image } from 'lucide-react'
import { clsx } from 'clsx'

export default function UmkmSettings() {
  const { umkm, umkmToggleOpen, updateUmkmSettings } = useStore()
  const [description, setDescription] = useState(umkm.description)
  const [email, setEmail] = useState('umkm@ecokurir.com')
  const [openTime, setOpenTime] = useState(umkm.operatingHours?.open || '08:00')
  const [closeTime, setCloseTime] = useState(umkm.operatingHours?.close || '22:00')
  const [password, setPassword] = useState('')

  const handleSave = () => {
    updateUmkmSettings({
      description,
      email,
      operatingHours: { open: openTime, close: closeTime },
    })
  }

  return (
    <div className="space-y-0">
      <div className="bg-bg-elevated border-b border-border px-4 lg:px-6 py-4">
        <h1 className="text-lg font-semibold">Pengaturan</h1>
      </div>

      <div className="p-4 lg:p-6 space-y-5">
        {/* Profile Section */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-accent" />
            <h3 className="font-semibold text-sm text-text-primary">Profil Toko</h3>
          </div>

          {/* Cover Photo Placeholder */}
          <div className="w-full h-28 bg-bg-subtle rounded-xl flex items-center justify-center border border-dashed border-border">
            <div className="text-center">
              <Image className="w-6 h-6 text-text-tertiary mx-auto mb-1" />
              <p className="text-xs text-text-tertiary">Cover Foto</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Nama Toko</label>
            <input
              value={umkm.name}
              readOnly
              className="w-full px-4 py-3 rounded-lg border border-border bg-bg-subtle text-text-primary text-sm"
            />
          </div>

          <Textarea
            label="Deskripsi"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Deskripsi toko Anda"
            rows={3}
          />
        </div>

        {/* Operating Hours */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-accent" />
            <h3 className="font-semibold text-sm text-text-primary">Jam Operasional</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Buka" type="time" value={openTime} onChange={(e) => setOpenTime(e.target.value)} />
            <Input label="Tutup" type="time" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} />
          </div>
        </div>

        {/* Store Toggle */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Store className="w-5 h-5 text-accent" />
              <div>
                <p className="font-semibold text-sm text-text-primary">Status Toko</p>
                <p className="text-xs text-text-tertiary">Buka atau tutup toko secara manual</p>
              </div>
            </div>
            <button
              onClick={umkmToggleOpen}
              className={clsx(
                'relative w-12 h-7 rounded-full transition-colors duration-300 ease-out',
                umkm.isOpen ? 'bg-accent' : 'bg-bg-muted'
              )}
              role="switch"
              aria-checked={umkm.isOpen}
            >
              <span
                className={clsx(
                  'absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ease-out',
                  umkm.isOpen ? 'translate-x-5' : 'translate-x-0'
                )}
              />
            </button>
          </div>
          <p className={clsx(
            'text-xs font-semibold mt-3',
            umkm.isOpen ? 'text-success' : 'text-danger'
          )}>
            {umkm.isOpen ? 'Toko sedang buka' : 'Toko sedang tutup'}
          </p>
        </div>

        {/* Contact */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Phone className="w-5 h-5 text-accent" />
            <h3 className="font-semibold text-sm text-text-primary">Kontak</h3>
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Telepon</label>
            <input
              value={umkm.phone}
              readOnly
              className="w-full px-4 py-3 rounded-lg border border-border bg-bg-subtle text-text-primary text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-text-tertiary" />
            <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@toko.com" />
          </div>
        </div>

        {/* Change Password */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-accent" />
            <h3 className="font-semibold text-sm text-text-primary">Ubah Password</h3>
          </div>
          <Input
            label="Password Baru"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password baru"
          />
        </div>

        {/* Save Button */}
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={handleSave}
        >
          Simpan Pengaturan
        </Button>
      </div>
    </div>
  )
}
