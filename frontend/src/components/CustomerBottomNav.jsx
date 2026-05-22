import { useStore } from '../store'
import { Home, ShoppingCart, Package, Wallet, User, MapPin, Bell } from 'lucide-react'
import { clsx } from 'clsx'

const tabs = [
  { key: 'home', label: 'Home', Icon: Home },
  { key: 'cart', label: 'Cart', Icon: ShoppingCart },
  { key: 'orders', label: 'Orders', Icon: Package },
  { key: 'wallet', label: 'Wallet', Icon: Wallet },
  { key: 'profile', label: 'Profile', Icon: User },
]

export default function CustomerBottomNav() {
  const tab = useStore((s) => s.customer.tab)
  const customerSetTab = useStore((s) => s.customerSetTab)
  const getCartCount = useStore((s) => s.getCartCount)
  const cartCount = getCartCount()
  const orders = useStore((s) => s.customer.orders)
  const notifications = useStore((s) => s.customer.notifications)
  const openTopup = useStore((s) => s.openTopup)

  const activeOrders = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status))
  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <>
      {activeOrders.length > 0 && (
        <button
          onClick={() => customerSetTab('orders')}
          className="fixed bottom-20 right-4 z-40 w-12 h-12 rounded-full bg-accent text-white shadow-accent flex items-center justify-center hover:bg-accent-hover transition-colors"
        >
          <MapPin size={20} />
        </button>
      )}

      {unreadCount > 0 && (
        <button
          onClick={() => {}}
          className="fixed bottom-20 right-20 z-40 w-12 h-12 rounded-full bg-bg-elevated text-text-secondary border border-border shadow-md flex items-center justify-center hover:text-accent transition-colors relative"
        >
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-danger text-white text-2xs font-bold flex items-center justify-center">
            {unreadCount}
          </span>
        </button>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-bg-elevated/90 backdrop-blur-md border-t border-border safe-area-bottom">
        <div className="max-w-lg mx-auto flex items-center">
          {tabs.map(({ key, label, Icon }) => {
            const isActive = tab === key
            return (
              <button
                key={key}
                onClick={() => customerSetTab(key)}
                className="relative flex-1 flex flex-col items-center py-2 pt-3 transition-colors"
              >
                <div className="relative">
                  <Icon size={22} className={clsx('transition-colors', isActive ? 'text-accent' : 'text-text-tertiary')} />
                  {key === 'cart' && cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-accent text-white text-2xs font-bold flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className={clsx('text-2xs mt-1 font-medium transition-colors', isActive ? 'text-accent' : 'text-text-tertiary')}>
                  {label}
                </span>
                {isActive && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-accent" />
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
