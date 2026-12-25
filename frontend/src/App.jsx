
import useAuthStore from './store/authStore'
import { Navigate, Route, Routes } from 'react-router-dom'

// Public pages
import HomePage from './pages/HomePage'
import JobsPage from './pages/jobs/JobsPage'
import JobDetailsPage from './pages/jobs/JobDetailsPage'

// Authentication pages
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import GoogleOnboardingPage from './pages/auth/GoogleOnboardingPage'

// Job seeker pages
import JobSeekerDashboard from './pages/job-seeker/DashboardPage'
import JobSeekerProfile from './pages/job-seeker/ProfilePage'
import EducationPage from './pages/job-seeker/EducationPage'
import ExperiencePage from './pages/job-seeker/ExperiencePage'
import SkillsPage from './pages/job-seeker/SkillsPage'
import LanguagesPage from './pages/job-seeker/LanguagesPage'
import ResumesPage from './pages/job-seeker/ResumesPage'
import ApplicationsPage from './pages/job-seeker/ApplicationsPage'
import ApplicationDetailsPage from './pages/job-seeker/ApplicationDetailsPage'
import SavedJobsPage from './pages/job-seeker/SavedJobsPage'

// Employer pages
import EmployerDashboard from './pages/employer/DashboardPage'
import CompanyPage from './pages/employer/CompanyPage'
import EmployerJobsPage from './pages/employer/JobsPage'
import JobFormPage from './pages/employer/JobFormPage'
import EmployerApplicationsPage from './pages/employer/ApplicationsPage'
import EmployerInterviewsPage from './pages/employer/InterviewsPage'
import TeamPage from './pages/employer/TeamPage'

// Admin pages
import AdminDashboard from './pages/admin/DashboardPage'
import AdminCompaniesPage from './pages/admin/CompaniesPage'
import AdminJobsPage from './pages/admin/JobsPage'

// Layouts
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'

// Route protection
import ProtectedRoute from './routes/ProtectedRoute'
import CompanyMemberRoute from './routes/CompanyMemberRoute'

// Authentication initialization
import AuthInitializer from './components/common/AuthInitializer'

function HomeRoute() {
  const user = useAuthStore((state) => state.user)
  const isLoading = useAuthStore((state) => state.isLoading)

  if (isLoading) {
    return null
  }

  const role = String(user?.user_type || user?.role || '')
    .trim()
    .toUpperCase()

  const isAdmin = Boolean(
    user?.is_staff ||
    user?.is_superuser ||
    role === 'ADMIN' ||
    role === 'SUPERUSER'
  )

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />
  }

  return <HomePage />
}

function App() {
  return (
    <>
      <AuthInitializer />

      <Routes>
        {/* Authentication pages - No public navbar or footer */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/google-onboarding"
            element={<GoogleOnboardingPage />}
          />
        </Route>

        {/* Shared Main Layout */}
        <Route element={<MainLayout />}>
          {/* Public pages */}
          <Route path="/" element={<HomeRoute />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />

          {/* Job seeker routes */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['JOB_SEEKER', 'BOTH']} />
            }
          >
            <Route
              path="/job-seeker/dashboard"
              element={<JobSeekerDashboard />}
            />
            <Route
              path="/job-seeker/profile"
              element={<JobSeekerProfile />}
            />
            <Route
              path="/job-seeker/education"
              element={<EducationPage />}
            />
            <Route
              path="/job-seeker/experience"
              element={<ExperiencePage />}
            />
            <Route
              path="/job-seeker/skills"
              element={<SkillsPage />}
            />
            <Route
              path="/job-seeker/languages"
              element={<LanguagesPage />}
            />
            <Route
              path="/job-seeker/resumes"
              element={<ResumesPage />}
            />
            <Route
              path="/job-seeker/applications"
              element={<ApplicationsPage />}
            />
            <Route
              path="/job-seeker/saved-jobs"
              element={<SavedJobsPage />}
            />
            <Route
              path="/job-seeker/applications/:id"
              element={<ApplicationDetailsPage />}
            />
          </Route>

          {/* Employer workspace */}
          <Route element={<CompanyMemberRoute />}>
            <Route
              path="/employer/dashboard"
              element={<EmployerDashboard />}
            />
            <Route
              path="/employer/company"
              element={<CompanyPage />}
            />
            <Route
              path="/employer/jobs"
              element={<EmployerJobsPage />}
            />
            <Route
              path="/employer/jobs/create"
              element={<JobFormPage />}
            />
            <Route
              path="/employer/jobs/:id/edit"
              element={<JobFormPage />}
            />
            <Route
              path="/employer/applications"
              element={<EmployerApplicationsPage />}
            />
            <Route
              path="/employer/interviews"
              element={<EmployerInterviewsPage />}
            />
          </Route>

          {/* Team management */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/employer/team"
              element={<TeamPage />}
            />
          </Route>

          {/* Admin workspace */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'SUPERUSER']} />
            }
          >
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />
            <Route
              path="/admin/companies"
              element={<AdminCompaniesPage />}
            />
            <Route
              path="/admin/jobs"
              element={<AdminJobsPage />}
            />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App