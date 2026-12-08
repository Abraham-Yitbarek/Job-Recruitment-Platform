
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Bookmark,
  BriefcaseBusiness,
  MapPin,
  Trash2,
} from 'lucide-react'

import jobService from '../../services/jobService'

const getList = (response) => {
  if (Array.isArray(response)) return response
  return response?.results || []
}

function SavedJobsPage() {
  const [savedJobs, setSavedJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [removingId, setRemovingId] = useState(null)

  useEffect(() => {
    const loadSavedJobs = async () => {
      try {
        setError('')

        const response = await jobService.getSavedJobs()
        const savedJobsList = getList(response)

        const jobsWithDetails = await Promise.all(
          savedJobsList.map(async (savedJob) => {
            const jobId =
              typeof savedJob.job === 'object'
                ? savedJob.job?.id
                : savedJob.job

            if (!jobId) {
              return { ...savedJob, jobDetails: null, jobId: null }
            }

            try {
              const jobDetails = await jobService.getJob(jobId)

              return {
                ...savedJob,
                jobDetails,
                jobId,
              }
            } catch {
              return {
                ...savedJob,
                jobDetails: null,
                jobId,
              }
            }
          })
        )

        setSavedJobs(jobsWithDetails)
      } catch (err) {
        console.error('Failed to load saved jobs:', err)
        setError(
          err.response?.data?.detail ||
            'Unable to load your saved jobs. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadSavedJobs()
  }, [])

  const handleRemove = async (savedJobId) => {
    try {
      setRemovingId(savedJobId)

      await jobService.removeSavedJob(savedJobId)

      setSavedJobs((currentJobs) =>
        currentJobs.filter((job) => job.id !== savedJobId)
      )
    } catch (err) {
      console.error('Failed to remove saved job:', err)
      setError(
        err.response?.data?.detail ||
          'Unable to remove this saved job. Please try again.'
      )
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <Link
          to="/job-seeker/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <Bookmark size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Saved Jobs
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Keep track of the opportunities you're interested in.
              </p>
            </div>
          </div>

          {!loading && (
            <p className="mt-5 text-sm font-medium text-slate-600">
              {savedJobs.length}{' '}
              {savedJobs.length === 1 ? 'job' : 'jobs'} saved
            </p>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-700" />
            <p className="mt-4 text-sm text-slate-500">
              Loading your saved jobs...
            </p>
          </div>
        ) : savedJobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <Bookmark
              size={40}
              className="mx-auto text-slate-300"
            />

            <h2 className="mt-5 text-lg font-semibold text-slate-900">
              No saved jobs yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              When you find a job you're interested in, save it
              and it will appear here.
            </p>

            <Link
              to="/jobs"
              className="mt-6 inline-flex items-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {savedJobs.map((savedJob) => {
              const job = savedJob.jobDetails
              const title =
                job?.title || savedJob.job_title || 'Job opportunity'

              return (
                <div
                  key={savedJob.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-bold text-slate-900">
                        {title}
                      </h2>

                      <p className="mt-1 text-sm font-medium text-slate-600">
                        {job?.company_name || 'Company information unavailable'}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                        {job?.location && (
                          <span className="flex items-center gap-1.5">
                            <MapPin size={15} />
                            {job.location}
                          </span>
                        )}

                        {job?.employment_type && (
                          <span className="flex items-center gap-1.5">
                            <BriefcaseBusiness size={15} />
                            {job.employment_type
                              .toLowerCase()
                              .replaceAll('_', ' ')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {savedJob.jobId && (
                        <Link
                          to={`/jobs/${savedJob.jobId}`}
                          className="flex-1 rounded-xl bg-blue-700 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-blue-800 sm:flex-none"
                        >
                          View Job
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemove(savedJob.id)}
                        disabled={removingId === savedJob.id}
                        className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                        {removingId === savedJob.id
                          ? 'Removing...'
                          : 'Remove'}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default SavedJobsPage