import { lazy, Suspense } from 'react'
import { SecuritySettingsPage, SystemConfigurationPage } from './pages/AdminSettingsPages.jsx'
import { WorkflowsPage, SystemHealthPage } from './pages/AdminOperationsPages.jsx'
import { ModuleAccessPage, AccessLogsPage, AuditTrailPage } from './pages/AdminRecordsPages.jsx'
import LegalPage, { privacyUrl, termsUrl } from './pages/LegalPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import AdminRolesPage from './pages/AdminRolesPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import HomePage from './pages/HomePage.jsx'
import SignInPage from './pages/SignInPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import { adminAuditUrl, adminProfileUrl, adminSecurityUrl, adminConfigurationUrl, adminWorkflowsUrl, adminHealthUrl, adminLogsUrl, adminModulesUrl, adminRolesUrl, adminUrl, forgotPasswordUrl, executiveUrl, financeUrl, procurementUrl, salesUrl, storeUrl, signInUrl, signUpUrl } from './components/PageHeader.jsx'

const AdminAccountPage = lazy(() => import('./pages/AdminAccountPage.jsx'))
const FinanceWorkspace = lazy(() => import('./pages/FinanceWorkspace.jsx'))
const ExecutiveWorkspace = lazy(() => import('./pages/ExecutiveWorkspace.jsx'))
const StoreWorkspace = lazy(() => import('./pages/StoreWorkspace.jsx'))
const ProcurementWorkspace = lazy(() => import('./pages/ProcurementWorkspace.jsx'))
const SalesWorkspace = lazy(() => import('./pages/SalesWorkspace.jsx'))

export default function App() {
  const pathname = window.location.pathname.replace(/\/$/, '')
  if (pathname === adminProfileUrl) return <Suspense fallback={<main className="container" role="status">Loading account settings…</main>}><AdminAccountPage /></Suspense>
  if (pathname === financeUrl) return <Suspense fallback={<main className="container" role="status">Loading Finance workspace…</main>}><FinanceWorkspace /></Suspense>
  if (pathname === executiveUrl) return <Suspense fallback={<main className="container" role="status">Loading Executive workspace…</main>}><ExecutiveWorkspace /></Suspense>
  if (pathname === storeUrl) return <Suspense fallback={<main className="container" role="status">Loading Store Manager workspace…</main>}><StoreWorkspace /></Suspense>
  if (pathname === procurementUrl) return <Suspense fallback={<main className="container" role="status">Loading Procurement workspace…</main>}><ProcurementWorkspace /></Suspense>
  if (pathname === salesUrl) return <Suspense fallback={<main className="container" role="status">Loading Sales workspace…</main>}><SalesWorkspace /></Suspense>
  if (pathname === adminSecurityUrl) return <SecuritySettingsPage />
  if (pathname === adminConfigurationUrl) return <SystemConfigurationPage />
  if (pathname === adminWorkflowsUrl) return <WorkflowsPage />
  if (pathname === adminHealthUrl) return <SystemHealthPage />
  if (pathname === adminModulesUrl) return <ModuleAccessPage />
  if (pathname === adminLogsUrl) return <AccessLogsPage />
  if (pathname === adminAuditUrl) return <AuditTrailPage />
  if (pathname === adminRolesUrl) return <AdminRolesPage />
  if (pathname === adminUrl) return <AdminPage />
  if (pathname === signInUrl) return <SignInPage />
  if (pathname === signUpUrl) return <SignUpPage />
  if (pathname === forgotPasswordUrl) return <ForgotPasswordPage />
  if (pathname === termsUrl) return <LegalPage policy="terms" />
  if (pathname === privacyUrl) return <LegalPage policy="privacy" />
  return <HomePage />
}
