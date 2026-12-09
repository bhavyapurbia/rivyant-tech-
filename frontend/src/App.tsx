import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { ScrollToTop } from './components/common/ScrollToTop';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ClickRippleLayer } from './components/common/ClickRippleLayer';
import { SeoManager } from './components/common/SeoManager';

import { PublicLayout } from './layouts/PublicLayout';

// Public Pages (loaded eagerly for instant first paint)
import { HomePage } from './pages/public/HomePage';
import { ServicesPage } from './pages/public/ServicesPage';
import { ProjectsPage } from './pages/public/ProjectsPage';
import { PublicProjectDetailPage } from './pages/public/PublicProjectDetailPage';
import { TeamPage } from './pages/public/TeamPage';
import { PlansPage } from './pages/public/PlansPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { PrivacyPolicyPage, TermsPage } from './pages/public/LegalPages';

// Lazy-loaded Auth, Dashboard & Portal Pages
const DashboardLayout = lazy(() =>
  import('./layouts/DashboardLayout').then((m) => ({ default: m.DashboardLayout }))
);
const LoginPage = lazy(() => import('./pages/public/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterLeaderPage = lazy(() =>
  import('./pages/public/RegisterLeaderPage').then((m) => ({ default: m.RegisterLeaderPage }))
);
const LeaderStatusPage = lazy(() =>
  import('./pages/public/LeaderStatusPage').then((m) => ({ default: m.LeaderStatusPage }))
);
const AccessDeniedPage = lazy(() =>
  import('./pages/public/AccessDeniedPage').then((m) => ({ default: m.AccessDeniedPage }))
);

const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminProjectsPage = lazy(() =>
  import('./pages/admin/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage }))
);
const AdminLeadersPage = lazy(() =>
  import('./pages/admin/AdminLeadersPage').then((m) => ({ default: m.AdminLeadersPage }))
);
const AdminOurTeamPage = lazy(() =>
  import('./pages/admin/AdminOurTeamPage').then((m) => ({ default: m.AdminOurTeamPage }))
);
const AdminTeamMembersPage = lazy(() =>
  import('./pages/admin/AdminTeamMembersPage').then((m) => ({ default: m.AdminTeamMembersPage }))
);
const AdminClientsPage = lazy(() =>
  import('./pages/admin/AdminClientsPage').then((m) => ({ default: m.AdminClientsPage }))
);
const AdminServicesPage = lazy(() =>
  import('./pages/admin/AdminServicesPage').then((m) => ({ default: m.AdminServicesPage }))
);
const AdminPlansPage = lazy(() =>
  import('./pages/admin/AdminPlansPage').then((m) => ({ default: m.AdminPlansPage }))
);
const AdminTestimonialsPage = lazy(() =>
  import('./pages/admin/AdminTestimonialsPage').then((m) => ({ default: m.AdminTestimonialsPage }))
);
const AdminInquiriesPage = lazy(() =>
  import('./pages/admin/AdminInquiriesPage').then((m) => ({ default: m.AdminInquiriesPage }))
);
const AdminPortfolioPage = lazy(() =>
  import('./pages/admin/AdminPortfolioPage').then((m) => ({ default: m.AdminPortfolioPage }))
);
const AdminRequestsPage = lazy(() =>
  import('./pages/admin/AdminRequestsPage').then((m) => ({ default: m.AdminRequestsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

const LeaderOverviewPage = lazy(() =>
  import('./pages/leader/LeaderOverviewPage').then((m) => ({ default: m.LeaderOverviewPage }))
);
const LeaderProjectsPage = lazy(() =>
  import('./pages/leader/LeaderProjectsPage').then((m) => ({ default: m.LeaderProjectsPage }))
);
const LeaderTeamPage = lazy(() =>
  import('./pages/leader/LeaderTeamPage').then((m) => ({ default: m.LeaderTeamPage }))
);
const LeaderTasksPage = lazy(() =>
  import('./pages/leader/LeaderTasksPage').then((m) => ({ default: m.LeaderTasksPage }))
);
const LeaderMilestonesPage = lazy(() =>
  import('./pages/leader/LeaderMilestonesPage').then((m) => ({ default: m.LeaderMilestonesPage }))
);
const LeaderUpdatesPage = lazy(() =>
  import('./pages/leader/LeaderUpdatesPage').then((m) => ({ default: m.LeaderUpdatesPage }))
);
const LeaderFilesPage = lazy(() =>
  import('./pages/leader/LeaderFilesPage').then((m) => ({ default: m.LeaderFilesPage }))
);

const MemberDashboardPage = lazy(() =>
  import('./pages/member/MemberDashboardPage').then((m) => ({ default: m.MemberDashboardPage }))
);

const ProjectDetailDashboardPage = lazy(() =>
  import('./pages/shared/ProjectDetailDashboardPage').then((m) => ({
    default: m.ProjectDetailDashboardPage,
  }))
);
const ProjectRecordsPage = lazy(() =>
  import('./pages/shared/ProjectRecordsPage').then((m) => ({ default: m.ProjectRecordsPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/shared/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/shared/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);

const PageLoader: React.FC = () => (
  <div className="flex min-h-[50vh] items-center justify-center bg-white">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#2563EB]" />
  </div>
);

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ClickRippleLayer />
      <ThemeProvider>
        <SiteSettingsProvider>
          <ToastProvider>
            <AuthProvider>
              <BrowserRouter>
                <SeoManager />
                <ScrollToTop />
                <Suspense fallback={<PageLoader />}>
                  <Routes>
              {/* Public Website */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:slug" element={<PublicProjectDetailPage />} />
                <Route path="/team" element={<TeamPage />} />
                <Route path="/plans" element={<PlansPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />
              </Route>

              {/* Auth & Status Pages */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register-leader" element={<RegisterLeaderPage />} />
              <Route path="/leader-status" element={<LeaderStatusPage />} />
              <Route path="/access-denied" element={<AccessDeniedPage />} />

              {/* Protected Main Admin Dashboard */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin" element={<DashboardLayout role="admin" />}>
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="projects" element={<AdminProjectsPage />} />
                  <Route path="projects/:id" element={<ProjectDetailDashboardPage />} />
                  <Route path="project-records" element={<ProjectRecordsPage mode="admin" />} />
                  <Route path="leaders" element={<AdminLeadersPage />} />
                  <Route path="our-team" element={<AdminOurTeamPage />} />
                  <Route path="members" element={<AdminTeamMembersPage />} />
                  <Route path="clients" element={<AdminClientsPage />} />
                  <Route path="services" element={<AdminServicesPage />} />
                  <Route path="plans" element={<AdminPlansPage />} />
                  <Route path="requests" element={<AdminRequestsPage />} />
                  <Route path="inquiries" element={<AdminInquiriesPage />} />
                  <Route path="testimonials" element={<AdminTestimonialsPage />} />
                  <Route path="portfolio" element={<AdminPortfolioPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>
              </Route>

              {/* Protected Team Leader Dashboard */}
              <Route element={<ProtectedRoute allowedRoles={['leader']} />}>
                <Route path="/leader" element={<DashboardLayout role="leader" />}>
                  <Route index element={<LeaderOverviewPage />} />
                  <Route path="projects" element={<LeaderProjectsPage />} />
                  <Route path="projects/:id" element={<ProjectDetailDashboardPage />} />
                  <Route path="project-records" element={<ProjectRecordsPage mode="leader" />} />
                  <Route path="team" element={<LeaderTeamPage />} />
                  <Route path="tasks" element={<LeaderTasksPage />} />
                  <Route path="milestones" element={<LeaderMilestonesPage />} />
                  <Route path="updates" element={<LeaderUpdatesPage />} />
                  <Route path="files" element={<LeaderFilesPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>
              </Route>

              {/* Protected Team Member Workspace */}
              <Route element={<ProtectedRoute allowedRoles={['member']} />}>
                <Route path="/member" element={<MemberDashboardPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
    </SiteSettingsProvider>
  </ThemeProvider>
  </ErrorBoundary>
  );
};

export default App;
