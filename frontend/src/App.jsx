import { useEffect } from 'react'
import { useStore } from './store'
import { AnimatePresence, motion } from 'framer-motion'

import RoleSwitcher from './components/RoleSwitcher'
import ToastContainer from './components/ToastContainer'
import TopupModal from './components/TopupModal'
import OrderDetailModal from './components/OrderDetailModal'
import CartReplaceModal from './components/CartReplaceModal'
import CustomerBottomNav from './components/CustomerBottomNav'
import KurirBottomNav from './components/KurirBottomNav'
import UmkmSidebar from './components/UmkmSidebar'
import UmkmMobileNav from './components/UmkmMobileNav'
import AdminSidebar from './components/AdminSidebar'
import AdminMobileNav from './components/AdminMobileNav'

import CustomerLogin from './pages/customer/Login'
import CustomerHome from './pages/customer/Home'
import CustomerUmkmDetail from './pages/customer/UmkmDetail'
import CustomerCart from './pages/customer/Cart'
import CustomerCheckout from './pages/customer/Checkout'
import CustomerOrders from './pages/customer/Orders'
import CustomerOrderTracking from './pages/customer/OrderTracking'
import CustomerAddresses from './pages/customer/Addresses'
import CustomerNotifications from './pages/customer/Notifications'
import CustomerWallet from './pages/customer/Wallet'
import CustomerProfile from './pages/customer/Profile'

import KurirLogin from './pages/kurir/Login'
import KurirHome from './pages/kurir/Home'
import KurirActiveOrder from './pages/kurir/ActiveOrder'
import KurirHistory from './pages/kurir/History'
import KurirMotor from './pages/kurir/Motor'
import KurirWallet from './pages/kurir/Wallet'
import KurirProfile from './pages/kurir/Profile'
import KurirNotifications from './pages/kurir/Notifications'

import UmkmLogin from './pages/umkm/Login'
import UmkmDashboard from './pages/umkm/Dashboard'
import UmkmOrders from './pages/umkm/Orders'
import UmkmMenu from './pages/umkm/Menu'
import UmkmWallet from './pages/umkm/Wallet'
import UmkmSettings from './pages/umkm/Settings'
import UmkmNotifications from './pages/umkm/Notifications'

import AdminLogin from './pages/admin/Login'
import AdminMap from './pages/admin/Map'
import AdminDashboard from './pages/admin/Dashboard'
import AdminFleet from './pages/admin/Fleet'
import AdminOrders from './pages/admin/Orders'
import AdminFinance from './pages/admin/Finance'
import AdminUsers from './pages/admin/Users'
import AdminMotors from './pages/admin/Motors'
import AdminZones from './pages/admin/Zones'
import AdminRefunds from './pages/admin/Refunds'
import AdminSettlements from './pages/admin/Settlements'
import AdminLogs from './pages/admin/Logs'
import AdminNotifications from './pages/admin/Notifications'
import AdminProfile from './pages/admin/Profile'

const pageVariants = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.15 } },
}

