
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  BriefcaseBusiness,
  Clock,
  Building2,
  CalendarDays,
  Banknote,
  Bookmark,
  Share2,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react'

const sampleJob = {
  title: 'Senior Software Engineer',
  company: 'EthioTech Solutions',
  location: 'Addis Ababa, Ethiopia',
  employmentType: 'Full-time',
  workplace: 'Hybrid',
  experience: '3–5 years',
  salary: 'Negotiable',
  posted: '2 days ago',
  deadline: 'January 15, 2027',
  category: 'Technology',
  description:
    'EthioTech Solutions is looking for a talented Senior Software Engineer to join our growing engineering team. You will work on modern software solutions, collaborate with experienced professionals, and help build reliable applications that solve real-world problems.',
  responsibilities: [
    'Design, develop, and maintain scalable software applications.',
    'Write clean, maintainable, and efficient code.',
    'Collaborate with designers, product managers, and developers.',
    'Review code and contribute to engineering best practices.',
    'Identify and resolve technical issues.',
    'Participate in technical planning and architecture decisions.',
  ],
  requirements: [
    'Bachelor’s degree in Computer Science or a related field.',
    'At least 3 years of professional software development experience.',
    'Strong knowledge of JavaScript, Python, or similar languages.',
    'Experience working with REST APIs and relational databases.',
    'Understanding of version control systems such as Git.',
    'Strong communication and problem-solving skills.',
  ],
  benefits: [
    'Competitive compensation.',
    'Professional development opportunities.',
    'Flexible working arrangements.',
    'Collaborative and supportive working environment.',
  ],
}

function JobDetailsPage() {
  const { id } = useParams()

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Back navigation */}
      <div className="mx-auto max-w-7xl px-6 pt-8">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to jobs
        </Link>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[1fr_340px]">

        {/* Main job content */}
        <main>
          {/* Job header */}
          <section className="rounded-2xl border border-slate-200 bg-white p-7">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
              <div className="flex gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <Building2 size={30} />
                </div>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                    {sampleJob.category}
                  </span>

                  <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                    {sampleJob.title}
                  </h1>

                  <p className="mt-2 font-medium text-slate-600">
                    {sampleJob.company}
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
                Open position
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-4 border-t border-slate-100 pt-6 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <MapPin size={17} />
                {sampleJob.location}
              </span>

              <span className="flex items-center gap-2">
                <BriefcaseBusiness size={17} />
                {sampleJob.employmentType}
              </span>

              <span className="flex items-center gap-2">
                <Clock size={17} />
                {sampleJob.workplace}
              </span>

              <span className="flex items-center gap-2">
                <GraduationCap size={17} />
                {sampleJob.experience}
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  alert('Please log in to apply for this job.')
                }}
                className="flex-1 rounded-xl bg-blue-700 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-800 sm:flex-none"
              >
                Apply for this job
              </button>

              <button
                type="button"
                aria-label="Save job"
                className="rounded-xl border border-slate-200 p-3.5 text-slate-600 transition hover:border-blue-200 hover:text-blue-700"
              >
                <Bookmark size={20} />
              </button>

              <button
                type="button"
                aria-label="Share job"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: sampleJob.title,
                      url: window.location.href,
                    })
                  } else {
                    navigator.clipboard.writeText(window.location.href)
                    alert('Job link copied.')
                  }
                }}
                className="rounded-xl border border-slate-200 p-3.5 text-slate-600 transition hover:border-blue-200 hover:text-blue-700"
              >
                <Share2 size={20} />
              </button>
            </div>
          </section>

          {/* Job description */}
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-7">
            <h2 className="text-xl font-bold text-slate-900">
              Job Description
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              {sampleJob.description}
            </p>

            <div className="mt-9">
              <h3 className="text-lg font-bold text-slate-900">
                Key Responsibilities
              </h3>

              <ul className="mt-5 space-y-4">
                {sampleJob.responsibilities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-7 text-slate-600"
                  >
                    <CheckCircle2
                      size={19}
                      className="mt-1 shrink-0 text-emerald-600"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-9">
              <h3 className="text-lg font-bold text-slate-900">
                Requirements and Qualifications
              </h3>

              <ul className="mt-5 space-y-4">
                {sampleJob.requirements.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-7 text-slate-600"
                  >
                    <CheckCircle2
                      size={19}
                      className="mt-1 shrink-0 text-emerald-600"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-9">
              <h3 className="text-lg font-bold text-slate-900">
                Benefits
              </h3>

              <ul className="mt-5 space-y-4">
                {sampleJob.benefits.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-7 text-slate-600"
                  >
                    <CheckCircle2
                      size={19}
                      className="mt-1 shrink-0 text-emerald-600"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </main>

        {/* Sidebar */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Job Overview
            </h2>

            <div className="mt-6 space-y-6">
              <div className="flex items-start gap-3">
                <Banknote className="text-blue-700" size={21} />

                <div>
                  <p className="text-xs text-slate-400">Salary</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {sampleJob.salary}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <BriefcaseBusiness className="text-blue-700" size={21} />

                <div>
                  <p className="text-xs text-slate-400">Employment type</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {sampleJob.employmentType}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays className="text-blue-700" size={21} />

                <div>
                  <p className="text-xs text-slate-400">Application deadline</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {sampleJob.deadline}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="text-blue-700" size={21} />

                <div>
                  <p className="text-xs text-slate-400">Date posted</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {sampleJob.posted}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Building2 size={23} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  {sampleJob.company}
                </h3>

                <p className="text-xs text-slate-500">
                  Employer
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-600">
              Learn more about this employer and explore their career opportunities.
            </p>

            <button
              type="button"
              className="mt-5 w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Company
            </button>
          </section>

          <p className="text-center text-xs text-slate-400">
            Job reference: {id}
          </p>
        </aside>
      </div>
    </div>
  )
}

export default JobDetailsPage