
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  BriefcaseBusiness,
  ShieldCheck,
  Menu,
  X,
  LogOut,
} from 'lucide-react'
import api from '../services/api'
import useAuthStore from '../store/authStore'

const navigation = [
  {
    label: 'Dashboard',
    path: '/admin/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Companies',
    path: '/admin/companies',
    icon: Building2,
  },
  {
    label: 'Jobs',
    path: '/admin/jobs',
    icon: BriefcaseBusiness,
  },
]

function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem('refresh_token')

    try {
      if (refreshToken) {
        await api.post('/auth/logout/', {
          refresh: refreshToken,
        })
      }
    } catch (error) {
      console.error('Logout request failed:', error)
    } finally {
      logout()
      setMobileMenuOpen(false)
      navigate('/', { replace: true })
    }
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`

  const closeMobileMenu = () => setMobileMenuOpen(false)

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-slate-200 bg-white p-6 lg:flex">
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Administration
            </h2>
            <p className="text-xs text-slate-400">
              HireHub Management
            </p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Main Menu
        </p>

        <nav className="flex flex-1 flex-col gap-2">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                className={linkClass}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile and Tablet Admin Navigation */}
      <div className="sticky top-0 z-50 border-b border-slate-200 bg-white lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
              <ShieldCheck size={19} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Administration
              </h2>
              <p className="text-xs text-slate-400">
                HireHub Management
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((previous) => !previous)}
            className="flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-50"
            aria-label="Toggle admin navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X size={23} />
            ) : (
              <Menu size={23} />
            )}
          </button>
        </div>

        {/* Floating Mobile Menu */}
        {mobileMenuOpen && (
          <div className="absolute right-4 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
            <nav className="flex flex-col gap-2">
              {navigation.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end
                    onClick={closeMobileMenu}
                    className={linkClass}
                  >
                    <Icon size={19} />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </nav>

            <div className="mt-3 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={19} />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Admin Page Content */}
      <main className="min-h-screen min-w-0 lg:ml-64">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout