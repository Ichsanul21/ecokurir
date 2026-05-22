import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const genCode = (n) => {
  const d = new Date().toISOString().slice(2, 10).replace(/-/g, '')
  return `ECO-${d}-${String(n + 1).padStart(3, '0')}`
}

const genTxRef = () => {
  const d = new Date().toISOString().slice(2, 10).replace(/-/g, '')
  return `WT-${d}-${String(Math.floor(Math.random() * 999)).padStart(3, '0')}`
}

const ZONE_RATES = {
  zona_a: 3000,
  zona_b: 4000,
  zona_c: 5000,
  zona_d: 5000,
  eksternal_close: 10000,
  eksternal_far: 15000,
}

const BASE_PAY = 2000
const STATUS_ORDER = ['pending', 'confirmed', 'searching_courier', 'assigned', 'picked_up', 'in_transit', 'delivered']

const UMKM_SEED = [
  {
    id: 1, name: 'Warung Bu Rina', zone: 'zona_d', floor: 2, category: 'Kuliner',
    rating: 4.8, ratingCount: 124, image: '/placeholder-umkm.jpg', isOpen: true,
    description: 'Masakan rumahan khas Samarinda dengan cita rasa autentik',
    operatingHours: { open: '08:00', close: '22:00' },
    menu: [
      { id: 101, name: 'Nasi Goreng Spesial', price: 15000, category: 'Makanan', desc: 'Dengan telur dan ayam', photo: '/placeholder-food.jpg', isAvailable: true, isFeatured: true },
      { id: 102, name: 'Mie Ayam Bakso', price: 12000, category: 'Makanan', desc: 'Mie ayam + bakso sapi', photo: '/placeholder-food.jpg', isAvailable: true, isFeatured: false },
      { id: 103, name: 'Es Teh Manis', price: 5000, category: 'Minuman', desc: 'Es teh segar', photo: '/placeholder-drink.jpg', isAvailable: true, isFeatured: false },
      { id: 104, name: 'Jus Alpukat', price: 10000, category: 'Minuman', desc: 'Alpukat kental', photo: '/placeholder-drink.jpg', isAvailable: true, isFeatured: true },
      { id: 105, name: 'Ayam Bakar', price: 18000, category: 'Makanan', desc: 'Ayam bakar madu', photo: '/placeholder-food.jpg', isAvailable: true, isFeatured: false },
    ],
  },
  {
    id: 2, name: 'Kopi Bukit Soeharto', zone: 'zona_b', floor: 1, category: 'Minuman',
    rating: 4.9, ratingCount: 89, image: '/placeholder-umkm.jpg', isOpen: true,
    description: 'Kopi single origin dari lereng Bukit Soeharto',
    operatingHours: { open: '07:00', close: '23:00' },
    menu: [
      { id: 201, name: 'Kopi Hitam', price: 8000, category: 'Kopi', desc: 'Single origin arabika', photo: '/placeholder-drink.jpg', isAvailable: true, isFeatured: true },
      { id: 202, name: 'Cappuccino', price: 15000, category: 'Kopi', desc: 'Espresso + susu steamed', photo: '/placeholder-drink.jpg', isAvailable: true, isFeatured: false },
      { id: 203, name: 'Roti Bakar', price: 12000, category: 'Snack', desc: 'Roti bakar coklat keju', photo: '/placeholder-food.jpg', isAvailable: true, isFeatured: false },
      { id: 204, name: 'Matcha Latte', price: 18000, category: 'Kopi', desc: 'Matcha premium + susu', photo: '/placeholder-drink.jpg', isAvailable: true, isFeatured: true },
    ],
  },
  {
    id: 3, name: 'Anyaman Dayak Modern', zone: 'zona_a', floor: 1, category: 'Kerajinan',
    rating: 4.7, ratingCount: 56, image: '/placeholder-umkm.jpg', isOpen: true,
    description: 'Kerajinan tangan Dayak modern untuk gaya hidup kontemporer',
    operatingHours: { open: '09:00', close: '21:00' },
    menu: [
      { id: 301, name: 'Tas Anyaman', price: 85000, category: 'Tas', desc: 'Anyaman rotan alami', photo: '/placeholder-product.jpg', isAvailable: true, isFeatured: true },
      { id: 302, name: 'Topi Dayak', price: 45000, category: 'Aksesoris', desc: 'Topi tradisional modern', photo: '/placeholder-product.jpg', isAvailable: true, isFeatured: false },
      { id: 303, name: 'Place Mat Rotan', price: 35000, category: 'Rumah', desc: 'Tatakan meja rotan', photo: '/placeholder-product.jpg', isAvailable: true, isFeatured: false },
    ],
  },
  {
    id: 4, name: 'Sate Madura Pak Hasan', zone: 'zona_c', floor: 1, category: 'Kuliner',
    rating: 4.6, ratingCount: 201, image: '/placeholder-umkm.jpg', isOpen: true,
    description: 'Sate Madura asli dengan bumbu kacang khas',
    operatingHours: { open: '10:00', close: '22:00' },
    menu: [
      { id: 401, name: 'Sate Ayam 10 Tusuk', price: 25000, category: 'Makanan', desc: 'Sate ayam bumbu kacang', photo: '/placeholder-food.jpg', isAvailable: true, isFeatured: true },
      { id: 402, name: 'Sate Kambing 10 Tusuk', price: 35000, category: 'Makanan', desc: 'Sate kambing empuk', photo: '/placeholder-food.jpg', isAvailable: true, isFeatured: true },
      { id: 403, name: 'Lontong', price: 5000, category: 'Makanan', desc: 'Lontong pelengkap', photo: '/placeholder-food.jpg', isAvailable: true, isFeatured: false },
    ],
  },
  {
    id: 5, name: 'Bakso President', zone: 'zona_a', floor: 1, category: 'Kuliner',
    rating: 4.8, ratingCount: 312, image: '/placeholder-umkm.jpg', isOpen: false,
    description: 'Bakso legendaris Teras Samarinda sejak 1995',
    operatingHours: { open: '08:00', close: '20:00' },
    menu: [
      { id: 501, name: 'Bakso Urat', price: 15000, category: 'Makanan', desc: 'Bakso urat jumbo', photo: '/placeholder-food.jpg', isAvailable: true, isFeatured: true },
      { id: 502, name: 'Bakso Telur', price: 18000, category: 'Makanan', desc: 'Bakso isi telur', photo: '/placeholder-food.jpg', isAvailable: true, isFeatured: false },
      { id: 503, name: 'Es Jeruk', price: 6000, category: 'Minuman', desc: 'Es jeruk segar', photo: '/placeholder-drink.jpg', isAvailable: true, isFeatured: false },
    ],
  },
]

