
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Search,
  MapPin,
  BriefcaseBusiness,
  Users,
  Building2,
  TrendingUp,
  Code,
  Palette,
  Calculator,
  Megaphone,
  HeartPulse,
  GraduationCap,
  UserPlus,
  FileText,
  CheckCircle2,
  UserCheck,
} from 'lucide-react'

const categories = [
  { name: 'Technology', description: 'Software, IT and engineering', icon: Code },
  { name: 'Design', description: 'Creative and design careers', icon: Palette },
  { name: 'Finance', description: 'Accounting and financial services', icon: Calculator },
  { name: 'Marketing', description: 'Marketing and communications', icon: Megaphone },
  { name: 'Healthcare', description: 'Healthcare and medical careers', icon: HeartPulse },
  { name: 'Education', description: 'Teaching and education', icon: GraduationCap },
]

const benefits = [
  {
    icon: BriefcaseBusiness,
    title: 'Discover opportunities',
    description: 'Explore job opportunities across different industries and find positions that match your career goals.',
  },
  {
    icon: Users,
    title: 'Connect with employers',
    description: 'Discover companies, learn about their opportunities and connect with potential employers.',
  },
  {
    icon: TrendingUp,
    title: 'Grow your career',
    description: 'Build your professional profile, apply for positions and keep track of your applications.',
  },
]

const steps = [
  {
    number: '01',
    icon: UserPlus,
    title: 'Create your account',
    description: 'Register as a job seeker and start building your professional presence.',
  },
  {
    number: '02',
    icon: FileText,
    title: 'Build your profile',
    description: 'Add your experience, education, skills and resume to showcase your qualifications.',
  },
  {
    number: '03',
    icon: CheckCircle2,
    title: 'Apply for jobs',
    description: 'Discover relevant opportunities and submit applications to employers.',
  },
]

