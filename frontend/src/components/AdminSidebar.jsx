import { useStore } from '../store'
import {
  LayoutDashboard, Map, Truck, Package, DollarSign, Users,
  Bike, MapPin, AlertCircle, CheckCircle, FileText, Bell,
  UserCog, LogOut, Shield
} from 'lucide-react'
import { clsx } from 'clsx'

const navItems = [
  { key: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { key: 'map', label: 'Live Map', Icon: Map },
  { key: 'fleet', label: 'Fleet', Icon: Truck },
  { key: 'orders', label: 'Orders', Icon: Package },
  { key: 'finance', label: 'Finance', Icon: DollarSign },
  { key: 'users', label: 'Users', Icon: Users },
  { key: 'motors', label: 'Motors', Icon: Bike },
  { key: 'zones', label: 'Zones', Icon: MapPin },
  { key: 'refunds', label: 'Refunds', Icon: AlertCircle },
  { key: 'settlements', label: 'Settlements', Icon: CheckCircle },
  { key: 'logs', label: 'Logs', Icon: FileText },
  { key: 'notifications', label: 'Notifications', Icon: Bell },
  { key: 'profile', label: 'Profile', Icon: UserCog },
]

export default function AdminSidebar() {
  const tab = useStore((s) => s.admin.tab)
  const adminSetTab = useStore((s) => s.adminSetTab)
  const adminLogout = useStore((s) => s.adminLogout)

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-text-primary z-30">
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center text-white">
            <Shield size={18} />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white">EcoKurir</h1>
            <p className="text-xs text-white/50">Admin Panel</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ key, label, Icon }) => {
          const isActive = tab === key
          return (
            <button
              key={key}
              onClick={() => adminSetTab(key)}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-white/10 text-white'
                  : 'text-white/60 hover:bg-white/5 hover:text-white/90'
              )}
            >
              <Icon size={18} />
              {label}
            </button>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-white/10">
        <button
          onClick={adminLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:bg-white/5 hover:text-white/90 transition-all duration-150"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}
