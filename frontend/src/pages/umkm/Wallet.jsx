import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Wallet, ArrowUpRight, ArrowDownLeft, Plus } from 'lucide-react'

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function UmkmWallet() {
  const { umkm, openTopup } = useStore()

  return (
    <div className="space-y-0">
      <div className="bg-bg-elevated border-b border-border px-4 lg:px-6 py-4">
        <h1 className="text-lg font-semibold">Dompet</h1>
      </div>

      <div className="p-4 lg:p-6 space-y-5">
        {/* Balance Card */}
        <div className="bg-accent rounded-xl p-5 text-white">
          <div className="flex items-center gap-2 mb-3">
            <Wallet className="w-5 h-5 opacity-80" />
            <p className="text-sm opacity-80">Saldo UMKM</p>
          </div>
          <h2 className="text-2xl font-semibold mb-4">Rp {umkm.balance.toLocaleString('id-ID')}</h2>
          <Button
            variant="secondary"
            size="md"
            className="bg-white text-accent hover:bg-white/90 font-semibold"
            onClick={() => openTopup('umkm')}
          >
            <Plus className="w-4 h-4" />
            Top Up Saldo
          </Button>
        </div>

        {/* Transactions */}
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h3 className="font-semibold text-sm text-text-primary">Mutasi Saldo</h3>
          </div>
          {umkm.transactions.length === 0 ? (
            <EmptyState
              icon={<Wallet className="w-8 h-8 text-text-tertiary" />}
              title="Belum ada transaksi"
              description="Transaksi akan muncul di sini"
            />
          ) : (
            <div className="divide-y divide-border">
              {umkm.transactions.map((tx) => (
                <div key={tx.id} className="px-5 py-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      tx.type === 'credit' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'
                    }`}>
                      {tx.type === 'credit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-text-primary">{tx.desc}</p>
                      <p className="text-xs text-text-tertiary">{formatDate(tx.created_at)}</p>
                    </div>
                  </div>
                  <span className={`font-semibold text-sm ${tx.type === 'credit' ? 'text-success' : 'text-danger'}`}>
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
