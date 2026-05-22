import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Select } from '../../ui/Input'
import { FileText, Download, Search, Shield, User, Truck, Store } from 'lucide-react'

const MOCK_LOGS = [
  { id: 1, timestamp: '2026-05-20T10:30:00Z', user: 'Admin', role: 'admin', action: 'login', details: 'Login berhasil dari 192.168.1.1', ip: '192.168.1.1' },
  { id: 2, timestamp: '2026-05-20T10:25:00Z', user: 'Budi', role: 'kurir', action: 'shift_start', details: 'Shift dimulai, baterai 85%', ip: '10.0.0.5' },
  { id: 3, timestamp: '2026-05-20T10:20:00Z', user: 'Sinta', role: 'customer', action: 'order_create', details: 'Order ECO-260520-001 dibuat', ip: '10.0.0.12' },
  { id: 4, timestamp: '2026-05-20T10:15:00Z', user: 'Warung Bu Rina', role: 'umkm', action: 'order_confirm', details: 'Order ECO-260520-001 dikonfirmasi', ip: '10.0.0.8' },
  { id: 5, timestamp: '2026-05-20T10:10:00Z', user: 'Admin', role: 'admin', action: 'force_offline', details: 'Force offline kurir Andi', ip: '192.168.1.1' },
  { id: 6, timestamp: '2026-05-20T09:55:00Z', user: 'Andi', role: 'kurir', action: 'order_complete', details: 'Order ECO-260519-003 selesai', ip: '10.0.0.6' },
  { id: 7, timestamp: '2026-05-20T09:45:00Z', user: 'Sinta', role: 'customer', action: 'topup', details: 'Top up Rp 50.000 via QRIS', ip: '10.0.0.12' },
  { id: 8, timestamp: '2026-05-20T09:30:00Z', user: 'Admin', role: 'admin', action: 'zone_update', details: 'Update rate zona_b ke Rp 4.000', ip: '192.168.1.1' },
  { id: 9, timestamp: '2026-05-19T16:00:00Z', user: 'Budi', role: 'kurir', action: 'shift_end', details: 'Shift selesai, 8 order, Rp 32.000', ip: '10.0.0.5' },
  { id: 10, timestamp: '2026-05-19T14:30:00Z', user: 'Admin', role: 'admin', action: 'refund_approve', details: 'Refund ECO-260519-003 disetujui', ip: '192.168.1.1' },
]

const formatTime = (iso) => {
  const date = new Date(iso)
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const roleIcon = {
  admin: <Shield className="w-3.5 h-3.5" />,
  kurir: <Truck className="w-3.5 h-3.5" />,
  customer: <User className="w-3.5 h-3.5" />,
  umkm: <Store className="w-3.5 h-3.5" />,
}

const roleColor = {
  admin: 'bg-text-primary text-white',
  kurir: 'bg-success-subtle text-success',
  customer: 'bg-info-subtle text-info',
  umkm: 'bg-warning-subtle text-warning',
}

export default function AdminLogs() {
  const [logs, setLogs] = useState(MOCK_LOGS)
  const [filterRole, setFilterRole] = useState('all')
  const [filterAction, setFilterAction] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [search, setSearch] = useState('')

  const actionTypes = [...new Set(logs.map((l) => l.action))]

  const filtered = logs.filter((l) => {
    if (filterRole !== 'all' && l.role !== filterRole) return false
    if (filterAction !== 'all' && l.action !== filterAction) return false
    if (dateFrom) {
      const d = new Date(l.timestamp)
      if (d < new Date(dateFrom)) return false
    }
    if (dateTo) {
      const d = new Date(l.timestamp)
      if (d > new Date(dateTo + 'T23:59:59')) return false
    }
    if (search && !l.user.toLowerCase().includes(search.toLowerCase()) && !l.action.toLowerCase().includes(search.toLowerCase()) && !l.details.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
              placeholder="Cari log..."
            />
          </div>
          <div className="flex gap-2">
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10" />
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10" />
          </div>
        </div>
        <div className="flex gap-2">
          <Select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="py-2 text-sm">
            <option value="all">Semua Role</option>
            <option value="admin">Admin</option>
            <option value="kurir">Kurir</option>
            <option value="customer">Customer</option>
            <option value="umkm">UMKM</option>
          </Select>
          <Select value={filterAction} onChange={(e) => setFilterAction(e.target.value)} className="py-2 text-sm">
            <option value="all">Semua Aksi</option>
            {actionTypes.map((a) => <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
          </Select>
          <Button variant="outline" size="sm" onClick={() => useStore.getState().toast('Export CSV (placeholder)', 'info')}>
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<FileText className="w-8 h-8 text-text-tertiary" />} title="Tidak ada log" />
      ) : (
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="hidden lg:grid grid-cols-12 gap-4 px-4 py-3 bg-text-primary text-white text-xs font-bold uppercase tracking-wider">
            <div className="col-span-2">Timestamp</div>
            <div className="col-span-2">User</div>
            <div className="col-span-2">Action</div>
            <div className="col-span-4">Details</div>
            <div className="col-span-2">IP</div>
          </div>

          <div className="divide-y divide-border">
            {filtered.map((l) => (
              <div key={l.id} className="grid grid-cols-1 lg:grid-cols-12 gap-2 lg:gap-4 px-4 py-3 items-center">
                <div className="lg:col-span-2">
                  <p className="text-xs text-text-tertiary lg:hidden">Timestamp</p>
                  <p className="text-xs font-mono text-text-secondary">{formatTime(l.timestamp)}</p>
                </div>
                <div className="lg:col-span-2">
                  <p className="text-xs text-text-tertiary lg:hidden">User</p>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-bold ${roleColor[l.role]}`}>
                      {roleIcon[l.role]}
                      {l.role}
                    </span>
                    <span className="text-sm font-medium text-text-primary">{l.user}</span>
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <p className="text-xs text-text-tertiary lg:hidden">Action</p>
                  <span className="text-sm font-medium text-text-primary">{l.action.replace(/_/g, ' ')}</span>
                </div>
                <div className="lg:col-span-4">
                  <p className="text-xs text-text-tertiary lg:hidden">Details</p>
                  <p className="text-sm text-text-secondary">{l.details}</p>
                </div>
                <div className="lg:col-span-2">
                  <p className="text-xs text-text-tertiary lg:hidden">IP</p>
                  <p className="text-xs font-mono text-text-tertiary">{l.ip}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
