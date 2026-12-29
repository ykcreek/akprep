import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/shared/auth/AuthProvider'
import { ProtectedRoute } from '@/shared/auth/ProtectedRoute'
import { SiteLayout } from '@/shared/layout/SiteLayout/SiteLayout'
import { AdminLayout } from '@/shared/layout/AdminLayout/AdminLayout'
import { features } from '@/shared/config/features'

// Public
import Home from '@/pages/Home/Home'
import AboutUs from '@/pages/AboutUs/AboutUs'
import FAQ from '@/pages/FAQ/FAQ'
import InterestForm from '@/pages/InterestForm/InterestForm'
import Login from '@/pages/Login/Login'
import Privacy from '@/pages/Legal/Privacy'
import Terms from '@/pages/Legal/Terms'
import Accessibility from '@/pages/Legal/Accessibility'
import StyleGuide from '@/pages/StyleGuide/StyleGuide'
import NotFound from '@/pages/NotFound/NotFound'
import ProductPage from '@/pages/Products/ProductPage'
import ThankYou from '@/pages/Products/ThankYou'
import EssayIntake from '@/pages/Products/EssayIntake'
import Book from '@/pages/Book/Book'
import Unsubscribe from '@/pages/Unsubscribe/Unsubscribe'

// Signed in
import Client from '@/pages/Client/Client'
import AdminLogin from '@/pages/Admin/AdminLogin'
import Overview from '@/pages/Admin/Overview'
import Analytics from '@/pages/Admin/Analytics'
import Products from '@/pages/Admin/Products'
import Logos from '@/pages/Admin/Logos'
import { AdminGate } from '@/shared/admin'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/about-us" element={<AboutUs />} />
            <Route path="/resources/:id" element={<ProductPage />} />
            <Route path="/thank-you/:id" element={<ThankYou />} />
            <Route path="/essay-review/intake" element={<EssayIntake />} />
            <Route path="/unsubscribe" element={<Unsubscribe />} />
            <Route path="/unsubscribe/:code" element={<Unsubscribe />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/interest-form" element={<InterestForm />} />
            <Route path="/book" element={<Book />} />
            {features.accounts && <Route path="/login" element={<Login />} />}
            {features.admin && <Route path="/admin/login" element={<AdminLogin />} />}
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/accessibility" element={<Accessibility />} />
            <Route path="/styleguide" element={<StyleGuide />} />
            {features.accounts && (
              <Route
                path="/client"
                element={
                  <ProtectedRoute role="student">
                    <Client />
                  </ProtectedRoute>
                }
              />
            )}
            <Route path="*" element={<NotFound />} />
          </Route>

          {features.admin && (
            <Route
              path="/admin"
              element={
                <AdminGate>
                  <AdminLayout />
                </AdminGate>
              }
            >
              <Route index element={<Overview />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="products" element={<Products />} />
              <Route path="logos" element={<Logos />} />
            </Route>
          )}
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
