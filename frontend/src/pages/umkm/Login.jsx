import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'
import { Store, Lock, Eye, EyeOff } from 'lucide-react'

export default function UmkmLogin() {
  const { umkmLogin } = useStore()
  const [phone, setPhone] = useState('081234567890')
  const [password, setPassword] = useState('password')
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-accent-subtle rounded-full flex items-center justify-center mx-auto mb-4">
            <Store className="w-7 h-7 text-accent" />
          </div>
          <h1 className="text-xl font-semibold text-text-primary">UMKM EcoKurir</h1>
          <p className="text-sm text-text-secondary mt-1">Kelola toko dan pesanan Anda</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-base text-text-primary">Masuk ke Toko Anda</h2>
          <Input
            label="Nomor Telepon"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08xx-xxxx-xxxx"
          />
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-text-tertiary hover:text-text-secondary transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={umkmLogin}
          >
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
