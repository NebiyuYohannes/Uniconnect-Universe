import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BackgroundShapes from './components/BackgroundShapes';
import CursorTrail from './components/CursorTrail';
import ConsolePanel from './components/ConsolePanel';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import HomePage from './pages/HomePage';
import NewsPage from './pages/NewsPage';
import CustomerBookingsPage from './pages/CustomerBookingsPage';
import ApplyProviderPage from './pages/ApplyProviderPage';
import ProviderCreateListingPage from './pages/ProviderCreateListingPage';
import ProviderBookingsPage from './pages/ProviderBookingsPage';
import AdminApplicationsPage from './pages/AdminApplicationsPage';
import AdminCreateNewsPage from './pages/AdminCreateNewsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import SettingsPage from './pages/SettingsPage';
import ProviderProfilePage from './pages/ProviderProfilePage';
import ManageListingsPage from './pages/ManageListingsPage';
import ChatPage from './pages/ChatPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="scanline" />
        <CursorTrail />
        <BackgroundShapes />
        <ConsolePanel />
        <Navbar />
        <Routes>
          {}
          <Route path="/" element={<HomePage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/provider/:id" element={<ProviderProfilePage />} />

          {}
          <Route path="/settings" element={
            <ProtectedRoute roles={['CUSTOMER', 'SERVICE_PROVIDER', 'ADMIN']}>
              <SettingsPage />
            </ProtectedRoute>
          } />
          
          <Route path="/chat" element={
            <ProtectedRoute roles={['CUSTOMER', 'SERVICE_PROVIDER', 'ADMIN']}>
              <ChatPage />
            </ProtectedRoute>
          } />
          <Route path="/chat/:contactId" element={
            <ProtectedRoute roles={['CUSTOMER', 'SERVICE_PROVIDER', 'ADMIN']}>
              <ChatPage />
            </ProtectedRoute>
          } />

          {}
          <Route path="/bookings" element={
            <ProtectedRoute roles={['CUSTOMER']}>
              <CustomerBookingsPage />
            </ProtectedRoute>
          } />
          <Route path="/apply-provider" element={
            <ProtectedRoute roles={['CUSTOMER']}>
              <ApplyProviderPage />
            </ProtectedRoute>
          } />

          {}
          <Route path="/provider/create-listing" element={
            <ProtectedRoute roles={['SERVICE_PROVIDER']}>
              <ProviderCreateListingPage />
            </ProtectedRoute>
          } />
          <Route path="/provider/manage-listings" element={
            <ProtectedRoute roles={['SERVICE_PROVIDER']}>
              <ManageListingsPage />
            </ProtectedRoute>
          } />
          <Route path="/provider/bookings" element={
            <ProtectedRoute roles={['SERVICE_PROVIDER']}>
              <ProviderBookingsPage />
            </ProtectedRoute>
          } />

          {}
          <Route path="/admin/applications" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminApplicationsPage />
            </ProtectedRoute>
          } />
          <Route path="/admin/create-news" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminCreateNewsPage />
            </ProtectedRoute>
          } />
          <Route path="/admin/dashboard" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          } />
        </Routes>
        <Footer />
      </AuthProvider>
    </BrowserRouter>
  );
}
