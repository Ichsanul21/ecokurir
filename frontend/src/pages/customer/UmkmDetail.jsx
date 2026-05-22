import { useState } from 'react'
import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { ArrowLeft, Star, Plus, Minus, ShoppingCart, Store, Clock, MapPin } from 'lucide-react'

export default function CustomerUmkmDetail() {
  const { selectedUmkm, addToCart, cart, backToHome, getCartCount, getCartTotal, customerSetTab, updateCartQty } = useStore()
  const [catFilter, setCatFilter] = useState('Semua')

  if (!selectedUmkm) return null

  const cats = ['Semua', ...new Set(selectedUmkm.menu.map((m) => m.category))]
  const filtered = catFilter === 'Semua' ? selectedUmkm.menu : selectedUmkm.menu.filter((m) => m.category === catFilter)
  const cartCount = getCartCount()

  return (
    <div className="min-h-screen bg-bg pb-24">
      <div className="bg-bg-elevated border-b border-border">
        <div className="h-40 bg-bg-subtle flex items-center justify-center">
          <Store className="w-12 h-12 text-text-tertiary" />
        </div>
        <div className="px-4 pb-4">
          <button onClick={backToHome} className="flex items-center gap-1 text-text-tertiary hover:text-text-primary text-sm mb-3 transition">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
          <h1 className="text-lg font-semibold text-text-primary">{selectedUmkm.name}</h1>
          <p className="text-sm text-text-secondary mt-1">{selectedUmkm.description}</p>
          <div className="flex items-center gap-3 mt-3">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-accent fill-accent" />
              <span className="text-sm font-semibold text-text-primary">{selectedUmkm.rating}</span>
              <span className="text-xs text-text-tertiary">({selectedUmkm.ratingCount})</span>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
              selectedUmkm.isOpen ? 'bg-success-subtle text-success' : 'bg-bg-muted text-text-tertiary'
            }`}>
              {selectedUmkm.isOpen ? 'Buka' : 'Tutup'}
            </span>
          </div>
          <div className="flex items-center gap-4 mt-2 text-xs text-text-tertiary">
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{selectedUmkm.zone.replace('_', ' ')} • Lt.{selectedUmkm.floor}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{selectedUmkm.operatingHours.open} - {selectedUmkm.operatingHours.close}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="sticky top-0 z-10 bg-bg-elevated border-b border-border">
        <div className="px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar">
          {cats.map((cat) => (
            <button
              key={cat}
              onClick={() => setCatFilter(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                catFilter === cat ? 'bg-accent text-white' : 'bg-bg-subtle text-text-secondary hover:bg-bg-muted'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">
        {filtered.map((item) => {
          const inCart = cart.items.find((c) => c.id === item.id)
          return (
            <div key={item.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 flex justify-between items-start">
              <div className="flex-1 pr-3">
                <div className="w-full h-24 bg-bg-subtle rounded-lg mb-3 flex items-center justify-center">
                  <Store className="w-6 h-6 text-text-tertiary" />
                </div>
                <h3 className="font-semibold text-sm text-text-primary">{item.name}</h3>
                <p className="text-xs text-text-secondary mt-0.5">{item.desc}</p>
                <p className="font-semibold text-sm text-accent mt-2">Rp {item.price.toLocaleString('id-ID')}</p>
              </div>
              <div className="flex-shrink-0">
                {inCart ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateCartQty(item.id, inCart.qty - 1)}
                      className="w-8 h-8 rounded-lg bg-bg-subtle flex items-center justify-center hover:bg-bg-muted transition"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-semibold w-5 text-center">{inCart.qty}</span>
                    <button
                      onClick={() => updateCartQty(item.id, inCart.qty + 1)}
                      className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center hover:bg-accent-hover transition"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => addToCart(item, selectedUmkm.id, selectedUmkm.name)}
                    className="w-8 h-8 rounded-lg bg-accent-subtle text-accent flex items-center justify-center hover:bg-accent hover:text-white transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <EmptyState
            icon={<Store className="w-7 h-7" />}
            title="Tidak ada menu di kategori ini"
          />
        )}
      </div>

      {cartCount > 0 && (
        <div className="fixed bottom-16 left-0 right-0 z-40">
          <div className="max-w-lg mx-auto px-4">
            <button
              onClick={() => customerSetTab('cart')}
              className="w-full py-3.5 rounded-xl bg-accent text-white font-semibold text-sm flex justify-between items-center px-5 shadow-lg hover:bg-accent-hover transition active:scale-[0.98]"
            >
              <span className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                Keranjang ({cartCount} item)
              </span>
              <span>Rp {getCartTotal().toLocaleString('id-ID')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
