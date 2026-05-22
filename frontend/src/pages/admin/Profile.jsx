import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { User, Mail, Shield, Lock, LogOut, Edit2, Smartphone } from 'lucide-react'

export default function AdminProfile() {
  const { admin, adminLogout } = useStore()
  const [editName, setEditName] = useState(false)
  const [editEmail, setEditEmail] = useState(false)
  const [nameInput, setNameInput] = useState('Admin EcoKurir')
  const [emailInput, setEmailInput] = useState('admin@ecokurir.com')

  const handleSaveName = () => {
    if (nameInput.trim()) {
      useStore.getState().toast('Nama diperbarui', 'success')
    }
    setEditName(false)
  }

  const handleSaveEmail = () => {
    if (emailInput.trim()) {
      useStore.getState().toast('Email diperbarui', 'success')
    }
    setEditEmail(false)
  }

  const handleLogout = () => {
    if (window.confirm('Yakin ingin logout?')) {
      adminLogout()
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-text-primary text-white p-4 rounded-xl">
        <h1 className="font-bold text-base">Profil Admin</h1>
      </div>

      <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-5">
        <div className="flex flex-col items-center mb-5">
          <div className="w-20 h-20 rounded-full bg-accent text-white flex items-center justify-center text-3xl font-bold mb-3">
            {nameInput.charAt(0)}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-text-secondary">Nama</label>
              {!editName && (
                <button onClick={() => setEditName(true)} className="text-xs text-accent font-medium flex items-center gap-1">
                  <Edit2 className="w-3 h-3" /> Edit
                </button>
              )}
            </div>
            {editName ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
                  autoFocus
                />
                <Button variant="primary" size="xs" onClick={handleSaveName}>Simpan</Button>
                <Button variant="ghost" size="xs" onClick={() => { setEditName(false); setNameInput('Admin EcoKurir') }}>Batal</Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm">
                <User className="w-4 h-4 text-text-tertiary" />
                <span className="font-medium text-text-primary">{nameInput}</span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-text-secondary">Email</label>
              {!editEmail && (
                <button onClick={() => setEditEmail(true)} className="text-xs text-accent font-medium flex items-center gap-1">
                  <Edit2 className="w-3 h-3" /> Edit
                </button>
              )}
            </div>
            {editEmail ? (
              <div className="flex gap-2">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
                  autoFocus
                />
                <Button variant="primary" size="xs" onClick={handleSaveEmail}>Simpan</Button>
                <Button variant="ghost" size="xs" onClick={() => { setEditEmail(false); setEmailInput('admin@ecokurir.com') }}>Batal</Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-text-tertiary" />
                <span className="font-medium text-text-primary">{emailInput}</span>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-text-secondary mb-1 block">Role</label>
            <div className="flex items-center gap-2 text-sm">
              <Shield className="w-4 h-4 text-text-tertiary" />
              <span className="px-2 py-0.5 rounded bg-text-primary text-white text-xs font-bold">Super Admin</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Button variant="outline" size="md" className="w-full" onClick={() => useStore.getState().toast('Fitur ganti password belum tersedia', 'info')}>
          <Lock className="w-4 h-4" />
          Ganti Password
        </Button>
        <Button variant="outline" size="md" className="w-full" onClick={() => useStore.getState().toast('Setup 2FA (placeholder)', 'info')}>
          <Smartphone className="w-4 h-4" />
          Setup 2FA
        </Button>
        <Button variant="danger" size="md" className="w-full" onClick={handleLogout}>
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </div>
  )
}
