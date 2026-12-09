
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
import EmployerApplicationsPage from './pages/employer/ApplicationsPage'
import TeamPage from './pages/employer/TeamPage'

// Admin pages
import AdminDashboard from './pages/admin/DashboardPage'
import AdminCompaniesPage from './pages/admin/CompaniesPage'
import AdminJobsPage from './pages/admin/JobsPage'

// Shared layouts
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'

// Route protection
import ProtectedRoute from './routes/ProtectedRoute'
import CompanyMemberRoute from './routes/CompanyMemberRoute'

// Authentication initialization
import AuthInitializer from './components/common/AuthInitializer'

function App() {
  return (
    <>
      <AuthInitializer />

      <Routes>
        {/* Public website */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />
        </Route>

        {/* Authentication */}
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
            path="/employer/applications"
            element={<EmployerApplicationsPage />}
          />
        </Route>

        {/* Team management */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/employer/team"
            element={<TeamPage />}
          />
        </Route>

        {/* Admin routes */}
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

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App