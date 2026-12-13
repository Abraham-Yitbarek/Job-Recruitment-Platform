
import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BriefcaseBusiness,
  UserCircle,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  Home,
  Search,
  User,
  FileText,
  Bookmark,
  LogIn,
  UserPlus,
  X,
} from 'lucide-react'

import api from '../services/api'
import useAuthStore from '../store/authStore'

function MainLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const navigate = useNavigate()

  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const logout = useAuthStore((state) => state.logout)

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

  const closeMenu = () => setIsMenuOpen(false)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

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
      closeMenu()
      navigate('/', { replace: true })
    }
  }

  const displayName =
    user?.first_name || user?.email || 'My Account'

  const role = (user?.user_type || user?.role || '').toUpperCase()

  const isAdmin = user?.is_staff || user?.is_superuser
  const isEmployer = role === 'EMPLOYER'

  const dashboardPath = getDashboardPath()

  const menuLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">

      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">

          {/* Logo */}
          <Link to="/" className="group flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white transition group-hover:bg-blue-700">
              <BriefcaseBusiness size={21} />
            </div>

            <span className="text-[21px] font-bold tracking-tight text-slate-900">
              Hire<span className="text-blue-700">Hub</span>
            </span>
          </Link>

          {/* Profile Dropdown Trigger */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((previous) => !previous)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 transition hover:bg-slate-50"
              aria-label="Open navigation menu"
              aria-expanded={isMenuOpen}
              aria-haspopup="true"
            >
              {isAuthenticated ? (
                <UserCircle size={23} className="text-slate-600" />
              ) : (
                <UserCircle size={23} className="text-slate-600" />
              )}

              <span className="hidden max-w-32 truncate text-sm font-medium text-slate-700 sm:block">
                {isAuthenticated ? displayName : 'Account'}
              </span>

              <ChevronDown
                size={16}
                className={`text-slate-500 transition-transform ${
                  isMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Floating Dropdown */}
            {isMenuOpen && (
              <div className="absolute right-0 top-full z-[60] mt-3 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">

                {/* Account Information */}
                {isAuthenticated && (
                  <div className="border-b border-slate-100 px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                        <UserCircle size={24} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {displayName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {isAdmin
                            ? 'Administrator'
                            : isEmployer
                              ? 'Employer'
                              : 'Job Seeker'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Main Navigation */}
                <div className="p-2">
                  <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Navigation
                  </p>

                  <NavLink
                    to="/"
                    end
                    onClick={closeMenu}
                    className={menuLinkClass}
                  >
                    <Home size={18} />
                    Home
                  </NavLink>

                  <NavLink
                    to="/jobs"
                    onClick={closeMenu}
                    className={menuLinkClass}
                  >
                    <Search size={18} />
                    Find Jobs
                  </NavLink>
                </div>

                <div className="border-t border-slate-100 p-2">
                  {isAuthenticated ? (
                    <>
                      <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        My Account
                      </p>

                      <Link
                        to={dashboardPath}
                        onClick={closeMenu}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        <LayoutDashboard size={18} />
                        Dashboard
                      </Link>

                      {!isAdmin && (
                        <>
                          {!isEmployer && (
                            <>
                              <Link
                                to="/job-seeker/profile"
                                onClick={closeMenu}
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                              >
                                <User size={18} />
                                My Profile
                              </Link>

                              <Link
                                to="/job-seeker/applications"
                                onClick={closeMenu}
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                              >
                                <FileText size={18} />
                                Applications
                              </Link>

                              <Link
                                to="/job-seeker/saved-jobs"
                                onClick={closeMenu}
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                              >
                                <Bookmark size={18} />
                                Saved Jobs
                              </Link>
                            </>
                          )}

                          {isEmployer && (
                            <Link
                              to="/employer/company"
                              onClick={closeMenu}
                              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                            >
                              <BriefcaseBusiness size={18} />
                              My Company
                            </Link>
                          )}
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Account
                      </p>

                      <Link
                        to="/login"
                        onClick={closeMenu}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        <LogIn size={18} />
                        Sign In
                      </Link>

                      <Link
                        to="/register"
                        onClick={closeMenu}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        <UserPlus size={18} />
                        Create Account
                      </Link>
                    </>
                  )}
                </div>

                {/* Logout */}
                {isAuthenticated && (
                  <div className="border-t border-slate-100 p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={18} />
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">

          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <BriefcaseBusiness size={17} />
            </div>

            <span className="text-base font-bold tracking-tight text-slate-900">
              Hire<span className="text-blue-700">Hub</span>
            </span>
          </Link>

          <p className="text-sm text-slate-500">
            Connecting talent with opportunity.
          </p>

          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} HireHub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default MainLayout