import { useState } from 'react'
import { useStore, UMKM_DATA } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Input, Select } from '../../ui/Input'
import { Truck, Store, Users, Eye, Key, UserX, UserPlus, X, Search, Wallet } from 'lucide-react'

export default function AdminUsers() {
  const { admin, customer } = useStore()
  const [tab, setTab] = useState('kurir')
  const [search, setSearch] = useState('')
  const [filterNegBalance, setFilterNegBalance] = useState(false)
  const [showAddUmkm, setShowAddUmkm] = useState(false)
  const [newUmkm, setNewUmkm] = useState({ shopName: '', owner: '', phone: '', zone: 'zona_a', floor: 1, category: 'Kuliner', password: '' })

  const kurirList = admin.kurirList || []
  const umkmData = UMKM_DATA || []
  const customerOrders = customer.orders || []

  const filteredKurir = kurirList.filter((k) =>
    search ? k.name.toLowerCase().includes(search.toLowerCase()) : true
  )

  const filteredUmkm = umkmData.filter((u) =>
    search ? u.name.toLowerCase().includes(search.toLowerCase()) || u.category.toLowerCase().includes(search.toLowerCase()) : true
  )

  const filteredCustomers = [
    {
      id: 1,
      name: customer.name,
      phone: customer.phone,
      balance: customer.balance,
      totalOrders: customerOrders.length,
      rating: 4.5,
      regDate: '2024-01-15',
    },
  ].filter((c) => {
    if (filterNegBalance && c.balance >= 0) return false
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const getUmkmOrdersThisMonth = (umkmId) => {
    return customerOrders.filter((o) => o.umkm_id === umkmId).length
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 bg-bg-elevated border border-border rounded-xl p-1">
        {[
          { id: 'kurir', label: 'Kurir', icon: Truck },
          { id: 'umkm', label: 'UMKM', icon: Store },
          { id: 'customer', label: 'Customer', icon: Users },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => { setTab(t.id); setSearch('') }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition ${
              tab === t.id ? 'bg-text-primary text-white' : 'text-text-tertiary hover:text-text-primary'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
            placeholder="Cari..."
          />
        </div>
        {tab === 'umkm' && (
          <Button variant="primary" size="sm" onClick={() => setShowAddUmkm(true)}>
            <UserPlus className="w-4 h-4" />
            Tambah UMKM
          </Button>
        )}
        {tab === 'customer' && (
          <label className="flex items-center gap-2 text-sm text-text-secondary">
            <input type="checkbox" checked={filterNegBalance} onChange={(e) => setFilterNegBalance(e.target.checked)} className="rounded border-border" />
            Saldo Negatif
          </label>
        )}
      </div>

      {tab === 'kurir' && (
        <div className="space-y-2">
          {filteredKurir.length === 0 ? (
            <EmptyState icon={<Truck className="w-8 h-8 text-text-tertiary" />} title="Tidak ada kurir" />
          ) : (
            filteredKurir.map((k) => (
              <div key={k.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${k.online ? 'bg-success-subtle text-success' : 'bg-bg-subtle text-text-tertiary'}`}>
                      {k.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-text-primary">{k.name}</p>
                      <p className="text-xs text-text-tertiary">{k.phone} - {k.plate} - {k.brand}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${k.online ? 'bg-success' : 'bg-bg-muted'}`} />
                    <span className="text-sm font-bold">{k.battery}%</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border">
                  <Button variant="ghost" size="xs" onClick={() => useStore.getState().toast(`Detail ${k.name}`, 'info')}>
                    <Eye className="w-3.5 h-3.5" /> Detail
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => useStore.getState().toast(`Reset PW ${k.name}`, 'info')}>
                    <Key className="w-3.5 h-3.5" /> Reset PW
                  </Button>
                  <Button variant="ghost" size="xs" className="text-danger" onClick={() => useStore.getState().toast(`Deactivate ${k.name}`, 'info')}>
                    <UserX className="w-3.5 h-3.5" /> Deactivate
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'umkm' && (
        <div className="space-y-2">
          {filteredUmkm.length === 0 ? (
            <EmptyState icon={<Store className="w-8 h-8 text-text-tertiary" />} title="Tidak ada UMKM" />
          ) : (
            filteredUmkm.map((u) => (
              <div key={u.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-bg-subtle flex items-center justify-center text-text-secondary">
                      <Store className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-text-primary">{u.name}</p>
                      <p className="text-xs text-text-tertiary">
                        {u.zone} - Lantai {u.floor} - {u.category}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs text-text-tertiary">Order bulan ini</p>
                      <p className="text-sm font-bold text-text-primary">{getUmkmOrdersThisMonth(u.id)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-text-tertiary">Rating</p>
                      <p className="text-sm font-bold text-text-primary">{u.rating}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${u.isOpen ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                      {u.isOpen ? 'Open' : 'Closed'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border">
                  <Button variant="ghost" size="xs" onClick={() => useStore.getState().toast(`Detail ${u.name}`, 'info')}>
                    <Eye className="w-3.5 h-3.5" /> Detail
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => useStore.getState().toast(`Reset PW ${u.name}`, 'info')}>
                    <Key className="w-3.5 h-3.5" /> Reset PW
                  </Button>
                  <Button variant="ghost" size="xs" className="text-danger" onClick={() => useStore.getState().toast(`Deactivate ${u.name}`, 'info')}>
                    <UserX className="w-3.5 h-3.5" /> Deactivate
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'customer' && (
        <div className="space-y-2">
          {filteredCustomers.length === 0 ? (
            <EmptyState icon={<Users className="w-8 h-8 text-text-tertiary" />} title="Tidak ada customer" />
          ) : (
            filteredCustomers.map((c) => (
              <div key={c.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-info-subtle text-info flex items-center justify-center font-bold">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-text-primary">{c.name}</p>
                      <p className="text-xs text-text-tertiary">{c.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs text-text-tertiary">Saldo</p>
                      <p className={`text-sm font-bold ${c.balance < 0 ? 'text-danger' : 'text-text-primary'}`}>
                        Rp {c.balance.toLocaleString('id-ID')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-text-tertiary">Total Order</p>
                      <p className="text-sm font-bold text-text-primary">{c.totalOrders}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-text-tertiary">Rating</p>
                      <p className="text-sm font-bold text-text-primary">{c.rating}</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border">
                  <Button variant="ghost" size="xs" onClick={() => useStore.getState().toast(`Detail ${c.name}`, 'info')}>
                    <Eye className="w-3.5 h-3.5" /> Detail
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => useStore.getState().toast(`Reset PW ${c.name}`, 'info')}>
                    <Key className="w-3.5 h-3.5" /> Reset PW
                  </Button>
                  <Button variant="ghost" size="xs" className="text-danger" onClick={() => useStore.getState().toast(`Deactivate ${c.name}`, 'info')}>
                    <UserX className="w-3.5 h-3.5" /> Deactivate
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showAddUmkm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-elevated rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-text-primary">Tambah UMKM</h3>
              <button onClick={() => setShowAddUmkm(false)} className="text-text-tertiary hover:text-text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <Input label="Nama Toko" value={newUmkm.shopName} onChange={(e) => setNewUmkm({ ...newUmkm, shopName: e.target.value })} placeholder="Nama toko" />
              <Input label="Pemilik" value={newUmkm.owner} onChange={(e) => setNewUmkm({ ...newUmkm, owner: e.target.value })} placeholder="Nama pemilik" />
              <Input label="No. HP" value={newUmkm.phone} onChange={(e) => setNewUmkm({ ...newUmkm, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
              <Select label="Zona" value={newUmkm.zone} onChange={(e) => setNewUmkm({ ...newUmkm, zone: e.target.value })}>
                <option value="zona_a">Zona A</option>
                <option value="zona_b">Zona B</option>
                <option value="zona_c">Zona C</option>
                <option value="zona_d">Zona D</option>
              </Select>
              <Input label="Lantai" type="number" value={newUmkm.floor} onChange={(e) => setNewUmkm({ ...newUmkm, floor: parseInt(e.target.value) })} />
              <Input label="Kategori" value={newUmkm.category} onChange={(e) => setNewUmkm({ ...newUmkm, category: e.target.value })} placeholder="Kuliner, Minuman, dll" />
              <Input label="Password" type="password" value={newUmkm.password} onChange={(e) => setNewUmkm({ ...newUmkm, password: e.target.value })} placeholder="Password" />
              <div className="flex gap-2 pt-2">
                <Button variant="primary" size="sm" className="flex-1" onClick={() => {
                  if (!newUmkm.shopName || !newUmkm.owner) return
                  useStore.getState().toast(`UMKM ${newUmkm.shopName} ditambahkan`, 'success')
                  setShowAddUmkm(false)
                  setNewUmkm({ shopName: '', owner: '', phone: '', zone: 'zona_a', floor: 1, category: 'Kuliner', password: '' })
                }}>Simpan</Button>
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => setShowAddUmkm(false)}>Batal</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
