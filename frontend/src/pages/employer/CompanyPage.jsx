
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  Globe,
  Mail,
  Phone,
  MapPin,
  ArrowLeft,
  Upload,
  Save,
  ShieldCheck,
  FileText,
} from 'lucide-react'

function CompanyPage() {
  const [company, setCompany] = useState({
    name: '',
    email: '',
    phone: '',
    website: '',
    industry: '',
    company_size: '',
    country: 'Ethiopia',
    region: '',
    city: '',
    address: '',
    description: '',
  })

  const handleChange = (event) => {
    const { name, value } = event.target

    setCompany((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    // Company update API will be connected later.
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/employer/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold text-slate-900">
            Company Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your company information and verification details.
          </p>
        </div>

        {/* Verification status */}
        <div className="mb-8 flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h2 className="font-semibold text-amber-900">
              Company verification pending
            </h2>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              Complete your company profile and submit the required
              documents. Our administration team will review your
              information.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Company logo */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Company Logo
            </h2>

            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Building2 size={42} />
              </div>

              <div>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Upload size={17} />
                  Upload Logo
                </button>

                <p className="mt-2 text-xs text-slate-400">
                  PNG, JPG, or SVG. Logo upload will be connected later.
                </p>
              </div>
            </div>
          </section>

          {/* Basic information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <Building2 size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Basic Information
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Name
                </label>

                <input
                  name="name"
                  value={company.name}
                  onChange={handleChange}
                  placeholder="Enter your company name"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Industry
                </label>

                <select
                  name="industry"
                  value={company.industry}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select industry</option>
                  <option value="Technology">Technology</option>
                  <option value="Finance">Finance</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Education">Education</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Construction">Construction</option>
                  <option value="Retail">Retail</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Size
                </label>

                <select
                  name="company_size"
                  value={company.company_size}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select company size</option>
                  <option value="1-10">1–10 employees</option>
                  <option value="11-50">11–50 employees</option>
                  <option value="51-200">51–200 employees</option>
                  <option value="201-500">201–500 employees</option>
                  <option value="501-1000">501–1,000 employees</option>
                  <option value="1000+">1,000+ employees</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Email
                </label>

                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-3.5 text-slate-400" />

                  <input
                    name="email"
                    type="email"
                    value={company.email}
                    onChange={handleChange}
                    placeholder="contact@company.com"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone size={18} className="absolute left-4 top-3.5 text-slate-400" />

                  <input
                    name="phone"
                    value={company.phone}
                    onChange={handleChange}
                    placeholder="+251 9XX XXX XXX"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Website
                </label>

                <div className="relative">
                  <Globe size={18} className="absolute left-4 top-3.5 text-slate-400" />

                  <input
                    name="website"
                    type="url"
                    value={company.website}
                    onChange={handleChange}
                    placeholder="https://www.company.com"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Description
                </label>

                <textarea
                  name="description"
                  value={company.description}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Tell job seekers about your company, mission, services, and work culture..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </section>

          {/* Location */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-2.5 text-green-700">
                <MapPin size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Company Location
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Country
                </label>

                <input
                  name="country"
                  value={company.country}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Region / State
                </label>

                <input
                  name="region"
                  value={company.region}
                  onChange={handleChange}
                  placeholder="Enter region"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  City
                </label>

                <input
                  name="city"
                  value={company.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Street Address
                </label>

                <input
                  name="address"
                  value={company.address}
                  onChange={handleChange}
                  placeholder="Enter street address"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </section>

          {/* Verification documents */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-2.5 text-purple-700">
                <FileText size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Verification Documents
              </h2>
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Upload official company registration or business
              license documents to support your verification request.
            </p>

            <button
              type="button"
              className="mt-5 flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 px-5 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50/50"
            >
              <Upload size={26} className="text-slate-400" />

              <span className="mt-3 text-sm font-semibold text-slate-700">
                Upload verification document
              </span>

              <span className="mt-1 text-xs text-slate-400">
                PDF, JPG, or PNG. Document upload will be connected later.
              </span>
            </button>
          </section>

          {/* Save */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              <Save size={18} />
              Save Company Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CompanyPage