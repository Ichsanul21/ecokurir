import { useStore } from '../../store'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { ArrowLeft, Plus, Minus, ShoppingCart, Store, Trash2 } from 'lucide-react'

export default function CustomerCart() {
  const { cart, updateCartQty, getCartTotal, customerSetTab, clearCart } = useStore()
  const total = getCartTotal()

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-bg pb-20">
        <div className="bg-bg-elevated border-b border-border px-4 py-4">
          <button onClick={() => customerSetTab('home')} className="flex items-center gap-1 text-text-tertiary hover:text-text-primary text-sm transition">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
          <h1 className="text-lg font-semibold text-text-primary mt-1">Keranjang</h1>
        </div>
        <EmptyState
          icon={<ShoppingCart className="w-7 h-7" />}
          title="Keranjang kosong"
          description="Mulai belanja dari UMKM favorit Anda"
          actionText="Mulai Belanja"
          onAction={() => customerSetTab('home')}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg pb-32">
      <div className="bg-bg-elevated border-b border-border px-4 py-4 flex items-center justify-between">
        <div>
          <button onClick={() => customerSetTab('home')} className="flex items-center gap-1 text-text-tertiary hover:text-text-primary text-sm transition">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
          <h1 className="text-lg font-semibold text-text-primary mt-1">Keranjang</h1>
          <p className="text-sm text-text-secondary">{cart.umkmName}</p>
        </div>
        <button onClick={clearCart} className="text-xs text-text-tertiary hover:text-danger flex items-center gap-1 transition">
          <Trash2 className="w-3.5 h-3.5" /> Hapus Semua
        </button>
      </div>

      <div className="px-4 py-4 space-y-3">
        {cart.items.map((item) => (
          <div key={item.id} className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4 flex items-center gap-4">
            <div className="w-16 h-16 bg-bg-subtle rounded-lg flex items-center justify-center flex-shrink-0">
              <Store className="w-5 h-5 text-text-tertiary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm text-text-primary truncate">{item.name}</h3>
              <p className="text-sm text-accent font-semibold mt-0.5">Rp {item.price.toLocaleString('id-ID')}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => updateCartQty(item.id, item.qty - 1)}
                className="w-8 h-8 rounded-lg bg-bg-subtle flex items-center justify-center hover:bg-bg-muted transition"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-semibold w-5 text-center">{item.qty}</span>
              <button
                onClick={() => updateCartQty(item.id, item.qty + 1)}
                className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center hover:bg-accent-hover transition"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="fixed bottom-16 left-0 right-0 z-40">
        <div className="max-w-lg mx-auto px-4">
          <div className="bg-bg-elevated rounded-xl border border-border shadow-lg p-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-text-secondary">Total</span>
              <span className="text-lg font-bold text-text-primary">Rp {total.toLocaleString('id-ID')}</span>
            </div>
            <Button variant="primary" size="lg" className="w-full" onClick={() => customerSetTab('checkout')}>
              Checkout
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
