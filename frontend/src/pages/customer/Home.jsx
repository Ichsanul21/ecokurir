import { useState, useEffect } from 'react'
import { useStore, UMKM_DATA } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Search, Star, MapPin, Store, ArrowUpDown } from 'lucide-react'

export default function CustomerHome() {
  const { customer, customerSetTab, selectUmkm, customerLogout } = useStore()
  const [filter, setFilter] = useState('Semua')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sortBy, setSortBy] = useState('nearest')
  const [showSort, setShowSort] = useState(false)
  const categories = ['Semua', 'Kuliner', 'Minuman', 'Kerajinan']

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  const filtered = UMKM_DATA.filter((u) => {
    const matchCat = filter === 'Semua' || u.category === filter
    const matchSearch = !debouncedSearch || u.name.toLowerCase().includes(debouncedSearch.toLowerCase()) || u.menu.some((m) => m.name.toLowerCase().includes(debouncedSearch.toLowerCase()))
    return matchCat && matchSearch
  }).sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating
    return a.zone.localeCompare(b.zone)
  })

  return (
    <div className="min-h-screen bg-bg pb-20">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-sm text-text-secondary">Halo, {customer.name}</p>
            <h1 className="text-lg font-semibold text-text-primary">Mau pesan apa?</h1>
          </div>
          <button onClick={customerLogout} className="text-xs text-text-tertiary hover:text-text-primary transition">
            Logout
          </button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-bg-subtle border border-border text-sm text-text-primary placeholder:text-text-tertiary outline-none focus:border-accent focus:ring-1 focus:ring-accent/10 transition"
            placeholder="Cari UMKM atau menu..."
          />
        </div>
      </div>

      <div className="px-4 py-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                filter === cat
                  ? 'bg-accent text-white'
                  : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-text-primary">UMKM di Teras Samarinda</h2>
        <div className="relative">
          <button
            onClick={() => setShowSort(!showSort)}
            className="flex items-center gap-1 text-xs text-text-tertiary hover:text-text-primary transition"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            {sortBy === 'nearest' ? 'Terdekat' : 'Rating tertinggi'}
          </button>
          {showSort && (
            <div className="absolute right-0 top-full mt-1 bg-bg-elevated border border-border rounded-xl shadow-lg py-1 z-20 min-w-36">
              <button
                onClick={() => { setSortBy('nearest'); setShowSort(false) }}
                className={`w-full text-left px-4 py-2 text-xs hover:bg-bg-subtle transition ${sortBy === 'nearest' ? 'text-accent font-semibold' : 'text-text-secondary'}`}
              >
                Terdekat
              </button>
              <button
                onClick={() => { setSortBy('rating'); setShowSort(false) }}
                className={`w-full text-left px-4 py-2 text-xs hover:bg-bg-subtle transition ${sortBy === 'rating' ? 'text-accent font-semibold' : 'text-text-secondary'}`}
              >
                Rating tertinggi
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-2 space-y-3">
        {filtered.map((umkm) => (
          <button
            key={umkm.id}
            onClick={() => selectUmkm(umkm)}
            className="w-full bg-bg-elevated rounded-xl border border-border shadow-sm p-4 flex gap-4 hover:shadow-md hover:border-border-hover transition-all text-left"
          >
            <div className="w-16 h-16 bg-bg-subtle rounded-xl flex items-center justify-center flex-shrink-0">
              <Store className="w-6 h-6 text-text-tertiary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm text-text-primary truncate">{umkm.name}</h3>
              <div className="flex items-center gap-1.5 mt-1">
                <MapPin className="w-3 h-3 text-text-tertiary" />
                <p className="text-xs text-text-tertiary">{umkm.zone.replace('_', ' ')} • Lt.{umkm.floor}</p>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-accent fill-accent" />
                  <span className="text-xs font-semibold text-text-primary">{umkm.rating}</span>
                  <span className="text-xs text-text-tertiary">({umkm.ratingCount})</span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                  umkm.isOpen ? 'bg-success-subtle text-success' : 'bg-bg-muted text-text-tertiary'
                }`}>
                  {umkm.isOpen ? 'Buka' : 'Tutup'}
                </span>
              </div>
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <EmptyState
            icon={<Search className="w-7 h-7" />}
            title="Tidak ada UMKM ditemukan"
            description="Coba ubah filter atau kata kunci pencarian"
          />
        )}
      </div>
    </div>
  )
}
