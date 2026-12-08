
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BriefcaseBusiness,
  Menu,
  X,
  UserCircle,
  LayoutDashboard,
  LogOut,
  ChevronRight,
} from 'lucide-react'

import api from '../services/api'
import useAuthStore from '../store/authStore'

function MainLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navigate = useNavigate()

  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const logout = useAuthStore((state) => state.logout)

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  const getDashboardPath = () => {
    if (user?.is_staff || user?.is_superuser) {
      return '/admin/dashboard'
    }

    const role = (user?.user_type || user?.role || '').toUpperCase()

    if (role === 'EMPLOYER') {
      return '/employer/dashboard'
    }

    return '/job-seeker/dashboard'
  }

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem('refresh_token')

    try {
      if (refreshToken) {
        await api.post('/auth/logout/', {
          refresh: refreshToken,
        })
      }
    } catch (error) {
      console.error('Server logout failed:', error)
    } finally {
      logout()
      closeMobileMenu()
      navigate('/', { replace: true })
    }
  }

  const displayName =
    user?.first_name || user?.email || 'My Account'

  const navLinkClass = ({ isActive }) =>
    `relative py-2 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'text-blue-700'
        : 'text-slate-600 hover:text-slate-950'
    }`

  const mobileNavLinkClass = ({ isActive }) =>
    `flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-700 hover:bg-slate-50'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">

      {/* =========================================
          HEADER
      ========================================= */}

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">

        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">

          {/* Logo */}

          <Link
            to="/"
            onClick={closeMobileMenu}
            className="group flex shrink-0 items-center gap-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition duration-200 group-hover:bg-blue-700">
              <BriefcaseBusiness size={21} strokeWidth={2.1} />
            </div>

            <span className="text-[21px] font-bold tracking-tight text-slate-900">
              Hire<span className="text-blue-700">Hub</span>
            </span>
          </Link>

          {/* Desktop Navigation */}

          <nav className="hidden h-full items-center gap-9 md:flex">

            <NavLink
              to="/"
              end
              className={navLinkClass}
            >
              Home
            </NavLink>

            <NavLink
              to="/jobs"
              className={navLinkClass}
            >
              Find Jobs
            </NavLink>

          </nav>

          {/* Desktop Actions */}

          <div className="hidden items-center gap-3 md:flex">

            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
                >
                  <LayoutDashboard size={17} />
                  Dashboard
                </Link>

                <div className="mx-1 h-8 w-px bg-slate-200" />

                <div className="flex max-w-48 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                    <UserCircle size={21} />
                  </div>

                  <span className="truncate text-sm font-medium text-slate-700">
                    {displayName}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="ml-1 flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
                >
                  Log in
                </Link>

                <Link
                  to="/register"
                  className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.98]"
                >
                  Get Started
                  <ChevronRight size={16} />
                </Link>
              </>
            )}

          </div>

          {/* Mobile Menu Toggle */}

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((previous) => !previous)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 md:hidden"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMobileMenuOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>

        </div>

        {/* =========================================
            MOBILE NAVIGATION
        ========================================= */}

        {isMobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="border-t border-slate-200 bg-white px-5 py-5 shadow-lg md:hidden"
          >
            <nav className="mx-auto flex max-w-7xl flex-col gap-2">

              <NavLink
                to="/"
                end
                className={mobileNavLinkClass}
                onClick={closeMobileMenu}
              >
                Home
                <ChevronRight size={16} />
              </NavLink>

              <NavLink
                to="/jobs"
                className={mobileNavLinkClass}
                onClick={closeMobileMenu}
              >
                Find Jobs
                <ChevronRight size={16} />
              </NavLink>

              <div className="my-3 border-t border-slate-100" />

              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm">
                      <UserCircle size={23} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {displayName}
                      </p>

                      <p className="text-xs text-slate-500">
                        Signed in to HireHub
                      </p>
                    </div>
                  </div>

                  <Link
                    to={getDashboardPath()}
                    onClick={closeMobileMenu}
                    className="mt-2 flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                  >
                    <LogOut size={17} />
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="rounded-lg px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Log in
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                  >
                    Get Started
                    <ChevronRight size={16} />
                  </Link>
                </>
              )}

            </nav>
          </div>
        )}

      </header>

      {/* =========================================
          MAIN CONTENT
      ========================================= */}

      <main className="min-w-0 flex-1">
        <Outlet />
      </main>

      {/* =========================================
          FOOTER
      ========================================= */}

      <footer className="mt-auto border-t border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">

          {/* Footer Logo */}

          <Link
            to="/"
            className="flex items-center gap-2"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <BriefcaseBusiness size={17} />
            </div>

            <span className="text-base font-bold tracking-tight text-slate-900">
              Hire<span className="text-blue-700">Hub</span>
            </span>
          </Link>

          {/* Footer Description */}

          <p className="text-sm text-slate-500">
            Connecting talent with opportunity.
          </p>

          {/* Copyright */}

          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} HireHub. All rights reserved.
          </p>

        </div>

      </footer>

    </div>
  )
}

export default MainLayout