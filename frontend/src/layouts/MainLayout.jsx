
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
  BellRing,
  Check,
  X,
} from 'lucide-react'

import api from '../services/api'
import useAuthStore from '../store/authStore'

const initialNotifications = [
  {
    id: 1,
    title: 'New application received',
    description: 'Abebe Kebede applied for Senior Frontend Developer.',
    time: '2h ago',
    unread: true,
  },
  {
    id: 2,
    title: 'Job listing under review',
    description: 'Backend Developer is awaiting admin approval.',
    time: '1d ago',
    unread: true,
  },
  {
    id: 3,
    title: 'Interview confirmed',
    description: 'Sara Mekonnen accepted Thursday at 10:00 AM.',
    time: '2d ago',
    unread: false,
  },
]

function MainLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState(initialNotifications)

  const menuRef = useRef(null)
  const notificationRef = useRef(null)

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
  const closeNotifications = () => setNotificationsOpen(false)

  const unreadCount = notifications.filter((item) => item.unread).length

  const markAllNotificationsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, unread: false }))
    )
  }

  const markNotificationRead = (id) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, unread: false } : item
      )
    )
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false)
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        setNotificationsOpen(false)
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
      closeNotifications()
      navigate('/', { replace: true })
    }
  }

  const displayName = user?.first_name || user?.email || 'My Account'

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

          {/* Navbar Actions */}
          <div className="flex items-center gap-3">
            {/* Notifications */}
            {isAuthenticated && !isAdmin && (
              <div className="relative" ref={notificationRef}>
                <button
                  type="button"
                  onClick={() =>
                    setNotificationsOpen((previous) => !previous)
                  }
                  aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
                  aria-expanded={notificationsOpen}
                  className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <BellRing size={20} strokeWidth={1.9} />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 top-full z-[70] mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
                    {/* Dropdown Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Notifications
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Stay updated with your activity
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={closeNotifications}
                        aria-label="Close notifications"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <X size={17} />
                      </button>
                    </div>

                    {/* Notification Actions */}
                    {unreadCount > 0 && (
                      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-2.5">
                        <span className="text-xs font-medium text-slate-500">
                          {unreadCount} unread notification
                          {unreadCount !== 1 ? 's' : ''}
                        </span>

                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 transition hover:text-blue-800"
                        >
                          <Check size={14} />
                          Mark all read
                        </button>
                      </div>
                    )}

                    {/* Notification List */}
                    <div className="max-h-[360px] overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => markNotificationRead(item.id)}
                            className={`flex w-full gap-3 border-b border-slate-100 px-5 py-4 text-left transition last:border-b-0 hover:bg-slate-50 ${
                              item.unread ? 'bg-blue-50/40' : 'bg-white'
                            }`}
                          >
                            <div className="relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                              <BellRing size={18} />
                              {item.unread && (
                                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-600" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold text-slate-900">
                                  {item.title}
                                </p>

                                <span className="shrink-0 text-[11px] text-slate-400">
                                  {item.time}
                                </span>
                              </div>

                              <p className="mt-1 text-xs leading-5 text-slate-500">
                                {item.description}
                              </p>

                              {item.unread && (
                                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700">
                                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                                  Unread
                                </span>
                              )}
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="px-5 py-12 text-center">
                          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                            <BellRing size={22} />
                          </div>
                          <p className="mt-3 text-sm font-semibold text-slate-800">
                            You're all caught up
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            New notifications will appear here.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Dropdown Footer */}
                    <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
                      <p className="text-center text-xs text-slate-400">
                        HireHub notifications
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile Dropdown */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setIsMenuOpen((previous) => !previous)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 transition hover:bg-slate-50"
                aria-label="Open navigation menu"
                aria-expanded={isMenuOpen}
                aria-haspopup="true"
              >
                <UserCircle size={23} className="text-slate-600" />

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

                    {!isEmployer && !isAdmin && (
                      <NavLink
                        to="/jobs"
                        onClick={closeMenu}
                        className={menuLinkClass}
                      >
                        <Search size={18} />
                        Find Jobs
                      </NavLink>
                    )}
                  </div>

                  {/* Account Links */}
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