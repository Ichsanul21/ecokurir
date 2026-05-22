import { useState, useEffect, useRef } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'
import { ShoppingBag, ArrowRight, Timer } from 'lucide-react'

export default function CustomerLogin() {
  const { customerLogin } = useStore()
  const [phone, setPhone] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [timer, setTimer] = useState(300)
  const [resendDisabled, setResendDisabled] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)
  const inputRefs = useRef([])

  useEffect(() => {
    if (!otpSent || timer <= 0) return
    const i = setInterval(() => setTimer((t) => t - 1), 1000)
    return () => clearInterval(i)
  }, [otpSent, timer])

  useEffect(() => {
    if (!resendDisabled || resendTimer <= 0) return
    const i = setInterval(() => setResendTimer((t) => t - 1), 1000)
    return () => clearInterval(i)
  }, [resendDisabled, resendTimer])

  const handleSendOtp = () => {
    if (!phone.startsWith('08') || phone.length < 10) return
    setOtpSent(true)
    setTimer(300)
    setResendDisabled(true)
    setResendTimer(60)
    setTimeout(() => inputRefs.current[0]?.focus(), 100)
  }

  const handleOtpChange = (idx, val) => {
    if (!/^\d*$/.test(val)) return
    const next = [...otp]
    next[idx] = val.slice(-1)
    setOtp(next)
    if (val && idx < 5) inputRefs.current[idx + 1]?.focus()
  }

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus()
    }
  }

  const handleResend = () => {
    if (resendDisabled) return
    setTimer(300)
    setResendDisabled(true)
    setResendTimer(60)
    setOtp(['', '', '', '', '', ''])
    setTimeout(() => inputRefs.current[0]?.focus(), 100)
  }

  const handleVerify = () => {
    const code = otp.join('')
    if (code.length !== 6) return
    customerLogin()
  }

  const formatTimer = () => {
    const m = Math.floor(timer / 60)
    const s = timer % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  if (otpSent) {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-accent-subtle rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-7 h-7 text-accent" />
            </div>
            <h1 className="text-2xl font-bold text-text-primary">EcoKurir</h1>
            <p className="text-sm text-text-secondary mt-1">Verifikasi nomor Anda</p>
          </div>

          <div className="bg-bg-elevated rounded-2xl border border-border shadow-sm p-6 space-y-6">
            <div className="text-center">
              <p className="text-sm text-text-secondary">Kode OTP dikirim ke</p>
              <p className="text-sm font-semibold text-text-primary mt-0.5">{phone}</p>
            </div>

            <div className="flex justify-center gap-2">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputRefs.current[idx] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className="w-12 h-14 text-center text-xl font-bold rounded-xl border border-border bg-bg-elevated text-text-primary outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all"
                />
              ))}
            </div>

            <div className="flex items-center justify-center gap-1.5 text-text-tertiary">
              <Timer className="w-4 h-4" />
              <span className="text-sm font-mono">{formatTimer()}</span>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={handleVerify}
              disabled={otp.join('').length !== 6}
            >
              Verifikasi
              <ArrowRight className="w-4 h-4" />
            </Button>

            <div className="text-center">
              <button
                onClick={handleResend}
                disabled={resendDisabled}
                className="text-sm text-accent font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:underline"
              >
                Kirim ulang kode
                {resendDisabled && ` (${resendTimer}s)`}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-accent-subtle rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-7 h-7 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary">EcoKurir</h1>
          <p className="text-sm text-text-secondary mt-1">Pengiriman ramah lingkungan</p>
        </div>

        <div className="bg-bg-elevated rounded-2xl border border-border shadow-sm p-6 space-y-5">
          <h2 className="font-semibold text-text-primary">Masuk</h2>
          <Input
            label="Nomor Telepon"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 13))}
            placeholder="08xxxxxxxxxx"
            type="tel"
          />
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={handleSendOtp}
            disabled={!phone.startsWith('08') || phone.length < 10}
          >
            Kirim OTP
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

        <p className="text-xs text-text-tertiary text-center mt-6">
          Demo: masukkan nomor valid lalu klik Kirim OTP
        </p>
      </div>
    </div>
  )
}
