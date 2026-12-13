import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import SpiderWebBackdrop from './components/SpiderWebBackdrop'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import PageTransition from './components/PageTransition'
import HomePage from './pages/HomePage'
import DestinationsPage from './pages/DestinationsPage'
import AboutPage from './pages/AboutPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import BookingPage from './pages/BookingPage'
import BookingConfirmationPage from './pages/BookingConfirmationPage'
import AdminRoute from './components/admin/AdminRoute'
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminPackagesPage from './pages/admin/AdminPackagesPage'
import AdminCustomersPage from './pages/admin/AdminCustomersPage'
import AdminBookingsPage from './pages/admin/AdminBookingsPage'
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage'
import CustomerRoute from './components/customer/CustomerRoute'
import CustomerLayout from './components/customer/CustomerLayout'
import CustomerDashboardPage from './pages/customer/CustomerDashboardPage'
import MyBookingsPage from './pages/customer/MyBookingsPage'
import ProfilePage from './pages/customer/ProfilePage'
import PaymentPage from './pages/customer/PaymentPage'
import PaymentConfirmationPage from './pages/customer/PaymentConfirmationPage'
import InvoicesPage from './pages/customer/InvoicesPage'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname])

  return null
}

function AppRoutes() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')
  const isCustomerPortalRoute =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/my-bookings') ||
    location.pathname.startsWith('/invoices') ||
    location.pathname.startsWith('/payment') ||
    location.pathname.startsWith('/profile')

  const transitionKey = isAdminRoute
    ? '/admin'
    : isCustomerPortalRoute
      ? '/customer-portal'
      : location.pathname

  return (
    <div className="app-shell">
      <SpiderWebBackdrop />
      {!isAdminRoute && <Navbar />}
      <ScrollToTop />
      <main className="app-main">
        <PageTransition routeKey={transitionKey}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/packages" element={<BookingPage />} />
            <Route path="/book" element={<BookingPage />} />
            <Route path="/book/:id" element={<BookingPage />} />
            <Route path="/booking-confirmation" element={<BookingConfirmationPage />} />
            <Route
              element={
                <CustomerRoute>
                  <CustomerLayout />
                </CustomerRoute>
              }
            >
              <Route path="/dashboard" element={<CustomerDashboardPage />} />
              <Route path="/my-bookings" element={<MyBookingsPage />} />
              <Route path="/invoices" element={<InvoicesPage />} />
              <Route path="/payment" element={<PaymentPage />} />
              <Route path="/payment/:bookingId" element={<PaymentPage />} />
              <Route path="/payment-confirmation/:paymentId" element={<PaymentConfirmationPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="packages" element={<AdminPackagesPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
              <Route path="bookings" element={<AdminBookingsPage />} />
              <Route path="payments" element={<AdminPaymentsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PageTransition>
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