export default function App() {
  const { role, simulateGPS } = useStore()

  useEffect(() => {
    const i = setInterval(simulateGPS, 2000)
    return () => clearInterval(i)
  }, [simulateGPS])

  return (
    <div className="min-h-screen bg-bg">
      <RoleSwitcher />
      <ToastContainer />
      <TopupModal />
      <OrderDetailModal />
      <CartReplaceModal />

      <AnimatePresence mode="wait">
        {role === 'customer' && (
          <motion.div key="customer" {...pageVariants}>
            <CustomerApp />
          </motion.div>
        )}
        {role === 'kurir' && (
          <motion.div key="kurir" {...pageVariants}>
            <KurirApp />
          </motion.div>
        )}
        {role === 'umkm' && (
          <motion.div key="umkm" {...pageVariants}>
            <UmkmApp />
          </motion.div>
        )}
        {role === 'admin' && (
          <motion.div key="admin" {...pageVariants}>
            <AdminApp />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CustomerApp() {
  const { customer, selectedUmkm } = useStore()

  if (!customer.loggedIn) return <CustomerLogin />

  return (
    <div className="flex justify-center min-h-screen bg-bg">
      <div className="w-full max-w-lg bg-bg-elevated min-h-screen relative">
        {selectedUmkm ? <CustomerUmkmDetail /> : (
          <>
            {customer.tab === 'home' && <CustomerHome />}
            {customer.tab === 'cart' && <CustomerCart />}
            {customer.tab === 'checkout' && <CustomerCheckout />}
            {customer.tab === 'orders' && <CustomerOrders />}
            {customer.tab === 'tracking' && <CustomerOrderTracking />}
            {customer.tab === 'addresses' && <CustomerAddresses />}
            {customer.tab === 'notifications' && <CustomerNotifications />}
            {customer.tab === 'wallet' && <CustomerWallet />}
            {customer.tab === 'profile' && <CustomerProfile />}
          </>
        )}
        {!selectedUmkm && <CustomerBottomNav />}
      </div>
    </div>
  )
}

function KurirApp() {
  const { kurir, activeOrder } = useStore()

  if (!kurir.loggedIn) return <KurirLogin />

  if (activeOrder) {
    return (
      <div className="flex justify-center min-h-screen bg-bg">
        <div className="w-full max-w-lg bg-bg-elevated min-h-screen relative">
          <KurirActiveOrder />
        </div>
      </div>
    )
  }

  return (
    <div className="flex justify-center min-h-screen bg-bg">
      <div className="w-full max-w-lg bg-bg-elevated min-h-screen relative">
        <div className="bg-bg-elevated border-b border-border px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-bg-subtle rounded-full flex items-center justify-center text-sm font-semibold text-text-primary">
              {kurir.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-sm font-semibold text-text-primary">{kurir.name}</h1>
              <p className="text-xs text-text-tertiary">{kurir.plate}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-text-tertiary">Baterai</p>
            <p className="text-sm font-semibold text-text-primary">{kurir.battery}%</p>
          </div>
        </div>
        <div className="pb-20">
          {kurir.tab === 'home' && <KurirHome />}
          {kurir.tab === 'history' && <KurirHistory />}
          {kurir.tab === 'motor' && <KurirMotor />}
          {kurir.tab === 'wallet' && <KurirWallet />}
          {kurir.tab === 'profile' && <KurirProfile />}
          {kurir.tab === 'notifications' && <KurirNotifications />}
        </div>
        <KurirBottomNav />
      </div>
    </div>
  )
}

function UmkmApp() {
  const { umkm } = useStore()

  if (!umkm.loggedIn) return <UmkmLogin />

  return (
    <div className="min-h-screen bg-bg">
      <UmkmSidebar />
      <UmkmMobileNav />
      <main className="lg:ml-64 min-h-screen pb-20 lg:pb-0">
        <header className="bg-bg-elevated border-b border-border h-14 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
          <h2 className="text-sm font-semibold text-text-primary capitalize">{umkm.tab === 'dashboard' ? 'Dashboard' : umkm.tab}</h2>
          <div className="flex items-center gap-3">
            <div className="bg-accent-subtle text-accent px-3 py-1 rounded-lg text-xs font-semibold">
              Rp {umkm.balance.toLocaleString('id-ID')}
            </div>
          </div>
        </header>
        <div className="p-4 lg:p-6">
          {umkm.tab === 'dashboard' && <UmkmDashboard />}
          {umkm.tab === 'orders' && <UmkmOrders />}
          {umkm.tab === 'menu' && <UmkmMenu />}
          {umkm.tab === 'wallet' && <UmkmWallet />}
          {umkm.tab === 'notifications' && <UmkmNotifications />}
          {umkm.tab === 'settings' && <UmkmSettings />}
        </div>
      </main>
    </div>
  )
}

function AdminApp() {
  const { admin } = useStore()

  if (!admin.loggedIn) return <AdminLogin />

  return (
    <div className="min-h-screen bg-bg">
      <AdminSidebar />
      <AdminMobileNav />
      <main className="lg:ml-64 min-h-screen pb-20 lg:pb-0">
        <header className="bg-bg-elevated border-b border-border h-14 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
          <h2 className="text-sm font-semibold text-text-primary capitalize">
            {admin.tab === 'map' ? 'Live Telemetry' : admin.tab === 'dashboard' ? 'Dashboard' : admin.tab}
          </h2>
          <div className="text-text-tertiary text-xs font-mono">
            {new Date().toLocaleTimeString('id-ID')}
          </div>
        </header>
        <div className="p-4 lg:p-6">
          {admin.tab === 'dashboard' && <AdminDashboard />}
          {admin.tab === 'map' && <AdminMap />}
          {admin.tab === 'fleet' && <AdminFleet />}
          {admin.tab === 'orders' && <AdminOrders />}
          {admin.tab === 'finance' && <AdminFinance />}
          {admin.tab === 'users' && <AdminUsers />}
          {admin.tab === 'motors' && <AdminMotors />}
          {admin.tab === 'zones' && <AdminZones />}
          {admin.tab === 'refunds' && <AdminRefunds />}
          {admin.tab === 'settlements' && <AdminSettlements />}
          {admin.tab === 'logs' && <AdminLogs />}
          {admin.tab === 'notifications' && <AdminNotifications />}
          {admin.tab === 'profile' && <AdminProfile />}
        </div>
      </main>
    </div>
  )
}
