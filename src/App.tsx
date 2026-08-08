import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from '@/components/layout/PublicLayout'
import AppLayout from '@/components/layout/AppLayout'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

// Site público
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const ServicesPage = lazy(() => import('@/pages/public/ServicesPage'))
const CasesPage = lazy(() => import('@/pages/public/CasesPage'))
const CaseDetailPage = lazy(() => import('@/pages/public/CaseDetailPage'))
const AboutPage = lazy(() => import('@/pages/public/AboutPage'))
const ContactPage = lazy(() => import('@/pages/public/ContactPage'))
const BriefPage = lazy(() => import('@/pages/public/BriefPage'))

// Autenticação (layout em branco)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'))

// Área logada
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'))
const LeadsPage = lazy(() => import('@/pages/app/LeadsPage'))
const ProposalsPage = lazy(() => import('@/pages/app/ProposalsPage'))
const CasesAdminPage = lazy(() => import('@/pages/app/CasesAdminPage'))
const ServicesAdminPage = lazy(() => import('@/pages/app/ServicesAdminPage'))
const TestimonialsPage = lazy(() => import('@/pages/app/TestimonialsPage'))
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/app/NotFoundPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()
  if (!isAuth) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <>{children}</>
}

function PageLoader() {
  return (
    <div
      className="flex h-screen w-full items-center justify-center"
      style={{ backgroundColor: 'var(--tx-body-bg)' }}
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const applyTheme = useUiStore((s) => s.applyTheme)

  useEffect(() => {
    applyTheme()
    document.title = 'Estúdio Norte — Portfólio & Agência'
  }, [applyTheme])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Site público */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/servicos" element={<ServicesPage />} />
          <Route path="/cases" element={<CasesPage />} />
          <Route path="/cases/:slug" element={<CaseDetailPage />} />
          <Route path="/sobre" element={<AboutPage />} />
          <Route path="/contato" element={<ContactPage />} />
          <Route path="/orcamento" element={<BriefPage />} />
        </Route>

        {/* Autenticação */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />

        {/* Área logada */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="leads" element={<LeadsPage />} />
          <Route path="orcamentos" element={<ProposalsPage />} />
          <Route path="cases" element={<CasesAdminPage />} />
          <Route path="servicos" element={<ServicesAdminPage />} />
          <Route path="depoimentos" element={<TestimonialsPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
