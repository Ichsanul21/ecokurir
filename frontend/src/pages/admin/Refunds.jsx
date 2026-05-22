import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { StatusBadge } from '../../ui/Badge'
import { Input, Select } from '../../ui/Input'
import { AlertCircle, CheckCircle, XCircle, Eye, X, Search } from 'lucide-react'

const MOCK_REFUNDS = [
  { id: 1, order_code: 'ECO-260520-001', customer: 'Sinta', amount: 27000, reason: 'Pesanan tidak sampai', status: 'pending', requestedBy: 'Customer', date: '2026-05-20T10:30:00Z' },
  { id: 2, order_code: 'ECO-260520-002', customer: 'Budi', amount: 15000, reason: 'Makanan tumpah', status: 'pending', requestedBy: 'Customer', date: '2026-05-20T09:15:00Z' },
  { id: 3, order_code: 'ECO-260519-003', customer: 'Andi', amount: 45000, reason: 'Item salah dikirim', status: 'approved', requestedBy: 'Customer', date: '2026-05-19T14:00:00Z' },
  { id: 4, order_code: 'ECO-260518-004', customer: 'Rina', amount: 12000, reason: 'Kurir tidak datang', status: 'rejected', requestedBy: 'Admin', date: '2026-05-18T16:45:00Z' },
  { id: 5, order_code: 'ECO-260517-005', customer: 'Sinta', amount: 35000, reason: 'Pesanan dingin', status: 'processed', requestedBy: 'Customer', date: '2026-05-17T11:20:00Z' },
]

const formatTime = (iso) => {
  const now = new Date()
  const date = new Date(iso)
  const diff = Math.floor((now - date) / 1000)
  if (diff < 60) return 'Baru saja'
  if (diff < 3600) return `${Math.floor(diff / 60)}m lalu`
  if (diff < 86400) return `${Math.floor(diff / 3600)}j lalu`
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

export default function AdminRefunds() {
  const [refunds, setRefunds] = useState(MOCK_REFUNDS)
  const [filterStatus, setFilterStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedRefund, setSelectedRefund] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [showRejectModal, setShowRejectModal] = useState(false)

  const pendingCount = refunds.filter((r) => r.status === 'pending').length

  const filtered = refunds.filter((r) => {
    if (filterStatus !== 'all' && r.status !== filterStatus) return false
    if (search && !r.order_code.toLowerCase().includes(search.toLowerCase()) && !r.customer.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const statusBadge = (status) => {
    const map = { pending: 'warning', approved: 'success', rejected: 'danger', processed: 'info' }
    return <StatusBadge status={status} />
  }

  const handleApprove = (id) => {
    setRefunds(refunds.map((r) => r.id === id ? { ...r, status: 'approved' } : r))
    useStore.getState().toast('Refund disetujui', 'success')
  }

  const handleReject = (id) => {
    if (!rejectReason.trim()) return
    setRefunds(refunds.map((r) => r.id === id ? { ...r, status: 'rejected', rejectReason } : r))
    setShowRejectModal(false)
    setRejectReason('')
    useStore.getState().toast('Refund ditolak', 'info')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-bold text-text-primary">Refund Requests</h2>
          {pendingCount > 0 && (
            <span className="bg-warning-subtle text-warning text-xs font-bold px-2 py-0.5 rounded-full">
              {pendingCount} pending
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
            placeholder="Cari refund..."
          />
        </div>
        <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="py-2 text-sm">
          <option value="all">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="processed">Processed</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<AlertCircle className="w-8 h-8 text-text-tertiary" />} title="Tidak ada refund" />
      ) : (
        <div className="space-y-2">
          {filtered.map((r) => (
            <div key={r.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-sm text-text-primary">{r.order_code}</p>
                    {statusBadge(r.status)}
                  </div>
                  <p className="text-sm text-text-primary">{r.customer}</p>
                  <p className="text-xs text-text-tertiary mt-0.5">{r.reason}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-bold text-text-primary">Rp {r.amount.toLocaleString('id-ID')}</p>
                    <p className="text-xs text-text-tertiary">{formatTime(r.date)}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="xs" onClick={() => setSelectedRefund(r)}>
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                    {r.status === 'pending' && (
                      <>
                        <Button variant="primary" size="xs" onClick={() => handleApprove(r.id)}>
                          <CheckCircle className="w-3.5 h-3.5" />
                          Approve
                        </Button>
                        <Button variant="danger" size="xs" onClick={() => { setSelectedRefund(r); setShowRejectModal(true) }}>
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedRefund && !showRejectModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-elevated rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-text-primary">Refund Detail</h3>
              <button onClick={() => setSelectedRefund(null)} className="text-text-tertiary hover:text-text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-text-tertiary">Order</span><span className="font-medium">{selectedRefund.order_code}</span></div>
              <div className="flex justify-between"><span className="text-text-tertiary">Customer</span><span className="font-medium">{selectedRefund.customer}</span></div>
              <div className="flex justify-between"><span className="text-text-tertiary">Amount</span><span className="font-bold">Rp {selectedRefund.amount.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between"><span className="text-text-tertiary">Status</span>{statusBadge(selectedRefund.status)}</div>
              <div className="flex justify-between"><span className="text-text-tertiary">Requested By</span><span className="font-medium">{selectedRefund.requestedBy}</span></div>
              <div className="flex justify-between"><span className="text-text-tertiary">Date</span><span className="font-medium">{formatTime(selectedRefund.date)}</span></div>
              <div>
                <p className="text-text-tertiary mb-1">Reason</p>
                <p className="font-medium">{selectedRefund.reason}</p>
              </div>
              {selectedRefund.rejectReason && (
                <div>
                  <p className="text-text-tertiary mb-1">Reject Reason</p>
                  <p className="font-medium text-danger">{selectedRefund.rejectReason}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showRejectModal && selectedRefund && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-elevated rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-text-primary">Reject Refund</h3>
              <button onClick={() => { setShowRejectModal(false); setRejectReason('') }} className="text-text-tertiary hover:text-text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <p className="text-sm text-text-secondary">Alasan penolakan untuk {selectedRefund.order_code}:</p>
              <Input value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Masukkan alasan penolakan..." />
              <div className="flex gap-2 pt-2">
                <Button variant="danger" size="sm" className="flex-1" onClick={() => handleReject(selectedRefund.id)}>Reject</Button>
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => { setShowRejectModal(false); setRejectReason('') }}>Batal</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
