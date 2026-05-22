import { useState } from 'react'
import { useStore } from '../store'
import { X, QrCode } from 'lucide-react'
import { Button } from '../ui/Button'
import { Card, CardBody } from '../ui/Card'

const presets = [10000, 25000, 50000, 100000, 250000, 500000]

function formatRp(n) {
  return `Rp ${n.toLocaleString('id-ID')}`
}

export default function TopupModal() {
  const showTopupModal = useStore((s) => s.showTopupModal)
  const topupRole = useStore((s) => s.topupRole)
  const closeTopup = useStore((s) => s.closeTopup)
  const customerTopup = useStore((s) => s.customerTopup)
  const umkmTopup = useStore((s) => s.umkmTopup)

  const [amount, setAmount] = useState('')
  const [selected, setSelected] = useState(null)

  const handlePreset = (val) => {
    setSelected(val)
    setAmount(String(val))
  }

  const handleTopup = () => {
    const num = parseInt(amount, 10)
    if (!num || num <= 0) return
    if (topupRole === 'umkm') {
      umkmTopup(num)
    } else {
      customerTopup(num)
    }
    setAmount('')
    setSelected(null)
  }

  if (!showTopupModal) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={closeTopup}
    >
      <Card
        className="w-full sm:max-w-md rounded-b-none sm:rounded-2xl shadow-lg animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h2 className="text-lg font-bold text-text-primary">Top Up Saldo</h2>
            <p className="text-xs text-text-secondary capitalize">{topupRole} Wallet</p>
          </div>
          <button onClick={closeTopup} className="p-1.5 rounded-lg hover:bg-bg-subtle text-text-tertiary transition-colors">
            <X size={18} />
          </button>
        </div>

        <CardBody>
          <div className="grid grid-cols-3 gap-2 mb-4">
            {presets.map((p) => (
              <button
                key={p}
                onClick={() => handlePreset(p)}
                className={`py-2.5 px-3 rounded-lg text-sm font-semibold border transition-all duration-150 ${
                  selected === p
                    ? 'bg-accent text-white border-accent shadow-sm'
                    : 'bg-bg-subtle text-text-secondary border-border hover:border-accent hover:text-accent'
                }`}
              >
                {formatRp(p)}
              </button>
            ))}
          </div>

          <div className="mb-4">
            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Custom Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setSelected(null) }}
              placeholder="Masukkan nominal"
              className="w-full px-4 py-3 rounded-lg border border-border bg-bg-elevated text-text-primary placeholder:text-text-tertiary outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all"
            />
          </div>

          <div className="flex items-center justify-center py-4 mb-4 bg-bg-subtle rounded-xl border border-border">
            <div className="flex flex-col items-center gap-1.5 text-text-tertiary">
              <QrCode size={40} />
              <span className="text-xs font-medium">QRIS Payment</span>
              <span className="text-2xs">Scan to pay</span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={handleTopup}
            disabled={!amount || parseInt(amount, 10) <= 0}
          >
            Top Up {amount ? formatRp(parseInt(amount, 10)) : ''}
          </Button>
        </CardBody>
      </Card>
    </div>
  )
}
