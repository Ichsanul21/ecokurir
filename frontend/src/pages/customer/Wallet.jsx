import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Wallet, ArrowUpRight, ArrowDownLeft, Plus } from 'lucide-react'

function getRelativeTime(isoString) {
  if (!isoString) return 'Baru saja'
  const now = new Date()
  const then = new Date(isoString)
  const diffMs = now - then
  const diffSec = Math.floor(diffMs / 1000)
  if (diffSec < 60) return 'Baru saja'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m lalu`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}j lalu`
  const diffDay = Math.floor(diffHr / 24)
  return `${diffDay} hari lalu`
}

export default function CustomerWallet() {
  const { customer, openTopup } = useStore()

  return (
    <div className="min-h-screen bg-bg pb-20">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <h1 className="text-lg font-semibold text-text-primary">Saldo Saya</h1>
      </div>

      <div className="px-4 py-5 space-y-5">
        <div className="bg-accent rounded-xl p-5 text-white">
          <div className="flex items-center gap-2 mb-3">
            <Wallet className="w-5 h-5 opacity-80" />
            <p className="text-sm opacity-80">Saldo Tersedia</p>
          </div>
          <h2 className="text-3xl font-bold mb-5">Rp {customer.balance.toLocaleString('id-ID')}</h2>
          <button
            onClick={() => openTopup('customer')}
            className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2.5 rounded-lg text-sm font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            Top Up Saldo
          </button>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold text-text-primary">Mutasi Saldo</h3>
          </div>
          {customer.transactions.length === 0 ? (
            <EmptyState icon={<Wallet className="w-7 h-7" />} title="Belum ada transaksi" />
          ) : (
            <div className="divide-y divide-border">
              {customer.transactions.map((tx) => (
                <div key={tx.id} className="p-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      tx.type === 'credit' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'
                    }`}>
                      {tx.type === 'credit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text-primary">{tx.desc}</p>
                      <p className="text-xs text-text-tertiary">{getRelativeTime(tx.created_at)}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${tx.type === 'credit' ? 'text-success' : 'text-danger'}`}>
                    {tx.type === 'credit' ? '+' : '-'} Rp {tx.amount.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
