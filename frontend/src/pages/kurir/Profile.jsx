import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'
import { User, Phone, Bike, Edit2, Check, X, Lock, LogOut } from 'lucide-react'

export default function KurirProfile() {
  const { kurir, updateKurirProfile, kurirLogout } = useStore()
  const [editName, setEditName] = useState(false)
  const [nameInput, setNameInput] = useState(kurir.name)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const handleSaveName = () => {
    if (nameInput.trim()) {
      updateKurirProfile({ name: nameInput.trim() })
    }
    setEditName(false)
  }

  const handleCancelEdit = () => {
    setEditName(false)
    setNameInput(kurir.name)
  }

  const handleLogout = () => {
    if (window.confirm('Yakin ingin logout?')) {
      kurirLogout()
    }
  }

  const handleChangePassword = () => {
    if (!oldPassword.trim() || !newPassword.trim()) {
      useStore.getState().toast('Isi semua field', 'error')
      return
    }
    useStore.getState().toast('Password berhasil diubah', 'success')
    setShowChangePassword(false)
    setOldPassword('')
    setNewPassword('')
  }

  const initial = kurir.name.charAt(0).toUpperCase()

  return (
    <div className="space-y-4">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-text-primary">Profil</h1>
      </div>

      <div className="px-4 space-y-4 pb-4">
        {/* Avatar & Name */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5 flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-accent-subtle text-accent flex items-center justify-center text-2xl font-bold mb-3">
            {initial}
          </div>

          {editName ? (
            <div className="w-full flex gap-2 mb-4">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-border bg-bg-elevated text-text-primary text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
                autoFocus
              />
              <Button variant="primary" size="sm" onClick={handleSaveName}>
                <Check className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleCancelEdit}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <button onClick={() => setEditName(true)} className="flex items-center gap-2 mb-4">
              <h2 className="text-lg font-semibold text-text-primary">{kurir.name}</h2>
              <Edit2 className="w-4 h-4 text-text-tertiary" />
            </button>
          )}

          {/* Info List */}
          <div className="w-full space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-bg-subtle flex items-center justify-center flex-shrink-0">
                <Phone className="w-4 h-4 text-text-tertiary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-text-tertiary">No. HP</p>
                <p className="text-sm font-medium text-text-primary">{kurir.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-bg-subtle flex items-center justify-center flex-shrink-0">
                <Bike className="w-4 h-4 text-text-tertiary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-text-tertiary">Plat Motor</p>
                <p className="text-sm font-medium text-text-primary">{kurir.plate}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-bg-subtle flex items-center justify-center flex-shrink-0">
                <Bike className="w-4 h-4 text-text-tertiary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-text-tertiary">Merek Motor</p>
                <p className="text-sm font-medium text-text-primary">{kurir.brand}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
          <button
            onClick={() => setShowChangePassword(!showChangePassword)}
            className="w-full flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-bg-subtle flex items-center justify-center">
                <Lock className="w-4 h-4 text-text-tertiary" />
              </div>
              <span className="text-sm font-medium text-text-primary">Ganti Password</span>
            </div>
          </button>

          {showChangePassword && (
            <div className="mt-4 pt-4 border-t border-border space-y-3">
              <Input
                label="Password Lama"
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Masukkan password lama"
              />
              <Input
                label="Password Baru"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Masukkan password baru"
              />
              <Button variant="primary" size="md" className="w-full" onClick={handleChangePassword}>
                Simpan Password
              </Button>
            </div>
          )}
        </div>

        {/* Logout */}
        <Button variant="danger" size="md" className="w-full" onClick={handleLogout}>
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </div>
  )
}
