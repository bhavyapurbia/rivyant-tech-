import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { ScrollToTop } from './components/common/ScrollToTop';

import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { ServicesPage } from './pages/public/ServicesPage';
import { ProjectsPage } from './pages/public/ProjectsPage';
import { PublicProjectDetailPage } from './pages/public/PublicProjectDetailPage';
import { TeamPage } from './pages/public/TeamPage';
import { PlansPage } from './pages/public/PlansPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { PrivacyPolicyPage, TermsPage } from './pages/public/LegalPages';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterLeaderPage } from './pages/public/RegisterLeaderPage';
import { LeaderStatusPage } from './pages/public/LeaderStatusPage';
import { AccessDeniedPage } from './pages/public/AccessDeniedPage';

// Admin Pages
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminLeadersPage } from './pages/admin/AdminLeadersPage';
import { AdminOurTeamPage } from './pages/admin/AdminOurTeamPage';
import { AdminTeamMembersPage } from './pages/admin/AdminTeamMembersPage';
import { AdminClientsPage } from './pages/admin/AdminClientsPage';
import { AdminServicesPage } from './pages/admin/AdminServicesPage';
import { AdminPlansPage } from './pages/admin/AdminPlansPage';
import { AdminTestimonialsPage } from './pages/admin/AdminTestimonialsPage';
import { AdminInquiriesPage } from './pages/admin/AdminInquiriesPage';
import { AdminPortfolioPage } from './pages/admin/AdminPortfolioPage';
import { AdminRequestsPage } from './pages/admin/AdminRequestsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

// Leader Pages
import { LeaderOverviewPage } from './pages/leader/LeaderOverviewPage';
import { LeaderProjectsPage } from './pages/leader/LeaderProjectsPage';
import { LeaderTeamPage } from './pages/leader/LeaderTeamPage';
import { LeaderTasksPage } from './pages/leader/LeaderTasksPage';
import { LeaderMilestonesPage } from './pages/leader/LeaderMilestonesPage';
import { LeaderUpdatesPage } from './pages/leader/LeaderUpdatesPage';
import { LeaderFilesPage } from './pages/leader/LeaderFilesPage';

// Member Pages
import { MemberDashboardPage } from './pages/member/MemberDashboardPage';

// Shared Dashboard Pages
import { ProjectDetailDashboardPage } from './pages/shared/ProjectDetailDashboardPage';
import { ProjectRecordsPage } from './pages/shared/ProjectRecordsPage';
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { ProfilePage } from './pages/shared/ProfilePage';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <SiteSettingsProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
            <ScrollToTop />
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
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
      </SiteSettingsProvider>
    </ThemeProvider>
  );
};

export default App;
