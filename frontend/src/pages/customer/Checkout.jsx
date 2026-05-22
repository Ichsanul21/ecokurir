import { useState } from 'react'
import { useStore, ZONE_RATES } from '../../store'
import { Button } from '../../ui/Button'
import { ArrowLeft, MapPin, Wallet, Banknote, Check, Store } from 'lucide-react'

export default function CustomerCheckout() {
  const { cart, getCartTotal, customerCheckout, selectedUmkm, customerSetTab, customer } = useStore()
  const [form, setForm] = useState({
    deliveryType: 'internal',
    zone: 'zona_a',
    address: '',
    lat: -0.4982,
    lng: 117.1456,
    paymentMethod: 'customer_wallet',
    tipAmount: 0,
  })

  const itemsTotal = getCartTotal()
  const fee = form.deliveryType === 'internal' ? (ZONE_RATES[form.zone] || 3000) : (form.zone === 'eksternal_close' ? 10000 : 15000)
  const customerPayable = itemsTotal + form.tipAmount

  const handleSubmit = () => {
    const ok = customerCheckout({ umkmId: selectedUmkm?.id, umkmName: selectedUmkm?.name, ...form })
    if (ok) customerSetTab('orders')
  }

  const tipPresets = [0, 2000, 5000, 10000]

  return (
    <div className="min-h-screen bg-bg pb-32">
      <div className="bg-bg-elevated border-b border-border px-4 py-4">
        <button onClick={() => customerSetTab('cart')} className="flex items-center gap-1 text-text-tertiary hover:text-text-primary text-sm transition">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>
        <h1 className="text-lg font-semibold text-text-primary mt-1">Checkout</h1>
      </div>

      <div className="px-4 py-4 space-y-4">
        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <h3 className="text-sm font-semibold text-text-primary mb-3">Tipe Pengiriman</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'internal', label: 'Dalam Teras' },
              { id: 'external', label: 'Luar Teras' },
            ].map((type) => (
              <button
                key={type.id}
                onClick={() => setForm({ ...form, deliveryType: type.id })}
                className={`p-4 rounded-xl border-2 text-center transition-all ${
                  form.deliveryType === type.id
                    ? 'border-accent bg-accent-subtle'
                    : 'border-border hover:border-border-hover'
                }`}
              >
                <div className="text-sm font-semibold text-text-primary">{type.label}</div>
              </button>
            ))}
          </div>
        </div>

        {form.deliveryType === 'internal' ? (
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
            <h3 className="text-sm font-semibold text-text-primary mb-3">Tujuan Zona</h3>
            <select
              value={form.zone}
              onChange={(e) => setForm({ ...form, zone: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-bg-elevated text-sm text-text-primary outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition mb-3"
            >
              <option value="zona_a">Zona A - Food Court (Rp 3.000)</option>
              <option value="zona_b">Zona B - Tenant Kopi (Rp 4.000)</option>
              <option value="zona_c">Zona C - Outdoor (Rp 5.000)</option>
              <option value="zona_d">Zona D - Lantai 2 (Rp 5.000)</option>
            </select>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-bg-elevated text-sm text-text-primary placeholder:text-text-tertiary outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
              placeholder="No Meja / Keterangan (opsional)"
            />
          </div>
        ) : (
          <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
            <h3 className="text-sm font-semibold text-text-primary mb-3">Alamat Pengiriman</h3>
            <div className="flex gap-2 mb-3">
              {['eksternal_close', 'eksternal_far'].map((z) => (
                <button
                  key={z}
                  onClick={() => setForm({ ...form, zone: z })}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition ${
                    form.zone === z ? 'border-accent bg-accent-subtle text-accent' : 'border-border text-text-secondary'
                  }`}
                >
                  {z === 'eksternal_close' ? 'Dekat (Rp 10.000)' : 'Jauh (Rp 15.000)'}
                </button>
              ))}
            </div>
            <textarea
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-bg-elevated text-sm text-text-primary placeholder:text-text-tertiary outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition resize-none"
              rows={3}
              placeholder="Jalan, patokan, nomor rumah..."
            />
          </div>
        )}

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <h3 className="text-sm font-semibold text-text-primary mb-3">Pembayaran</h3>
          <div className="space-y-2">
            {[
              { id: 'customer_wallet', icon: Wallet, label: 'Saldo EcoKurir', sub: `Saldo: Rp ${customer.balance.toLocaleString('id-ID')}` },
              { id: 'customer_cod', icon: Banknote, label: 'COD (Cash)', sub: 'Bayar saat diterima' },
            ].map((pm) => {
              const Icon = pm.icon
              return (
                <button
                  key={pm.id}
                  onClick={() => setForm({ ...form, paymentMethod: pm.id })}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center gap-3 ${
                    form.paymentMethod === pm.id
                      ? 'border-accent bg-accent-subtle'
                      : 'border-border hover:border-border-hover'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    form.paymentMethod === pm.id ? 'bg-accent text-white' : 'bg-bg-subtle text-text-secondary'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-text-primary">{pm.label}</p>
                    <p className="text-xs text-text-tertiary">{pm.sub}</p>
                  </div>
                  {form.paymentMethod === pm.id && <Check className="w-5 h-5 text-accent" />}
                </button>
              )
            })}
          </div>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <h3 className="text-sm font-semibold text-text-primary mb-3">Tip untuk Kurir (Opsional)</h3>
          <div className="grid grid-cols-4 gap-2">
            {tipPresets.map((v) => (
              <button
                key={v}
                onClick={() => setForm({ ...form, tipAmount: v })}
                className={`py-2.5 rounded-lg text-xs font-semibold border transition ${
                  form.tipAmount === v
                    ? 'border-accent bg-accent-subtle text-accent'
                    : 'border-border text-text-secondary hover:bg-bg-subtle'
                }`}
              >
                {v === 0 ? 'Tidak' : `Rp ${(v/1000).toFixed(0)}k`}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-bg-elevated rounded-xl border border-border shadow-sm p-4">
          <h3 className="text-sm font-semibold text-text-primary mb-3">Ringkasan</h3>
          <div className="space-y-2 text-sm">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between text-text-secondary">
                <span>{item.qty}x {item.name}</span>
                <span>Rp {(item.price * item.qty).toLocaleString('id-ID')}</span>
              </div>
            ))}
            <div className="border-t border-border pt-2 flex justify-between font-medium">
              <span className="text-text-secondary">Subtotal</span>
              <span className="text-text-primary">Rp {itemsTotal.toLocaleString('id-ID')}</span>
            </div>
            {form.tipAmount > 0 && (
              <div className="flex justify-between font-medium">
                <span className="text-text-secondary">Tip</span>
                <span className="text-text-primary">Rp {form.tipAmount.toLocaleString('id-ID')}</span>
              </div>
            )}
            <div className="flex justify-between font-medium">
              <span className="text-text-secondary">Ongkir (dibayar UMKM)</span>
              <span className="text-text-primary">Rp {fee.toLocaleString('id-ID')}</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between font-bold text-base">
              <span className="text-text-primary">Customer Bayar</span>
              <span className="text-accent">Rp {customerPayable.toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-16 left-0 right-0 z-40">
        <div className="max-w-lg mx-auto px-4">
          <Button
            variant="primary"
            size="lg"
            className="w-full shadow-lg"
            onClick={handleSubmit}
            disabled={form.paymentMethod === 'customer_wallet' && customer.balance < customerPayable}
          >
            Bayar Rp {customerPayable.toLocaleString('id-ID')}
          </Button>
        </div>
      </div>
    </div>
  )
}
