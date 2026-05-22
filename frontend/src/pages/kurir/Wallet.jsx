import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Input, Select } from '../../ui/Input'
import { Wallet, ArrowUpRight, ArrowDownLeft, Landmark, X } from 'lucide-react'
import { clsx } from 'clsx'

const formatRelative = (iso) => {
  const now = new Date()
  const date = new Date(iso)
  const diff = Math.floor((now - date) / 1000)
  if (diff < 60) return 'Baru saja'
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`
  if (diff < 604800) return `${Math.floor(diff / 86400)} hari lalu`
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function KurirWallet() {
  const { kurir, kurirWithdraw } = useStore()
  const [showWithdraw, setShowWithdraw] = useState(false)
  const [amount, setAmount] = useState('')
  const [bankName, setBankName] = useState('')
  const [bankAccount, setBankAccount] = useState('')
  const [accountHolder, setAccountHolder] = useState('')

  const handleWithdraw = () => {
    const val = parseInt(amount)
    if (!val || val < 50000) {
      useStore.getState().toast('Minimum penarikan Rp 50.000', 'error')
      return
    }
    if (!bankName.trim() || !bankAccount.trim() || !accountHolder.trim()) {
      useStore.getState().toast('Lengkapi data rekening', 'error')
      return
    }
    kurirWithdraw(val)
    setShowWithdraw(false)
    setAmount('')
    setBankName('')
    setBankAccount('')
    setAccountHolder('')
  }

  return (
    <div className="space-y-4">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-text-primary">Dompet</h1>
      </div>

      <div className="px-4 space-y-4 pb-4">
        {/* Balance Card */}
        <div className="bg-accent rounded-xl p-5 text-white">
          <p className="text-sm text-white/80 mb-1">Saldo Tersedia</p>
          <p className="text-3xl font-bold">Rp {kurir.balance.toLocaleString('id-ID')}</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4 bg-white/20 text-white hover:bg-white/30 border-0"
            onClick={() => setShowWithdraw(true)}
          >
            <ArrowUpRight className="w-4 h-4" />
            Tarik Saldo
          </Button>
        </div>

        {/* Transaction History */}
        <div>
          <h2 className="text-sm font-semibold text-text-primary mb-3">Riwayat Transaksi</h2>
          {kurir.transactions.length === 0 ? (
            <EmptyState
              icon={<Wallet className="w-8 h-8 text-text-tertiary" />}
              title="Belum ada transaksi"
              description="Transaksi akan muncul setelah Anda menyelesaikan orderan"
            />
          ) : (
            <div className="space-y-2">
              {kurir.transactions.map((tx) => {
                const isCredit = tx.type === 'credit'
                return (
                  <div key={tx.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 flex items-center gap-3">
                    <div className={clsx(
                      'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                      isCredit ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'
                    )}>
                      {isCredit ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate">{tx.desc}</p>
                      <p className="text-xs text-text-tertiary mt-0.5">{formatRelative(tx.created_at)}</p>
                    </div>
                    <p className={clsx(
                      'text-sm font-semibold flex-shrink-0',
                      isCredit ? 'text-success' : 'text-danger'
                    )}>
                      {isCredit ? '+' : '-'}Rp {tx.amount.toLocaleString('id-ID')}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Withdraw Modal */}
      {showWithdraw && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center">
          <div className="bg-bg-elevated rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-semibold text-text-primary">Tarik Saldo</h2>
              <button onClick={() => setShowWithdraw(false)} className="p-1.5 hover:bg-bg-subtle rounded-lg transition-colors">
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            <div className="space-y-4">
              <Input
                label="Jumlah Penarikan"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Minimum Rp 50.000"
              />

              <Select
                label="Nama Bank"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
              >
                <option value="">Pilih bank</option>
                <option value="BCA">BCA</option>
                <option value="BRI">BRI</option>
                <option value="Mandiri">Mandiri</option>
                <option value="BNI">BNI</option>
                <option value="BSI">BSI</option>
              </Select>

              <Input
                label="Nomor Rekening"
                type="text"
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                placeholder="Masukkan nomor rekening"
              />

              <Input
                label="Nama Pemilik Rekening"
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                placeholder="Sesuai dengan rekening"
              />
            </div>

            <Button variant="primary" size="lg" className="w-full" onClick={handleWithdraw}>
              <Landmark className="w-4 h-4" />
              Tarik Saldo
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
