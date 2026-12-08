
import { Link, Outlet, useLocation } from 'react-router-dom'
import {
  BriefcaseBusiness,
  ShieldCheck,
  ArrowUpRight,
  Check,
  ArrowLeft,
  Sparkles,
  TrendingUp,
} from 'lucide-react'

function AuthLayout() {
  const location = useLocation()

  const isRegisterPage = location.pathname === '/register'
  const isLoginPage = location.pathname === '/login'

  const registerBenefits = [
    'Discover opportunities across different industries',
    'Connect with employers and growing companies',
    'Take control of your professional future',
  ]

  const loginBenefits = [
    'Pick up where you left off',
    'Keep track of your career opportunities',
    'Stay connected with employers and recruiters',
  ]

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white">

      {/* Left branding panel */}
      <aside
        className={`relative hidden h-full w-[48%] shrink-0 flex-col justify-between overflow-hidden px-10 py-7 text-white lg:flex xl:px-14 ${
          isLoginPage ? 'bg-[#142238]' : 'bg-[#101c30]'
        }`}
      >

        {/* Background effects */}
        <div
          className={`pointer-events-none absolute -right-48 -top-48 h-[650px] w-[650px] rounded-full blur-[120px] ${
            isLoginPage
              ? 'bg-indigo-500/[0.13]'
              : 'bg-blue-500/[0.12]'
          }`}
        />

        <div
          className={`pointer-events-none absolute -bottom-56 -left-40 h-[600px] w-[600px] rounded-full blur-[120px] ${
            isLoginPage
              ? 'bg-cyan-500/[0.08]'
              : 'bg-indigo-500/[0.09]'
          }`}
        />

        <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:56px_56px]" />

        {/* Logo */}
        <Link to="/" className="relative z-10 flex w-fit items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/10">
            <BriefcaseBusiness size={23} />
          </div>

          <span className="text-[25px] font-bold tracking-tight">
            Hire<span className="text-blue-400">Hub</span>
          </span>
        </Link>

        {/* Registration branding */}
        {isRegisterPage && (
          <div className="relative z-10 my-6 max-w-xl">

            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-blue-300/20 bg-blue-400/[0.08] px-4 py-2 text-xs font-semibold tracking-wide text-blue-200">
              <Sparkles size={14} />
              YOUR NEXT CHAPTER STARTS HERE
            </div>

            <h1 className="text-[42px] font-bold leading-[1.16] tracking-[-0.035em] text-white xl:text-[54px]">
              Find the work.
              <br />
              <span className="text-blue-400">
                Build the future.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-slate-300/90">
              Great careers begin with great opportunities.
              Discover jobs, connect with employers, and make
              your next move with confidence.
            </p>

            <div className="mt-9 space-y-4">
              {registerBenefits.map((item) => (
                <div key={item} className="flex items-center gap-3.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-300/15 bg-blue-400/10 text-blue-300">
                    <Check size={16} />
                  </div>

                  <span className="text-sm font-medium text-slate-200">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-10 max-w-md rounded-2xl border border-white/10 bg-white/[0.045] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
                  <BriefcaseBusiness size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white">
                    Your next opportunity
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Starts with a single step.
                  </p>
                </div>

                <ArrowUpRight size={19} className="text-blue-300" />
              </div>
            </div>
          </div>
        )}

        {/* Login branding */}
        {isLoginPage && (
          <div className="relative z-10 my-6 max-w-xl">

            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-indigo-300/20 bg-indigo-400/[0.08] px-4 py-2 text-xs font-semibold tracking-wide text-indigo-200">
              <Sparkles size={14} />
              WELCOME BACK TO HIREHUB
            </div>

            <h1 className="text-[42px] font-bold leading-[1.16] tracking-[-0.035em] text-white xl:text-[54px]">
              Your journey.
              <br />
              <span className="text-indigo-300">
                Your next move.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-slate-300/90">
              Your next opportunity could be just around the corner.
              Sign in to continue exploring, connecting, and
              moving your career forward.
            </p>

            <div className="mt-9 space-y-4">
              {loginBenefits.map((item) => (
                <div key={item} className="flex items-center gap-3.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-300/15 bg-indigo-400/10 text-indigo-300">
                    <Check size={16} />
                  </div>

                  <span className="text-sm font-medium text-slate-200">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-10 max-w-md rounded-2xl border border-indigo-300/15 bg-indigo-300/[0.06] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-400/15 text-indigo-300">
                  <TrendingUp size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white">
                    Keep moving forward
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Your next career chapter awaits.
                  </p>
                </div>

                <ArrowUpRight size={19} className="text-indigo-300" />
              </div>
            </div>
          </div>
        )}

        {/* Branding footer */}
        <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div className="flex items-center gap-2.5 text-xs text-slate-400">
            <ShieldCheck size={17} className="text-blue-300" />
            Built to connect talent with opportunity
          </div>

          <span className="text-xs text-slate-500">
            HireHub
          </span>
        </div>
      </aside>

      {/* Right authentication area */}
      <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#f8fafc]">

        {/* Header */}
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200/70 bg-white px-5 py-3 sm:px-8 lg:justify-end lg:border-0 lg:bg-transparent lg:px-10 lg:py-5">

          <Link to="/" className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#101c30] text-white">
              <BriefcaseBusiness size={19} />
            </div>

            <span className="text-xl font-bold tracking-tight text-slate-900">
              Hire<span className="text-blue-700">Hub</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">

            {isRegisterPage && (
              <>
                <span className="hidden text-sm text-slate-500 sm:inline">
                  Already have an account?
                </span>

                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                >
                  Sign in
                </Link>
              </>
            )}

            {isLoginPage && (
              <>
                <span className="hidden text-sm text-slate-500 sm:inline">
                  New to HireHub?
                </span>

                <Link
                  to="/register"
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                >
                  Create account
                </Link>
              </>
            )}

            {!isRegisterPage && !isLoginPage && (
              <Link
                to="/"
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <ArrowLeft size={15} />
                Back to home
              </Link>
            )}
          </div>
        </header>

        {/* Independently scrollable form area */}
        <div
          className={`min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 sm:px-8 lg:px-12 ${
            isRegisterPage ? 'py-3' : 'py-2'
          }`}
        >
          <div className="my-auto flex min-h-full w-full items-center justify-center">
            <div
              className="w-full max-w-[440px] shrink-0"
              style={{ zoom: isRegisterPage ? 0.9 : 1 }}
            >
              <Outlet />
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="shrink-0 px-5 pb-3 pt-2 sm:px-8">
          <div className="mx-auto flex max-w-[440px] items-center justify-center gap-2 text-center">
            <p className="text-[10px] text-slate-400">
              © {new Date().getFullYear()} HireHub. All rights reserved.
            </p>
          </div>
        </footer>

      </main>
    </div>
  )
}

export default AuthLayout