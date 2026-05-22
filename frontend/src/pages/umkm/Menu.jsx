import { useState } from 'react'
import { useStore, UMKM_DATA } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Input, Textarea, Select } from '../../ui/Input'
import { BookOpen, Plus, Edit2, Trash2, Search, X, Check, Image } from 'lucide-react'
import { clsx } from 'clsx'

export default function UmkmMenu() {
  const { addMenuItem, updateMenuItem, toggleMenuItem, deleteMenuItem } = useStore()
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const umkmData = UMKM_DATA.find((u) => u.id === 1)
  const menu = umkmData?.menu || []

  const filtered = menu.filter((item) => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase())
    const matchCategory = categoryFilter === 'all' || item.category === categoryFilter
    return matchSearch && matchCategory
  })

  const categories = [...new Set(menu.map((m) => m.category))]

  const openAdd = () => {
    setEditingItem(null)
    setShowModal(true)
  }

  const openEdit = (item) => {
    setEditingItem(item)
    setShowModal(true)
  }

  const setAllAvailable = (available) => {
    menu.forEach((item) => {
      if (item.isAvailable !== available) toggleMenuItem(item.id)
    })
  }

  return (
    <div className="space-y-0">
      <div className="bg-bg-elevated border-b border-border px-4 lg:px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Menu</h1>
        <Button variant="primary" size="sm" onClick={openAdd}>
          <Plus className="w-4 h-4" />
          Tambah Menu
        </Button>
      </div>

      <div className="p-4 lg:p-6 space-y-4">
        {/* Search + Filter */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu..."
              className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-bg-elevated text-sm text-text-primary placeholder:text-text-tertiary outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2.5 rounded-lg border border-border bg-bg-elevated text-sm text-text-primary outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all"
          >
            <option value="all">Semua</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Bulk Actions */}
        <div className="flex gap-2">
          <Button variant="outline" size="xs" onClick={() => setAllAvailable(true)}>
            <Check className="w-3.5 h-3.5" />
            Set All Available
          </Button>
          <Button variant="outline" size="xs" onClick={() => setAllAvailable(false)}>
            <X className="w-3.5 h-3.5" />
            Set All Unavailable
          </Button>
        </div>

        {/* Menu List */}
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={clsx(
                'bg-bg-elevated rounded-xl border border-border shadow-sm p-4 transition-all duration-200',
                !item.isAvailable && 'opacity-60'
              )}
            >
              <div className="flex gap-3">
                <div className="w-12 h-12 bg-bg-subtle rounded-xl flex items-center justify-center flex-shrink-0 text-text-tertiary">
                  <Image className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-text-primary">{item.name}</p>
                      <p className="text-xs text-text-tertiary mt-0.5">{item.category}</p>
                    </div>
                    <button
                      onClick={() => toggleMenuItem(item.id)}
                      className={clsx(
                        'relative w-10 h-6 rounded-full transition-colors duration-300 ease-out flex-shrink-0',
                        item.isAvailable ? 'bg-accent' : 'bg-bg-muted'
                      )}
                    >
                      <span
                        className={clsx(
                          'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ease-out',
                          item.isAvailable ? 'translate-x-4' : 'translate-x-0'
                        )}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-semibold text-accent">
                      Rp {item.price.toLocaleString('id-ID')}
                    </span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(item)}
                        className="w-8 h-8 rounded-lg bg-bg-subtle flex items-center justify-center text-text-tertiary hover:bg-accent-subtle hover:text-accent transition"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteMenuItem(item.id)}
                        className="w-8 h-8 rounded-lg bg-bg-subtle flex items-center justify-center text-text-tertiary hover:bg-danger-subtle hover:text-danger transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <EmptyState
              icon={<BookOpen className="w-8 h-8 text-text-tertiary" />}
              title="Belum ada menu"
              actionText="Tambah Menu"
              onAction={openAdd}
            />
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <MenuFormModal
          item={editingItem}
          onClose={() => setShowModal(false)}
          onSave={(data) => {
            if (editingItem) {
              updateMenuItem(editingItem.id, data)
            } else {
              addMenuItem(data)
            }
            setShowModal(false)
          }}
        />
      )}
    </div>
  )
}

function MenuFormModal({ item, onClose, onSave }) {
  const [name, setName] = useState(item?.name || '')
  const [desc, setDesc] = useState(item?.desc || '')
  const [price, setPrice] = useState(item?.price || '')
  const [category, setCategory] = useState(item?.category || 'Makanan')
  const [isFeatured, setIsFeatured] = useState(item?.isFeatured || false)
  const [isAvailable, setIsAvailable] = useState(item?.isAvailable ?? true)

  const umkmData = UMKM_DATA.find((u) => u.id === 1)
  const existingCategories = [...new Set(umkmData?.menu?.map((m) => m.category) || [])]

  const handleSubmit = () => {
    if (!name.trim() || !price) return
    onSave({
      name: name.trim(),
      desc: desc.trim(),
      price: typeof price === 'string' ? parseInt(price) : price,
      category,
      isFeatured,
      isAvailable,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative bg-bg-elevated w-full sm:max-w-lg sm:rounded-xl rounded-t-xl shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-bg-elevated z-10 px-5 py-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold text-base text-text-primary">
            {item ? 'Edit Menu' : 'Tambah Menu'}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-bg-subtle flex items-center justify-center text-text-tertiary hover:bg-danger-subtle hover:text-danger transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <Input label="Nama Menu" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama menu" />
          <Textarea label="Deskripsi" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Deskripsi menu" rows={2} />
          <Input label="Harga" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" />
          <Select label="Kategori" value={category} onChange={(e) => setCategory(e.target.value)}>
            {existingCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>

          {/* Toggles */}
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-text-secondary">Featured</span>
            <button
              onClick={() => setIsFeatured(!isFeatured)}
              className={clsx(
                'w-10 h-6 rounded-full transition-colors duration-200 relative',
                isFeatured ? 'bg-accent' : 'bg-bg-muted'
              )}
            >
              <span
                className={clsx(
                  'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ease-out',
                  isFeatured ? 'translate-x-4' : 'translate-x-0'
                )}
              />
            </button>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-text-secondary">Tersedia</span>
            <button
              onClick={() => setIsAvailable(!isAvailable)}
              className={clsx(
                'w-10 h-6 rounded-full transition-colors duration-200 relative',
                isAvailable ? 'bg-accent' : 'bg-bg-muted'
              )}
            >
              <span
                className={clsx(
                  'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ease-out',
                  isAvailable ? 'translate-x-4' : 'translate-x-0'
                )}
              />
            </button>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={handleSubmit}
            disabled={!name.trim() || !price}
          >
            {item ? 'Simpan Perubahan' : 'Tambah Menu'}
          </Button>
        </div>
      </div>
    </div>
  )
}
