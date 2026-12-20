
import { useState, useRef, useEffect, useCallback } from 'react'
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
  Building2,
  ShieldCheck,
  Menu,
} from 'lucide-react'

import api from '../services/api'
import useAuthStore from '../store/authStore'

const adminNavigation = [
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

function getList(response) {
  if (Array.isArray(response)) return response
  if (Array.isArray(response?.results)) return response.results
  if (Array.isArray(response?.data)) return response.data
  if (Array.isArray(response?.data?.results)) return response.data.results
  return []
}

function formatNotificationTime(dateString) {
  if (!dateString) return ''

  const date = new Date(dateString)

  if (Number.isNaN(date.getTime())) return ''

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)

  if (seconds < 60) return 'Just now'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`

  return date.toLocaleDateString()
}

function MainLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [notificationsLoading, setNotificationsLoading] = useState(false)
  const [notificationsError, setNotificationsError] = useState('')
  const [mobileAdminMenuOpen, setMobileAdminMenuOpen] = useState(false)

  const menuRef = useRef(null)
  const notificationRef = useRef(null)

  const navigate = useNavigate()

  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const logout = useAuthStore((state) => state.logout)

  const role = String(user?.user_type || user?.role || '')
    .trim()
    .toUpperCase()

  const isAdmin = Boolean(
    user?.is_staff ||
    user?.is_superuser ||
    role === 'ADMIN' ||
    role === 'SUPERUSER'
  )

  const isEmployer = role === 'EMPLOYER'

  // Identify the currently authenticated account.
  const notificationUserKey = user?.id || user?.email || ''

  const getDashboardPath = () => {
    if (isAdmin) return '/admin/dashboard'
    if (isEmployer) return '/employer/dashboard'
    return '/job-seeker/dashboard'
  }

  const dashboardPath = getDashboardPath()

  const closeMenu = () => setIsMenuOpen(false)
  const closeNotifications = () => setNotificationsOpen(false)
  const closeAdminMenu = () => setMobileAdminMenuOpen(false)

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length

  // Fetch notifications from the backend.
  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated || !notificationUserKey) {
      setNotifications([])
      setNotificationsError('')
      return
    }

    setNotificationsLoading(true)
    setNotificationsError('')

    try {
      const response = await api.get('/notifications/')
      setNotifications(getList(response.data))
    } catch (error) {
      console.error('Failed to load notifications:', error)

      setNotificationsError(
        error.response?.data?.detail ||
        'Unable to load notifications. Please try again.'
      )
    } finally {
      setNotificationsLoading(false)
    }
  }, [isAuthenticated, notificationUserKey])

  // Load notifications when the authenticated account changes.
  useEffect(() => {
    if (isAuthenticated && notificationUserKey) {
      setNotifications([])
      loadNotifications()
    } else {
      setNotifications([])
      setNotificationsError('')
    }
  }, [isAuthenticated, notificationUserKey, loadNotifications])

  // Automatically refresh notifications every 30 seconds.
  useEffect(() => {
    if (!isAuthenticated || !notificationUserKey) return

    const refreshNotifications = () => {
      if (document.visibilityState === 'visible') {
        loadNotifications()
      }
    }

    const intervalId = window.setInterval(
      refreshNotifications,
      30000
    )

    // Refresh when the user returns to the browser tab.
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadNotifications()
      }
    }

    window.addEventListener('focus', refreshNotifications)
    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    )

    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('focus', refreshNotifications)
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      )
    }
  }, [
    isAuthenticated,
    notificationUserKey,
    loadNotifications,
  ])

  // Open the dropdown and refresh its contents.
  const handleNotificationToggle = () => {
    const willOpen = !notificationsOpen
    setNotificationsOpen(willOpen)

    if (willOpen) {
      loadNotifications()
    }
  }

  // Mark all notifications as read.
  const markAllNotificationsRead = async () => {
    try {
      await api.post('/notifications/mark-all-read/')

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true,
        }))
      )
    } catch (error) {
      console.error('Failed to mark notifications as read:', error)

      setNotificationsError(
        'Unable to mark notifications as read. Please try again.'
      )
    }
  }

  // Mark one notification as read and navigate to its destination.
  const markNotificationRead = async (notification) => {
    if (!notification.is_read) {
      try {
        await api.post(
          `/notifications/${notification.id}/mark-read/`
        )

        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id
              ? { ...item, is_read: true }
              : item
          )
        )
      } catch (error) {
        console.error('Failed to mark notification as read:', error)

        setNotificationsError(
          'Unable to update this notification. Please try again.'
        )
        return
      }
    }

    closeNotifications()

    if (notification.action_url) {
      navigate(notification.action_url)
    }
  }

  // Close menus when clicking outside or pressing Escape.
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
        setMobileAdminMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  // Log out the current account.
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
      setNotifications([])
      logout()
      closeMenu()
      closeNotifications()
      closeAdminMenu()
      navigate('/', { replace: true })
    }
  }

  const displayName = user?.first_name || user?.email || 'My Account'

  const menuLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950'
    }`

  const adminLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`

  // ADMIN LAYOUT
  if (isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50">
        {/* Desktop Admin Sidebar */}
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
            {adminNavigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  className={adminLinkClass}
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
              onClick={() =>
                setMobileAdminMenuOpen((previous) => !previous)
              }
              className="flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-50"
              aria-label="Toggle admin navigation"
              aria-expanded={mobileAdminMenuOpen}
            >
              {mobileAdminMenuOpen ? (
                <X size={23} />
              ) : (
                <Menu size={23} />
              )}
            </button>
          </div>

          {mobileAdminMenuOpen && (
            <div className="absolute right-4 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
              <nav className="flex flex-col gap-2">
                {adminNavigation.map((item) => {
                  const Icon = item.icon

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end
                      onClick={closeAdminMenu}
                      className={adminLinkClass}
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

        <main className="min-h-screen min-w-0 lg:ml-64">
          <Outlet />
        </main>
      </div>
    )
  }

  // PUBLIC, JOB SEEKER AND EMPLOYER LAYOUT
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
            {isAuthenticated && (
              <div className="relative" ref={notificationRef}>
                <button
                  type="button"
                  onClick={handleNotificationToggle}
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
                      {notificationsLoading ? (
                        <div className="px-5 py-12 text-center">
                          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                          <p className="mt-3 text-xs text-slate-500">
                            Loading notifications...
                          </p>
                        </div>
                      ) : notificationsError ? (
                        <div className="px-5 py-8 text-center">
                          <p className="text-sm text-red-600">
                            {notificationsError}
                          </p>
                          <button
                            type="button"
                            onClick={loadNotifications}
                            className="mt-3 text-xs font-semibold text-blue-700 hover:text-blue-800"
                          >
                            Try again
                          </button>
                        </div>
                      ) : notifications.length > 0 ? (
                        notifications.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => markNotificationRead(item)}
                            className={`flex w-full gap-3 border-b border-slate-100 px-5 py-4 text-left transition last:border-b-0 hover:bg-slate-50 ${
                              !item.is_read ? 'bg-blue-50/40' : 'bg-white'
                            }`}
                          >
                            <div className="relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                              <BellRing size={18} />

                              {!item.is_read && (
                                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-600" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold text-slate-900">
                                  {item.title}
                                </p>

                                <span className="shrink-0 text-[11px] text-slate-400">
                                  {formatNotificationTime(item.created_at)}
                                </span>
                              </div>

                              <p className="mt-1 text-xs leading-5 text-slate-500">
                                {item.message}
                              </p>

                              {!item.is_read && (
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
                            {isEmployer ? 'Employer' : 'Job Seeker'}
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