const KURIR_SEED = [
  { id: 1, name: 'Budi', phone: '081234567890', plate: 'KT 1234 AB', brand: 'Volta EV-200', battery: 85, online: false, lat: 50, lng: 50, status: 'available', shiftStart: null, ordersToday: 5, rating: 4.8 },
  { id: 2, name: 'Andi', phone: '081234567891', plate: 'KT 5678 CD', brand: 'Gesits', battery: 45, online: true, lat: 30, lng: 70, status: 'in_use', shiftStart: '08:00', ordersToday: 8, rating: 4.6 },
  { id: 3, name: 'Siti', phone: '081234567892', plate: 'KT 9012 EF', brand: 'Volta EV-200', battery: 15, online: true, lat: 80, lng: 20, status: 'available', shiftStart: '10:00', ordersToday: 3, rating: 4.9 },
]

export const useStore = create(
  persist(
    (set, get) => ({
      role: 'customer',
      toasts: [],
      showTopupModal: false,
      topupRole: 'customer',
      detailOrder: null,
      showCartReplaceModal: false,
      pendingCartItem: null,

      customer: {
        loggedIn: false,
        phone: '081234567890',
        name: 'Sinta',
        email: 'sinta@email.com',
        tab: 'home',
        balance: 75000,
        transactions: [],
        orders: [],
        addresses: [
          { id: 1, label: 'Rumah', address: 'Jl. Juanda No. 12, Kel. Sungai Pinang', lat: -0.4982, lng: 117.1456, zone: 'zona_a', isDefault: true },
        ],
        notifications: [],
      },

      cart: {
        umkmId: null,
        umkmName: '',
        items: [],
      },

      selectedUmkm: null,

      kurir: {
        loggedIn: false,
        phone: '081234567890',
        name: 'Budi',
        plate: 'KT 1234 AB',
        brand: 'Volta EV-200',
        online: false,
        battery: 85,
        batteryInput: 85,
        maintIssue: '',
        tab: 'home',
        step: 0,
        shiftStarted: false,
        shiftStart: null,
        stats: { orders: 0, earnings: 0, codCollected: 0 },
        completedOrders: [],
        balance: 50000,
        transactions: [],
        notifications: [],
      },

      activeOrder: null,

      umkm: {
        loggedIn: false,
        phone: '081234567890',
        name: 'Warung Bu Rina',
        tab: 'dashboard',
        balance: 30000,
        isOpen: true,
        transactions: [],
        notifications: [],
        description: 'Masakan rumahan khas Samarinda dengan cita rasa autentik',
        operatingHours: { open: '08:00', close: '22:00' },
      },

      admin: {
        loggedIn: false,
        tab: 'map',
        kurirList: [...KURIR_SEED],
        notifications: [],
      },

      toast: (msg, type = 'info') => {
        const id = Date.now()
        set((s) => ({ toasts: [...s.toasts, { id, msg, type }] }))
        setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3500)
      },

      setRole: (role) => set({ role }),
      resetAll: () => { localStorage.removeItem('ecokurir-store-v2'); location.reload() },

      customerLogin: () => {
        set((s) => ({ customer: { ...s.customer, loggedIn: true } }))
        get().toast('Login Berhasil! Selamat datang, Sinta', 'success')
      },
      customerLogout: () => {
        set((s) => ({
          customer: { ...s.customer, loggedIn: false, tab: 'home' },
          cart: { umkmId: null, umkmName: '', items: [] },
          selectedUmkm: null,
        }))
        get().toast('Logout berhasil', 'info')
      },
      customerSetTab: (tab) => set((s) => ({ customer: { ...s.customer, tab } })),

      selectUmkm: (umkm) => set({ selectedUmkm: umkm }),
      backToHome: () => set({ selectedUmkm: null }),

      addToCart: (item, umkmId, umkmName) => {
        const { cart } = get()
        if (cart.items.length > 0 && cart.umkmId !== umkmId) {
          set({ showCartReplaceModal: true, pendingCartItem: { ...item, umkmId, umkmName } })
          return
        }
        set((s) => {
          const exist = s.cart.items.find((c) => c.id === item.id)
          if (exist) {
            return { cart: { ...s.cart, items: s.cart.items.map((c) => c.id === item.id ? { ...c, qty: c.qty + 1 } : c) } }
          }
          return { cart: { umkmId, umkmName, items: [...s.cart.items, { ...item, qty: 1 }] } }
        })
        get().toast(`${item.name} ditambahkan ke keranjang`, 'success')
      },
      confirmCartReplace: () => {
        const { pendingCartItem } = get()
        if (!pendingCartItem) return
        set({
          cart: { umkmId: pendingCartItem.umkmId, umkmName: pendingCartItem.umkmName, items: [{ ...pendingCartItem, qty: 1 }] },
          showCartReplaceModal: false,
          pendingCartItem: null,
        })
        get().toast(`Keranjang diganti dengan ${pendingCartItem.umkmName}`, 'info')
      },
      cancelCartReplace: () => set({ showCartReplaceModal: false, pendingCartItem: null }),

      updateCartQty: (id, qty) => {
        if (qty <= 0) {
          set((s) => {
            const newItems = s.cart.items.filter((c) => c.id !== id)
            return { cart: newItems.length === 0 ? { umkmId: null, umkmName: '', items: [] } : { ...s.cart, items: newItems } }
          })
          return
        }
        set((s) => ({ cart: { ...s.cart, items: s.cart.items.map((c) => c.id === id ? { ...c, qty } : c) } }))
      },
      getCartTotal: () => get().cart.items.reduce((s, c) => s + c.price * c.qty, 0),
      getCartCount: () => get().cart.items.reduce((s, c) => s + c.qty, 0),
      clearCart: () => set({ cart: { umkmId: null, umkmName: '', items: [] } }),

      customerCheckout: (data) => {
        const { customer, cart } = get()
        const itemsTotal = get().getCartTotal()
        const tipAmount = data.tipAmount || 0
        const fee = data.deliveryType === 'internal' ? (ZONE_RATES[data.zone] || 3000) : (data.zone === 'eksternal_close' ? 10000 : 15000)
        const customerPayable = itemsTotal + tipAmount

        if (data.paymentMethod === 'customer_wallet' && customer.balance < customerPayable) {
          get().toast('Saldo tidak cukup! Silakan top up terlebih dahulu.', 'error')
          return false
        }
        if (!data.address?.trim()) {
          get().toast('Isi alamat pengiriman!', 'error')
          return false
        }

        let newBalance = customer.balance
        let newTx = [...customer.transactions]
        if (data.paymentMethod === 'customer_wallet') {
          newBalance -= customerPayable
          newTx.unshift({
            id: Date.now(), ref: genTxRef(), type: 'debit', amount: customerPayable,
            desc: `Order ${genCode(customer.orders.length)}`,
            balance_after: newBalance, created_at: new Date().toISOString(),
          })
        }

        const order = {
          id: Date.now(),
          order_code: genCode(customer.orders.length),
          customer_name: customer.name,
          customer_id: 1,
          umkm_id: data.umkmId,
          umkm_name: data.umkmName,
          kurir_name: null,
          kurir_phone_masked: null,
          kurir_motor_plate: null,
          status: 'pending',
          delivery_type: data.deliveryType,
          delivery_zone_code: data.zone,
          delivery_address: data.address,
          lat: data.lat || -0.4982,
          lng: data.lng || 117.1456,
          payment_method: data.paymentMethod,
          payment_status: 'unpaid',
          items_total: itemsTotal,
          delivery_fee: fee,
          tip_amount: tipAmount,
          grand_total: itemsTotal + fee + tipAmount,
          customer_payable: customerPayable,
          items: cart.items.map((c) => ({ id: c.id, name: c.name, qty: c.qty, price: c.price, notes: c.notes || '' })),
          created_at: new Date().toISOString(),
          timeline: [{ status: 'pending', timestamp: new Date().toISOString() }],
          pod_pickup: null,
          pod_delivery: null,
          rating: null,
          review: null,
          cod_amount: null,
        }

        set({
          customer: { ...customer, orders: [order, ...customer.orders], balance: newBalance, transactions: newTx },
          cart: { umkmId: null, umkmName: '', items: [] },
          selectedUmkm: null,
        })
        get().toast('Pesanan dibuat! Menunggu konfirmasi UMKM...', 'success')

        setTimeout(() => {
          set((s) => ({
            customer: {
              ...s.customer,
              orders: s.customer.orders.map((o) =>
                o.id === order.id ? { ...o, status: 'confirmed', timeline: [...o.timeline, { status: 'confirmed', timestamp: new Date().toISOString() }] } : o
              ),
            },
          }))
          get().toast('UMKM mengkonfirmasi pesanan!', 'success')

          setTimeout(() => {
            set((s) => ({
              customer: {
                ...s.customer,
                orders: s.customer.orders.map((o) =>
                  o.id === order.id ? { ...o, status: 'searching_courier', timeline: [...o.timeline, { status: 'searching_courier', timestamp: new Date().toISOString() }] } : o
                ),
              },
            }))
            get().toast('Mencari kurir terdekat...', 'info')

            setTimeout(() => {
              set((s) => ({
                customer: {
                  ...s.customer,
                  orders: s.customer.orders.map((o) =>
                    o.id === order.id ? { ...o, status: 'assigned', kurir_name: 'Mas Budi', kurir_phone_masked: '0812-XXXX-3456', kurir_motor_plate: 'KT 1234 AB', timeline: [...o.timeline, { status: 'assigned', timestamp: new Date().toISOString() }] } : o
                  ),
                },
              }))
              get().toast('Kurir ditemukan: Mas Budi', 'success')

              if (get().role === 'kurir' && get().kurir.online) {
                const updated = get().customer.orders.find((o) => o.id === order.id)
                if (updated) get().kurirAcceptOrder(updated)
              }

              setTimeout(() => {
                if (get().role === 'kurir' && get().kurir.online && get().activeOrder?.id === order.id) {
                  get().kurirNextStep()
                  setTimeout(() => { if (get().activeOrder?.id === order.id) get().kurirNextStep() }, 3000)
                  setTimeout(() => { if (get().activeOrder?.id === order.id) get().kurirNextStep() }, 6000)
                  setTimeout(() => { if (get().activeOrder?.id === order.id) get().kurirNextStep() }, 9000)
                }
              }, 2000)
            }, 4000)
          }, 3000)
        }, 5000)

        return true
      },

      cancelCustomerOrder: (orderId) => {
        const { customer } = get()
        const order = customer.orders.find((o) => o.id === orderId)
        if (!order) return

        let penaltyFee = 0
        let refundAmount = order.items_total + (order.tip_amount || 0)

        if (['assigned'].includes(order.status)) {
          penaltyFee = 3000
          refundAmount = order.items_total + (order.tip_amount || 0) - penaltyFee
        } else if (['picked_up', 'in_transit'].includes(order.status)) {
          penaltyFee = 3000 + order.delivery_fee
          refundAmount = order.items_total + (order.tip_amount || 0) - penaltyFee
        } else if (['pending', 'confirmed', 'searching_courier'].includes(order.status)) {
          penaltyFee = 0
          refundAmount = order.items_total + (order.tip_amount || 0)
        } else {
          get().toast('Tidak bisa batalkan pesanan ini', 'error')
          return
        }

        let newBalance = customer.balance
        let newTx = [...customer.transactions]
        if (order.payment_method === 'customer_wallet') {
          newBalance += refundAmount
          if (penaltyFee > 0) {
            newTx.unshift({
              id: Date.now(), ref: genTxRef(), type: 'debit', amount: penaltyFee,
              desc: `Penalti pembatalan ${order.order_code}`,
              balance_after: newBalance, created_at: new Date().toISOString(),
            })
          }
          newTx.unshift({
            id: Date.now() + 1, ref: genTxRef(), type: 'credit', amount: refundAmount,
            desc: `Refund ${order.order_code}`,
            balance_after: newBalance, created_at: new Date().toISOString(),
          })
        }

        set({
          customer: {
            ...customer,
            orders: customer.orders.map((o) => o.id === orderId ? { ...o, status: 'cancelled' } : o),
            balance: newBalance,
            transactions: newTx,
          },
          detailOrder: null,
        })
        get().toast(penaltyFee > 0 ? `Pesanan dibatalkan. Penalti: Rp ${penaltyFee.toLocaleString('id-ID')}` : 'Pesanan dibatalkan. Refund penuh.', 'info')
      },

      customerTopup: (amount) => {
        if (amount <= 0) { get().toast('Masukkan jumlah top up', 'error'); return }
        set((s) => ({
          customer: {
            ...s.customer,
            balance: s.customer.balance + amount,
            transactions: [
              { id: Date.now(), ref: genTxRef(), type: 'credit', amount, desc: 'Top Up QRIS', balance_after: s.customer.balance + amount, created_at: new Date().toISOString() },
              ...s.customer.transactions,
            ],
          },
          showTopupModal: false,
          topupRole: 'customer',
        }))
        get().toast(`Top Up berhasil! +Rp ${amount.toLocaleString('id-ID')}`, 'success')
      },

      rateOrder: (orderId, stars, review) => {
        set((s) => ({
          customer: {
            ...s.customer,
            orders: s.customer.orders.map((o) => o.id === orderId ? { ...o, rating: stars, review } : o),
          },
        }))
        get().toast('Terima kasih atas ratingnya!', 'success')
      },

      addAddress: (addr) => {
        set((s) => ({
          customer: {
            ...s.customer,
            addresses: [...s.customer.addresses, { ...addr, id: Date.now() }],
          },
        }))
        get().toast('Alamat ditambahkan', 'success')
      },
      updateAddress: (id, data) => {
        set((s) => ({
          customer: {
            ...s.customer,
            addresses: s.customer.addresses.map((a) => a.id === id ? { ...a, ...data } : a),
          },
        }))
      },
      deleteAddress: (id) => {
        set((s) => ({
          customer: {
            ...s.customer,
            addresses: s.customer.addresses.filter((a) => a.id !== id),
          },
        }))
      },
      setDefaultAddress: (id) => {
        set((s) => ({
          customer: {
            ...s.customer,
            addresses: s.customer.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
          },
        }))
      },

      updateCustomerProfile: (data) => {
        set((s) => ({ customer: { ...s.customer, ...data } }))
        get().toast('Profil diperbarui', 'success')
      },

      kurirLogin: (phone, password) => {
        if (!phone || !password) { get().toast('Isi no HP dan password', 'error'); return false }
        set((s) => ({ kurir: { ...s.kurir, loggedIn: true, phone } }))
        get().toast('Login Berhasil! Selamat datang, Budi', 'success')
        return true
      },
      kurirLogout: () => {
        set((s) => ({
          kurir: { ...s.kurir, loggedIn: false, online: false, shiftStarted: false, tab: 'home' },
          activeOrder: null,
        }))
        get().toast('Logout berhasil', 'info')
      },
      kurirSetTab: (tab) => set((s) => ({ kurir: { ...s.kurir, tab } })),

      kurirStartShift: () => {
        const { kurir } = get()
        if (kurir.batteryInput < 20) { get().toast('Baterai terlalu rendah! Minimal 20%', 'error'); return }
        set((s) => ({
          kurir: { ...s.kurir, shiftStarted: true, shiftStart: new Date().toISOString(), battery: s.kurir.batteryInput },
          admin: { ...s.admin, kurirList: s.admin.kurirList.map((k) => k.id === 1 ? { ...k, battery: s.kurir.batteryInput, shiftStart: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) } : k) },
        }))
        get().toast(`Shift dimulai! Baterai: ${kurir.batteryInput}%`, 'success')
      },
      kurirEndShift: () => {
        const { kurir } = get()
        set((s) => ({
          kurir: { ...s.kurir, shiftStarted: false, online: false, shiftStart: null },
          admin: { ...s.admin, kurirList: s.admin.kurirList.map((k) => k.id === 1 ? { ...k, online: false } : k) },
        }))
        get().toast(`Shift selesai! Order: ${kurir.stats.orders}, Pendapatan: Rp ${kurir.stats.earnings.toLocaleString('id-ID')}`, 'success')
      },

      kurirToggleOnline: () => {
        const { kurir } = get()
        if (!kurir.shiftStarted) { get().toast('Mulai shift dulu!', 'error'); return }
        if (kurir.battery < 20) { get().toast('Baterai < 20%! Tidak bisa online.', 'error'); return }
        const newOnline = !kurir.online
        set((s) => ({
          kurir: { ...s.kurir, online: newOnline },
          admin: { ...s.admin, kurirList: s.admin.kurirList.map((k) => k.id === 1 ? { ...k, online: newOnline } : k) },
        }))
        get().toast(newOnline ? 'Status: ONLINE - Menerima order' : 'Status: OFFLINE', 'info')
      },

      kurirUpdateBattery: () => {
        const { kurir } = get()
        if (kurir.batteryInput < 0 || kurir.batteryInput > 100) { get().toast('Baterai harus 0-100%', 'error'); return }
        const newBat = kurir.batteryInput
        const newOnline = newBat < 20 ? false : kurir.online
        set((s) => ({
          kurir: { ...s.kurir, battery: newBat, online: newOnline },
          admin: { ...s.admin, kurirList: s.admin.kurirList.map((k) => k.id === 1 ? { ...k, battery: newBat, online: newOnline } : k) },
        }))
        if (newBat < 20 && kurir.online) get().toast('Baterai rendah! Auto offline.', 'error')
        else get().toast(`Baterai diupdate: ${newBat}%`, 'success')
      },

      kurirReportMaintenance: () => {
        const { kurir } = get()
        if (!kurir.maintIssue.trim()) { get().toast('Isi deskripsi kerusakan', 'error'); return }
        set((s) => ({
          admin: { ...s.admin, kurirList: s.admin.kurirList.map((k) => k.id === 1 ? { ...k, status: 'maintenance' } : k) },
          kurir: { ...s.kurir, maintIssue: '', online: false },
        }))
        get().toast('Laporan kerusakan terkirim!', 'success')
      },

      kurirAcceptOrder: (order) => {
        set({
          activeOrder: { ...order, status: 'assigned' },
          kurir: { ...get().kurir, step: 0, tab: 'active' },
        })
        get().toast('Order baru diterima!', 'success')
      },

      kurirNextStep: () => {
        const { activeOrder, kurir } = get()
        if (!activeOrder) return
        let newStatus = activeOrder.status
        let newStep = kurir.step

        if (kurir.step === 0) {
          newStatus = 'assigned'
          newStep = 1
          get().toast('Sampai di UMKM', 'success')
        } else if (kurir.step === 1) {
          newStatus = 'picked_up'
          newStep = 2
          get().toast('Foto pickup tersimpan', 'success')
        } else if (kurir.step === 2) {
          newStatus = 'in_transit'
          newStep = 3
          get().toast('Mengantar ke customer...', 'success')
        } else if (kurir.step === 3) {
          newStatus = 'delivered'
          newStep = 4
          get().kurirCompleteOrder(newStatus)
          return
        }

        const timeline = [...(activeOrder.timeline || []), { status: newStatus, timestamp: new Date().toISOString() }]

        set((s) => ({
          customer: {
            ...s.customer,
            orders: s.customer.orders.map((o) => o.id === activeOrder.id ? { ...o, status: newStatus, timeline } : o),
          },
          activeOrder: { ...activeOrder, status: newStatus, timeline },
          kurir: { ...kurir, step: newStep },
        }))
      },

      kurirCompleteOrder: (status) => {
        const { activeOrder, kurir, customer, umkm } = get()
        const tipAmount = activeOrder.tip_amount || 0
        const deliveryFee = activeOrder.delivery_fee
        const basePay = BASE_PAY
        const kurirEarning = basePay + tipAmount

        let newUmkmBalance = umkm.balance - deliveryFee
        let newUmkmTx = [...umkm.transactions]
        newUmkmTx.unshift({
          id: Date.now(), ref: genTxRef(), type: 'debit', amount: deliveryFee,
          desc: `Ongkir ${activeOrder.order_code}`,
          balance_after: newUmkmBalance, created_at: new Date().toISOString(),
        })

        if (activeOrder.payment_method === 'customer_wallet') {
          newUmkmBalance += activeOrder.items_total
          newUmkmTx.unshift({
            id: Date.now() + 1, ref: genTxRef(), type: 'credit', amount: activeOrder.items_total,
            desc: `Pembayaran ${activeOrder.order_code}`,
            balance_after: newUmkmBalance, created_at: new Date().toISOString(),
          })
        }

        let newKurirBalance = kurir.balance + kurirEarning
        let newKurirTx = [...kurir.transactions]
        newKurirTx.unshift({
          id: Date.now(), ref: genTxRef(), type: 'credit', amount: kurirEarning,
          desc: `Order ${activeOrder.order_code} (base: ${basePay} + tip: ${tipAmount})`,
          balance_after: newKurirBalance, created_at: new Date().toISOString(),
        })

        const timeline = [...(activeOrder.timeline || []), { status: 'delivered', timestamp: new Date().toISOString() }]
        const paymentStatus = activeOrder.payment_method === 'customer_cod' ? 'paid' : 'settled'

        set({
          customer: {
            ...customer,
            orders: customer.orders.map((o) =>
              o.id === activeOrder.id ? { ...o, status: 'delivered', paymentStatus, timeline, pod_delivery: 'pod_photo.jpg' } : o
            ),
          },
          umkm: { ...umkm, balance: newUmkmBalance, transactions: newUmkmTx },
          kurir: {
            ...kurir,
            step: 4,
            stats: { orders: kurir.stats.orders + 1, earnings: kurir.stats.earnings + kurirEarning, codCollected: kurir.stats.codCollected + (activeOrder.payment_method === 'customer_cod' ? activeOrder.items_total + tipAmount : 0) },
            completedOrders: [...kurir.completedOrders, { ...activeOrder, status: 'delivered' }],
            battery: Math.max(0, kurir.battery - 2),
            balance: newKurirBalance,
            transactions: newKurirTx,
          },
          activeOrder: null,
        })
        get().toast(`Order selesai! +Rp ${kurirEarning.toLocaleString('id-ID')}`, 'success')
        setTimeout(() => set((s) => ({ kurir: { ...s.kurir, step: 0, tab: 'home' } })), 1500)
      },

      kurirWithdraw: (amount) => {
        if (amount < 50000) { get().toast('Minimum penarikan Rp 50.000', 'error'); return }
        const { kurir } = get()
        if (kurir.balance < amount) { get().toast('Saldo tidak cukup', 'error'); return }
        set((s) => ({
          kurir: {
            ...s.kurir,
            balance: s.kurir.balance - amount,
            transactions: [
              { id: Date.now(), ref: genTxRef(), type: 'debit', amount, desc: 'Penarikan ke rekening', balance_after: s.kurir.balance - amount, created_at: new Date().toISOString() },
              ...s.kurir.transactions,
            ],
          },
        }))
        get().toast(`Penarikan Rp ${amount.toLocaleString('id-ID')} diproses`, 'success')
      },

      updateKurirProfile: (data) => {
        set((s) => ({ kurir: { ...s.kurir, ...data } }))
        get().toast('Profil diperbarui', 'success')
      },

      umkmLogin: () => {
        set((s) => ({ umkm: { ...s.umkm, loggedIn: true } }))
        get().toast('Login Berhasil! Selamat datang, Bu Rina', 'success')
      },
      umkmLogout: () => {
        set((s) => ({ umkm: { ...s.umkm, loggedIn: false, tab: 'dashboard' } }))
        get().toast('Logout berhasil', 'info')
      },
      umkmSetTab: (tab) => set((s) => ({ umkm: { ...s.umkm, tab } })),

      umkmToggleOpen: () => {
        set((s) => {
          const nextOpen = !s.umkm.isOpen
          setTimeout(() => get().toast(nextOpen ? 'Toko dibuka' : 'Toko ditutup', 'info'), 0)
          return { umkm: { ...s.umkm, isOpen: nextOpen } }
        })
      },

      umkmConfirmOrder: (orderId) => {
        set((s) => ({
          customer: {
            ...s.customer,
            orders: s.customer.orders.map((o) =>
              o.id === orderId ? { ...o, status: 'searching_courier', timeline: [...o.timeline, { status: 'searching_courier', timestamp: new Date().toISOString() }] } : o
            ),
          },
        }))
        get().toast('Pesanan dikonfirmasi! Mencari kurir...', 'success')

        setTimeout(() => {
          set((s) => ({
            customer: {
              ...s.customer,
              orders: s.customer.orders.map((o) =>
                o.id === orderId ? { ...o, status: 'assigned', kurir_name: 'Mas Budi', kurir_phone_masked: '0812-XXXX-3456', kurir_motor_plate: 'KT 1234 AB', timeline: [...o.timeline, { status: 'assigned', timestamp: new Date().toISOString() }] } : o
              ),
            },
          }))
          get().toast('Kurir ditemukan: Mas Budi', 'success')

          if (get().role === 'kurir' && get().kurir.online) {
            const updated = get().customer.orders.find((o) => o.id === orderId)
            if (updated) get().kurirAcceptOrder(updated)
          }
        }, 3000)
      },

      umkmTopup: (amount) => {
        if (amount <= 0) { get().toast('Masukkan jumlah top up', 'error'); return }
        set((s) => ({
          umkm: {
            ...s.umkm,
            balance: s.umkm.balance + amount,
            transactions: [
              { id: Date.now(), ref: genTxRef(), type: 'credit', amount, desc: 'Top Up QRIS', balance_after: s.umkm.balance + amount, created_at: new Date().toISOString() },
              ...s.umkm.transactions,
            ],
          },
          showTopupModal: false,
          topupRole: 'umkm',
        }))
        get().toast(`Top Up berhasil! +Rp ${amount.toLocaleString('id-ID')}`, 'success')
      },

      addMenuItem: (item) => {
        set((s) => {
          const umkmData = UMKM_SEED.find((u) => u.id === 1)
          if (!umkmData) return s
          const newItem = { ...item, id: Date.now(), isAvailable: true, isFeatured: false }
          umkmData.menu.push(newItem)
          return {}
        })
        get().toast('Menu ditambahkan', 'success')
      },
      updateMenuItem: (id, data) => {
        set((s) => {
          const umkmData = UMKM_SEED.find((u) => u.id === 1)
          if (!umkmData) return s
          umkmData.menu = umkmData.menu.map((m) => m.id === id ? { ...m, ...data } : m)
          return {}
        })
        get().toast('Menu diperbarui', 'success')
      },
      toggleMenuItem: (id) => {
        set((s) => {
          const umkmData = UMKM_SEED.find((u) => u.id === 1)
          if (!umkmData) return s
          umkmData.menu = umkmData.menu.map((m) => m.id === id ? { ...m, isAvailable: !m.isAvailable } : m)
          return {}
        })
      },
      deleteMenuItem: (id) => {
        set((s) => {
          const umkmData = UMKM_SEED.find((u) => u.id === 1)
          if (!umkmData) return s
          umkmData.menu = umkmData.menu.filter((m) => m.id !== id)
          return {}
        })
        get().toast('Menu dihapus', 'info')
      },

      updateUmkmSettings: (data) => {
        set((s) => ({ umkm: { ...s.umkm, ...data } }))
        get().toast('Pengaturan diperbarui', 'success')
      },

      adminLogin: (email, password) => {
        if (!email || !password) { get().toast('Isi email dan password', 'error'); return false }
        set((s) => ({ admin: { ...s.admin, loggedIn: true } }))
        get().toast('Login Admin Berhasil!', 'success')
        return true
      },
      adminLogout: () => {
        set((s) => ({ admin: { ...s.admin, loggedIn: false, tab: 'map' } }))
        get().toast('Logout Admin', 'info')
      },
      adminSetTab: (tab) => set((s) => ({ admin: { ...s.admin, tab } })),

      adminForceOffline: (id) => {
        const k = get().admin.kurirList?.find((x) => x.id === id)
        set((s) => ({
          admin: { ...s.admin, kurirList: s.admin.kurirList.map((x) => x.id === id ? { ...x, online: false } : x) },
          kurir: k?.id === 1 ? { ...get().kurir, online: false } : get().kurir,
        }))
        get().toast(`${k?.name} di-force offline`, 'error')
      },

      adminProcessSettlement: (kurirName, amount) => {
        get().toast(`Setoran kas ${kurirName}: Rp ${amount.toLocaleString('id-ID')} diproses`, 'success')
      },

      simulateGPS: () => {
        set((s) => ({
          admin: {
            ...s.admin,
            kurirList: s.admin.kurirList.map((k) => {
              if (!k.online) return k
              return {
                ...k,
                lat: Math.max(10, Math.min(90, k.lat + (Math.random() - 0.5) * 3)),
                lng: Math.max(10, Math.min(90, k.lng + (Math.random() - 0.5) * 3)),
              }
            }),
          },
        }))
      },

      openTopup: (role = 'customer') => set({ showTopupModal: true, topupRole: role }),
      closeTopup: () => set({ showTopupModal: false }),
      viewDetail: (order) => set({ detailOrder: order }),
      closeDetail: () => set({ detailOrder: null }),
    }),
    {
      name: 'ecokurir-store-v2',
      version: 1,
    }
  )
)

export { UMKM_SEED as UMKM_DATA, ZONE_RATES, BASE_PAY, STATUS_ORDER }