function HomePage() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')

  const handleSearch = (event) => {
    event.preventDefault()

    const params = new URLSearchParams()

    if (search.trim()) {
      params.set('search', search.trim())
    }

    if (location.trim()) {
      params.set('location', location.trim())
    }

    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`)
  }

  const searchByCategory = (category) => {
    navigate(`/jobs?category=${encodeURIComponent(category)}`)
  }

  return (
    <div className="bg-white">

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-50">
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-100/60 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 lg:grid-cols-2 lg:py-32">

          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
              <TrendingUp size={16} />
              Your career journey starts here
            </div>

            <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Find the job that
              <span className="text-blue-700"> moves you forward.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
              Discover exciting career opportunities, connect with
              leading companies, and take the next step toward your
              professional future.
            </p>

            {/* Job Search */}
            <form
              onSubmit={handleSearch}
              className="mt-9 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/50 sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-3 px-3">
                <Search className="shrink-0 text-slate-400" size={21} />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Job title or keyword"
                  aria-label="Job title or keyword"
                  className="w-full py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="hidden h-10 w-px bg-slate-200 sm:block" />

              <div className="flex flex-1 items-center gap-3 px-3">
                <MapPin className="shrink-0 text-slate-400" size={21} />

                <input
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="City or location"
                  aria-label="City or location"
                  className="w-full py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-7 py-3 font-semibold text-white transition hover:bg-blue-800"
              >
                <Search size={18} />
                Search Jobs
              </button>
            </form>

            <p className="mt-5 text-sm text-slate-500">
              Popular searches:{' '}
              {['Software Engineer', 'Accountant', 'Marketing'].map(
                (keyword, index) => (
                  <span key={keyword}>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch(keyword)
                        navigate(`/jobs?search=${encodeURIComponent(keyword)}`)
                      }}
                      className="font-medium text-blue-700 hover:underline"
                    >
                      {keyword}
                    </button>
                    {index < 2 && ', '}
                  </span>
                ),
              )}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-800"
              >
                Explore Jobs
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/register"
                className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Create Account
              </Link>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative hidden lg:block">
            <div className="relative mx-auto max-w-lg">
              <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl shadow-slate-300/40">

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">
                      Welcome to HireHub
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-slate-900">
                      Your next opportunity awaits
                    </h3>
                  </div>

                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <BriefcaseBusiness size={25} />
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  {[
                    {
                      title: 'Find your next role',
                      description: 'Explore career opportunities',
                      icon: Search,
                      color: 'bg-blue-100 text-blue-700',
                    },
                    {
                      title: 'Build your profile',
                      description: 'Showcase your professional skills',
                      icon: UserCheck,
                      color: 'bg-purple-100 text-purple-700',
                    },
                    {
                      title: 'Connect with employers',
                      description: 'Move closer to your career goals',
                      icon: Building2,
                      color: 'bg-emerald-100 text-emerald-700',
                    },
                  ].map((item) => {
                    const Icon = item.icon

                    return (
                      <div
                        key={item.title}
                        className="flex items-center gap-4 rounded-2xl border border-slate-100 p-4"
                      >
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                          <Icon size={22} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-slate-900">
                            {item.title}
                          </h4>

                          <p className="mt-1 text-sm text-slate-500">
                            {item.description}
                          </p>
                        </div>

                        <ArrowRight size={18} className="shrink-0 text-slate-400" />
                      </div>
                    )
                  })}
                </div>

                <Link
                  to="/jobs"
                  className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 font-medium text-white transition hover:bg-slate-800"
                >
                  Explore opportunities
                  <ArrowRight size={17} />
                </Link>
              </div>

              {/* Floating Card */}
              <div className="absolute -bottom-7 -left-12 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                    <Users size={22} />
                  </div>

                  <div>
                    <p className="font-bold text-slate-900">
                      Your next step
                    </p>
                    <p className="text-xs text-slate-500">
                      Starts with one application
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute -right-8 -top-7 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <TrendingUp size={22} />
                  </div>

                  <div>
                    <p className="font-bold text-slate-900">
                      Grow your career
                    </p>
                    <p className="text-xs text-slate-500">
                      Start today
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Platform Benefits */}
      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon

            return (
              <div key={benefit.title} className="flex items-start gap-4">
                <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Icon size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    {benefit.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
              Explore opportunities
            </p>

            <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
              Browse by category
            </h2>

            <p className="mt-3 max-w-xl text-slate-500">
              Explore opportunities across different industries
              and discover where your skills can take you.
            </p>
          </div>

          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-800"
          >
            Explore all jobs
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon

            return (
              <button
                key={category.name}
                type="button"
                onClick={() => searchByCategory(category.name)}
                className="group rounded-2xl border border-slate-200 bg-white p-6 text-left transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/50"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700 transition group-hover:bg-blue-700 group-hover:text-white">
                    <Icon size={24} />
                  </div>

                  <ArrowRight
                    size={19}
                    className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-700"
                  />
                </div>

                <h3 className="mt-6 text-lg font-bold text-slate-900">
                  {category.name}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {category.description}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      {/* How HireHub Works */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
              Simple process
            </p>

            <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
              How HireHub works
            </h2>

            <p className="mt-4 leading-relaxed text-slate-500">
              Getting closer to your next career opportunity
              takes just a few simple steps.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon

              return (
                <div
                  key={step.number}
                  className="rounded-2xl border border-slate-200 bg-white p-7"
                >
                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                      <Icon size={25} />
                    </div>

                    <span className="text-3xl font-bold text-slate-200">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-7 text-xl font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 leading-relaxed text-slate-500">
                    {step.description}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-800"
            >
              Create Your Account
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Employer Section */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
              For employers
            </p>

            <h2 className="mt-3 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
              Find the right talent for your company.
            </h2>

            <p className="mt-5 max-w-xl leading-relaxed text-slate-500">
              Connect with qualified candidates, publish job
              opportunities and manage your recruitment process
              through one platform.
            </p>

            <div className="mt-8 space-y-4">
              {[
                'Publish and manage job opportunities',
                'Discover qualified candidates',
                'Review and manage applications',
                'Coordinate your recruitment process',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={19} className="shrink-0 text-blue-700" />
                  <span className="text-sm font-medium text-slate-700">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <Link
              to="/register"
              className="mt-9 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-7 py-3.5 font-semibold text-white transition hover:bg-slate-800"
            >
              Start Hiring
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="rounded-3xl bg-slate-50 p-8 sm:p-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-blue-50 p-4 text-blue-700">
                  <Building2 size={28} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Your company
                  </h3>
                  <p className="text-sm text-slate-500">
                    Your recruitment workspace
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <div className="rounded-xl border border-slate-100 p-4">
                  <p className="text-sm font-semibold text-slate-900">
                    Create job listings
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Reach candidates looking for their next opportunity.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 p-4">
                  <p className="text-sm font-semibold text-slate-900">
                    Manage applications
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Keep your recruitment process organized.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 p-4">
                  <p className="text-sm font-semibold text-slate-900">
                    Build your team
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Connect with people who can help your company grow.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-6 py-20 text-center md:flex-row md:text-left">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Ready to take the next step?
            </h2>

            <p className="mt-4 text-slate-300">
              Create your HireHub account and start exploring
              opportunities that match your ambitions.
            </p>
          </div>

          <Link
            to="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white transition hover:bg-blue-500"
          >
            Get Started Today
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>

    </div>
  )
}

export default HomePage