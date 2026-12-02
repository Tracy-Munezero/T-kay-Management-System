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
import { adminAuditUrl, adminSecurityUrl, adminConfigurationUrl, adminWorkflowsUrl, adminHealthUrl, adminLogsUrl, adminModulesUrl, adminRolesUrl, adminUrl, forgotPasswordUrl, signInUrl, signUpUrl } from './components/PageHeader.jsx'

export default function App() {
  const pathname = window.location.pathname.replace(/\/$/, '')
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
