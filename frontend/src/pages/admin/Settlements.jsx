import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Input, Select } from '../../ui/Input'
import { DollarSign, CheckCircle, Eye, X, Search } from 'lucide-react'

const MOCK_SETTLEMENTS = [
  { id: 1, kurirName: 'Budi', shiftDate: '2026-05-20', expected: 32000, actual: null, difference: null, status: 'pending', notes: '' },
  { id: 2, kurirName: 'Andi', shiftDate: '2026-05-20', expected: 48000, actual: null, difference: null, status: 'pending', notes: '' },
  { id: 3, kurirName: 'Siti', shiftDate: '2026-05-19', expected: 22000, actual: 22000, difference: 0, status: 'matched', notes: 'Sesuai' },
  { id: 4, kurirName: 'Budi', shiftDate: '2026-05-19', expected: 35000, actual: 30000, difference: -5000, status: 'shortage', notes: 'Kurang 5rb' },
  { id: 5, kurirName: 'Andi', shiftDate: '2026-05-18', expected: 40000, actual: 45000, difference: 5000, status: 'overage', notes: 'Lebih 5rb' },
]

const formatDate = (iso) => {
  const date = new Date(iso)
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function AdminSettlements() {
  const [settlements, setSettlements] = useState(MOCK_SETTLEMENTS)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterKurir, setFilterKurir] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedSettlement, setSelectedSettlement] = useState(null)
  const [verifyInput, setVerifyInput] = useState({ amount: '', notes: '' })

  const kurirNames = [...new Set(settlements.map((s) => s.kurirName))]

  const filtered = settlements.filter((s) => {
    if (filterStatus !== 'all' && s.status !== filterStatus) return false
    if (filterKurir !== 'all' && s.kurirName !== filterKurir) return false
    if (search && !s.kurirName.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const statusBadge = (status) => {
    const map = {
      pending: 'bg-warning-subtle text-warning',
      matched: 'bg-success-subtle text-success',
      shortage: 'bg-danger-subtle text-danger',
      overage: 'bg-info-subtle text-info',
    }
    return <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${map[status]}`}>{status}</span>
  }

  const handleVerify = (id) => {
    const actual = parseInt(verifyInput.amount)
    if (!actual || actual <= 0) return
    const settlement = settlements.find((s) => s.id === id)
    const diff = actual - settlement.expected
    const status = diff === 0 ? 'matched' : diff < 0 ? 'shortage' : 'overage'
    setSettlements(settlements.map((s) => s.id === id ? { ...s, actual, difference: diff, status, notes: verifyInput.notes } : s))
    useStore.getState().adminProcessSettlement(settlement.kurirName, actual)
    setSelectedSettlement(null)
    setVerifyInput({ amount: '', notes: '' })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
            placeholder="Cari settlement..."
          />
        </div>
        <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="py-2 text-sm">
          <option value="all">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="matched">Matched</option>
          <option value="shortage">Shortage</option>
          <option value="overage">Overage</option>
        </Select>
        <Select value={filterKurir} onChange={(e) => setFilterKurir(e.target.value)} className="py-2 text-sm">
          <option value="all">Semua Kurir</option>
          {kurirNames.map((n) => <option key={n} value={n}>{n}</option>)}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<DollarSign className="w-8 h-8 text-text-tertiary" />} title="Tidak ada settlement" />
      ) : (
        <div className="space-y-2">
          {filtered.map((s) => (
            <div key={s.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-bg-subtle flex items-center justify-center font-bold text-text-primary">
                    {s.kurirName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-text-primary">{s.kurirName}</p>
                    <p className="text-xs text-text-tertiary">{formatDate(s.shiftDate)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-text-tertiary">Expected</p>
                    <p className="text-sm font-bold text-text-primary">Rp {s.expected.toLocaleString('id-ID')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-text-tertiary">Actual</p>
                    <p className={`text-sm font-bold ${s.actual ? (s.difference === 0 ? 'text-success' : s.difference < 0 ? 'text-danger' : 'text-info') : 'text-text-tertiary'}`}>
                      {s.actual ? `Rp ${s.actual.toLocaleString('id-ID')}` : '—'}
                    </p>
                  </div>
                  {s.difference !== null && (
                    <div className="text-right">
                      <p className="text-xs text-text-tertiary">Diff</p>
                      <p className={`text-sm font-bold ${s.difference === 0 ? 'text-success' : s.difference < 0 ? 'text-danger' : 'text-info'}`}>
                        {s.difference > 0 ? '+' : ''}Rp {s.difference.toLocaleString('id-ID')}
                      </p>
                    </div>
                  )}
                  {statusBadge(s.status)}
                  <div className="flex gap-1">
                    <Button variant="ghost" size="xs" onClick={() => setSelectedSettlement(s)}>
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                    {s.status === 'pending' && (
                      <Button variant="primary" size="xs" onClick={() => { setSelectedSettlement(s); setVerifyInput({ amount: '', notes: '' }) }}>
                        <CheckCircle className="w-3.5 h-3.5" />
                        Verify
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedSettlement && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-elevated rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-text-primary">
                {selectedSettlement.status === 'pending' ? 'Verify Settlement' : 'Settlement Detail'}
              </h3>
              <button onClick={() => setSelectedSettlement(null)} className="text-text-tertiary hover:text-text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-text-tertiary">Kurir</span><span className="font-medium">{selectedSettlement.kurirName}</span></div>
              <div className="flex justify-between"><span className="text-text-tertiary">Shift Date</span><span className="font-medium">{formatDate(selectedSettlement.shiftDate)}</span></div>
              <div className="flex justify-between"><span className="text-text-tertiary">Expected</span><span className="font-bold">Rp {selectedSettlement.expected.toLocaleString('id-ID')}</span></div>
              {selectedSettlement.actual !== null && (
                <>
                  <div className="flex justify-between"><span className="text-text-tertiary">Actual</span><span className="font-bold">Rp {selectedSettlement.actual.toLocaleString('id-ID')}</span></div>
                  <div className="flex justify-between"><span className="text-text-tertiary">Difference</span><span className={`font-bold ${selectedSettlement.difference === 0 ? 'text-success' : selectedSettlement.difference < 0 ? 'text-danger' : 'text-info'}`}>{selectedSettlement.difference > 0 ? '+' : ''}Rp {selectedSettlement.difference.toLocaleString('id-ID')}</span></div>
                  <div className="flex justify-between"><span className="text-text-tertiary">Status</span>{statusBadge(selectedSettlement.status)}</div>
                  {selectedSettlement.notes && <div><p className="text-text-tertiary mb-1">Notes</p><p className="font-medium">{selectedSettlement.notes}</p></div>}
                </>
              )}
            </div>

            {selectedSettlement.status === 'pending' && (
              <div className="mt-4 pt-4 border-t border-border space-y-3">
                <Input label="Jumlah Actual (Rp)" type="number" value={verifyInput.amount} onChange={(e) => setVerifyInput({ ...verifyInput, amount: e.target.value })} placeholder="Masukkan jumlah kas" />
                <Input label="Notes" value={verifyInput.notes} onChange={(e) => setVerifyInput({ ...verifyInput, notes: e.target.value })} placeholder="Catatan (opsional)" />
                <Button variant="primary" size="sm" className="w-full" onClick={() => handleVerify(selectedSettlement.id)}>
                  <CheckCircle className="w-4 h-4" />
                  Verify Settlement
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
