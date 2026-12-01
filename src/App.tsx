import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { FindArtisansPage } from './pages/public/FindArtisansPage';
import { CategoriesPage } from './pages/public/CategoriesPage';
import { ArtisanPublicProfilePage } from './pages/public/ArtisanPublicProfilePage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { FaqPage } from './pages/public/FaqPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { PrivacyPolicyPage } from './pages/public/PrivacyPolicyPage';
import { TermsPage } from './pages/public/TermsPage';

// Artisan Dashboard Pages
import { ArtisanDashboardPage } from './pages/artisan/ArtisanDashboardPage';
import { ArtisanProfilePage } from './pages/artisan/ArtisanProfilePage';
import { ArtisanPortfolioPage } from './pages/artisan/ArtisanPortfolioPage';
import { ArtisanServicesPage } from './pages/artisan/ArtisanServicesPage';
import { ArtisanApplicationStatusPage } from './pages/artisan/ArtisanApplicationStatusPage';
import { ArtisanNotificationsPage } from './pages/artisan/ArtisanNotificationsPage';
import { ArtisanSettingsPage } from './pages/artisan/ArtisanSettingsPage';

// Customer Dashboard Pages
import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage';
import { CustomerSavedArtisansPage } from './pages/customer/CustomerSavedArtisansPage';
import { CustomerReviewsPage } from './pages/customer/CustomerReviewsPage';
import { CustomerReportsPage } from './pages/customer/CustomerReportsPage';
import { CustomerNotificationsPage } from './pages/customer/CustomerNotificationsPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';
import { CustomerSettingsPage } from './pages/customer/CustomerSettingsPage';

// Administrator Dashboard Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminApplicationsPage } from './pages/admin/AdminApplicationsPage';
import { AdminArtisansPage } from './pages/admin/AdminArtisansPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminFeaturedArtisansPage } from './pages/admin/AdminFeaturedArtisansPage';
import { AdminAnnouncementsPage } from './pages/admin/AdminAnnouncementsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/find-artisans" element={<FindArtisansPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/artisan/:id" element={<ArtisanPublicProfilePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Artisan Protected Routes */}
            <Route
              path="/artisan/dashboard"
              element={
                <ProtectedRoute allowedRoles={['artisan', 'admin']}>
                  <ArtisanDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/artisan/profile"
              element={
                <ProtectedRoute allowedRoles={['artisan', 'admin']}>
                  <ArtisanProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/artisan/portfolio"
              element={
                <ProtectedRoute allowedRoles={['artisan', 'admin']}>
                  <ArtisanPortfolioPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/artisan/services"
              element={
                <ProtectedRoute allowedRoles={['artisan', 'admin']}>
                  <ArtisanServicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/artisan/application-status"
              element={
                <ProtectedRoute allowedRoles={['artisan', 'admin']}>
                  <ArtisanApplicationStatusPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/artisan/notifications"
              element={
                <ProtectedRoute allowedRoles={['artisan', 'admin']}>
                  <ArtisanNotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/artisan/settings"
              element={
                <ProtectedRoute allowedRoles={['artisan', 'admin']}>
                  <ArtisanSettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Customer Protected Routes */}
            <Route
              path="/customer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/saved-artisans"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerSavedArtisansPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/reviews"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerReviewsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/reports"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/notifications"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerNotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/profile"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/settings"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerSettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Administrator Protected Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/applications"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminApplicationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/artisans"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminArtisansPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/customers"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminCustomersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminCategoriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reviews"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminReviewsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/featured-artisans"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminFeaturedArtisansPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/announcements"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminAnnouncementsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminAnalyticsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminSettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
