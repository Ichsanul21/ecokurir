import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Select } from '../../ui/Input'
import { DollarSign, TrendingUp, TrendingDown, Wallet, Truck, ArrowRightLeft, Download } from 'lucide-react'

const formatTime = (iso) => {
  const date = new Date(iso)
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function AdminFinance() {
  const { customer, umkm, kurir } = useStore()
  const [filterType, setFilterType] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const customerTx = customer.transactions || []
  const umkmTx = umkm.transactions || []
  const kurirTx = kurir.transactions || []

  const allTx = [
    ...customerTx.map((t) => ({ ...t, source: 'customer' })),
    ...umkmTx.map((t) => ({ ...t, source: 'umkm' })),
    ...kurirTx.map((t) => ({ ...t, source: 'kurir' })),
  ].sort((a, b) => b.id - a.id)

  const ongkirMasuk = umkmTx.filter((t) => t.type === 'debit' && t.desc.includes('Ongkir')).reduce((s, t) => s + t.amount, 0)
  const totalDitarik = kurirTx.filter((t) => t.type === 'debit' && t.desc.includes('Penarikan')).reduce((s, t) => s + t.amount, 0)
  const codCollected = customer.orders?.filter((o) => o.payment_method === 'customer_cod' && o.status === 'delivered').reduce((s, o) => s + o.grand_total, 0) || 0
  const payoutKurir = kurirTx.filter((t) => t.type === 'credit' && t.desc.includes('Order')).reduce((s, t) => s + t.amount, 0)
  const selisih = ongkirMasuk - payoutKurir

  const filtered = allTx.filter((t) => {
    if (filterType !== 'all' && t.source !== filterType) return false
    if (dateFrom) {
      const d = new Date(t.created_at)
      if (d < new Date(dateFrom)) return false
    }
    if (dateTo) {
      const d = new Date(t.created_at)
      if (d > new Date(dateTo + 'T23:59:59')) return false
    }
    return true
  })

  const sourceBadge = (source) => {
    const styles = {
      customer: 'bg-info-subtle text-info',
      umkm: 'bg-success-subtle text-success',
      kurir: 'bg-warning-subtle text-warning',
    }
    return <span className={`px-2 py-0.5 rounded text-2xs font-bold uppercase ${styles[source]}`}>{source}</span>
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-success-subtle rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-success" />
            </div>
          </div>
          <p className="text-lg font-bold text-text-primary">Rp {ongkirMasuk.toLocaleString('id-ID')}</p>
          <p className="text-xs text-text-tertiary">Ongkir Masuk</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-info-subtle rounded-lg flex items-center justify-center">
              <Wallet className="w-4 h-4 text-info" />
            </div>
          </div>
          <p className="text-lg font-bold text-text-primary">Rp {totalDitarik.toLocaleString('id-ID')}</p>
          <p className="text-xs text-text-tertiary">Saldo Ditarik</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-warning-subtle rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-warning" />
            </div>
          </div>
          <p className="text-lg font-bold text-text-primary">Rp {codCollected.toLocaleString('id-ID')}</p>
          <p className="text-xs text-text-tertiary">COD Collected</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-danger-subtle rounded-lg flex items-center justify-center">
              <Truck className="w-4 h-4 text-danger" />
            </div>
          </div>
          <p className="text-lg font-bold text-text-primary">Rp {payoutKurir.toLocaleString('id-ID')}</p>
          <p className="text-xs text-text-tertiary">Payout Kurir</p>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-bg-subtle rounded-lg flex items-center justify-center">
              <ArrowRightLeft className="w-4 h-4 text-text-secondary" />
            </div>
          </div>
          <p className={`text-lg font-bold ${selisih >= 0 ? 'text-success' : 'text-danger'}`}>Rp {selisih.toLocaleString('id-ID')}</p>
          <p className="text-xs text-text-tertiary">Selisih</p>
        </div>
      </div>

      <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex gap-2 flex-1">
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10" />
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10" />
          </div>
          <Select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="py-2 text-sm">
            <option value="all">Semua Tipe</option>
            <option value="customer">Customer</option>
            <option value="umkm">UMKM</option>
            <option value="kurir">Kurir</option>
          </Select>
          <Button variant="outline" size="sm" onClick={() => useStore.getState().toast('Export CSV (placeholder)', 'info')}>
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={<DollarSign className="w-8 h-8 text-text-tertiary" />} title="Tidak ada transaksi" />
        ) : (
          <div className="space-y-2">
            {filtered.slice(0, 50).map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  {sourceBadge(t.source)}
                  <div>
                    <p className="text-sm font-medium text-text-primary">{t.desc}</p>
                    <p className="text-xs text-text-tertiary">{t.ref}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${t.type === 'credit' ? 'text-success' : 'text-danger'}`}>
                    {t.type === 'credit' ? '+' : '-'}Rp {t.amount.toLocaleString('id-ID')}
                  </p>
                  <p className="text-xs text-text-tertiary">{formatTime(t.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
