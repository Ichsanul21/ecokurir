import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'
import { User, Mail, Phone, Lock, LogOut, MapPin, ChevronRight, Bell, Shield } from 'lucide-react'

export default function CustomerProfile() {
  const { customer, customerLogout, updateCustomerProfile, customerSetTab } = useStore()
  const [name, setName] = useState(customer.name)
  const [email, setEmail] = useState(customer.email)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const unreadNotifs = (customer.notifications || []).filter((n) => !n.read).length

  const handleSave = () => {
    updateCustomerProfile({ name, email })
  }

  return (
    <div className="min-h-screen bg-bg pb-20">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-text-primary">Profil Saya</h1>
      </div>

      <div className="px-4 py-5 space-y-4">
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5 flex flex-col items-center">
          <div className="w-20 h-20 bg-accent-subtle rounded-full flex items-center justify-center text-accent text-2xl font-bold mb-3">
            {customer.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-lg font-semibold text-text-primary">{customer.name}</h2>
          <p className="text-sm text-text-tertiary">{customer.phone}</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 space-y-4">
          <h3 className="text-sm font-semibold text-text-primary">Informasi Pribadi</h3>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <Input
              label="Nama"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <Input
              label="No HP"
              value={customer.phone}
              disabled
              className="pl-10 bg-bg-subtle"
            />
          </div>
          <Button variant="outline" size="md" className="w-full">
            <Lock className="w-4 h-4" />
            Ganti Password
          </Button>
          <Button variant="primary" size="md" className="w-full" onClick={handleSave}>
            Simpan Perubahan
          </Button>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm overflow-hidden">
          <button
            onClick={() => customerSetTab('notifications')}
            className="w-full flex items-center justify-between p-4 hover:bg-bg-subtle transition border-b border-border"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-warning-subtle rounded-lg flex items-center justify-center">
                <Bell className="w-5 h-5 text-warning" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-text-primary">Notifikasi</p>
                <p className="text-xs text-text-tertiary">{unreadNotifs > 0 ? `${unreadNotifs} belum dibaca` : 'Semua sudah dibaca'}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-tertiary" />
          </button>
          <button
            onClick={() => customerSetTab('addresses')}
            className="w-full flex items-center justify-between p-4 hover:bg-bg-subtle transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent-subtle rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-accent" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-text-primary">Alamat Tersimpan</p>
                <p className="text-xs text-text-tertiary">{customer.addresses?.length || 0} alamat</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-tertiary" />
          </button>
        </div>

        <button
          onClick={() => setShowLogoutConfirm(true)}
          className="w-full bg-bg-elevated rounded-xl border border-border shadow-sm p-4 flex items-center gap-3 hover:border-danger/30 hover:bg-danger-subtle transition text-left"
        >
          <div className="w-10 h-10 bg-danger-subtle rounded-lg flex items-center justify-center">
            <LogOut className="w-5 h-5 text-danger" />
          </div>
          <div>
            <p className="text-sm font-semibold text-danger">Logout</p>
            <p className="text-xs text-text-tertiary">Keluar dari akun</p>
          </div>
        </button>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-bg-elevated rounded-2xl border border-border shadow-xl w-full max-w-sm p-6">
            <div className="w-12 h-12 bg-danger-subtle rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-danger" />
            </div>
            <h3 className="text-base font-semibold text-text-primary text-center mb-1">Konfirmasi Logout</h3>
            <p className="text-sm text-text-secondary text-center mb-6">Apakah Anda yakin ingin keluar?</p>
            <div className="flex gap-3">
              <Button variant="secondary" size="md" className="flex-1" onClick={() => setShowLogoutConfirm(false)}>
                Batal
              </Button>
              <Button variant="danger" size="md" className="flex-1" onClick={customerLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
