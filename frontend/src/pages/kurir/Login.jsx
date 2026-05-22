import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'
import { Bike, Lock, Eye, EyeOff } from 'lucide-react'

export default function KurirLogin() {
  const { kurirLogin } = useStore()
  const [phone, setPhone] = useState('081234567890')
  const [password, setPassword] = useState('password')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = () => {
    if (!phone.trim() || !password.trim()) {
      setError('Nomor telepon dan password wajib diisi')
      return
    }
    const success = kurirLogin(phone, password)
    if (!success) {
      setError('Login gagal. Periksa kembali data Anda.')
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-accent-subtle rounded-full flex items-center justify-center mx-auto mb-4">
            <Bike className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-xl font-semibold text-text-primary">Kurir EcoKurir</h1>
          <p className="text-sm text-text-tertiary mt-1">Masuk untuk mulai bekerja</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-6 space-y-4">
          {error && (
            <div className="bg-danger-subtle text-danger text-xs font-medium px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          <Input
            label="Nomor Telepon"
            value={phone}
            onChange={(e) => { setPhone(e.target.value); setError('') }}
            placeholder="081234567890"
            type="tel"
          />

          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError('') }}
              placeholder="Masukkan password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-8 text-text-tertiary hover:text-text-secondary transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <Button variant="primary" size="lg" className="w-full" onClick={handleLogin}>
            <Lock className="w-4 h-4" />
            Masuk
          </Button>
        </div>

        <p className="text-xs text-text-tertiary text-center mt-6">
          Demo: klik "Masuk" untuk langsung login
        </p>
      </div>
    </div>
  )
}
