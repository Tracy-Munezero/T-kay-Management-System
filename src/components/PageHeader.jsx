import { titleCase } from '../utils/titleCase.js'
import Icon from './Icon.jsx'

export const navigation = [
  ['Platform', '#platform'],
  ['Solutions', '#solutions'],
  ['Security', '#security'],
  ['Partnership', '#partnership'],
]

export const financeUrl = import.meta.env.BASE_URL + 'finance'
export const executiveUrl = import.meta.env.BASE_URL + 'executive'
export const storeUrl = import.meta.env.BASE_URL + 'store'
export const procurementUrl = import.meta.env.BASE_URL + 'procurement'
export const salesUrl = import.meta.env.BASE_URL + 'sales'
export const adminUrl = import.meta.env.BASE_URL + 'admin'
export const adminProfileUrl = adminUrl + '/profile'
export const adminRolesUrl = adminUrl + '/roles'
export const adminModulesUrl = adminUrl + '/module-access'
export const adminLogsUrl = adminUrl + '/access-logs'
export const adminAuditUrl = adminUrl + '/audit-trail'
export const adminSecurityUrl = adminUrl + '/security-settings'
export const adminConfigurationUrl = adminUrl + '/system-configuration'
export const adminWorkflowsUrl = adminUrl + '/workflows'
export const adminHealthUrl = adminUrl + '/system-health'
export const signInUrl = import.meta.env.BASE_URL + 'signin'
export const signUpUrl = import.meta.env.BASE_URL + 'signup'
export const forgotPasswordUrl = import.meta.env.BASE_URL + 'forgot-password'

export function Brand({ href = "#top", name = "T-Kay Investment Ltd", subtitle = "in collaboration with AUCA" }) {
  return (
    <a className="brand" href={href}>
      <span className="brand-mark">
        <img src={import.meta.env.BASE_URL + 'images/Tkay%20logo.jpeg'} alt="" width="565" height="473" />
      </span>
      <span><strong>{name}</strong><small>{subtitle}</small></span>
    </a>
  )
}

export default function PageHeader() {
  return (
    <header className="site-header">
      <div className="container header-layout">
        <Brand />
        <nav aria-label="Main navigation">
          {navigation.map(([label, href]) => <a key={href} href={href}>{titleCase(label)}</a>)}
        </nav>
        <div className="actions">
          <a className="button secondary" href={signInUrl}>Sign In</a>
          <a className="button primary" href={signUpUrl}><Icon name="arrow" />Get Started</a>
        </div>
      </div>
    </header>
  )
}
