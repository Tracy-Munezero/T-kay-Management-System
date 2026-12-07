import { signInUrl, signUpUrl } from '../routes.js'
import { titleCase } from '../utils/titleCase.js'
import Icon from './Icon.jsx'

export const navigation = [
  ['Platform', '#platform'],
  ['Solutions', '#solutions'],
  ['Security', '#security'],
  ['Partnership', '#partnership'],
]

export {
  financeUrl,
  executiveUrl,
  storeUrl,
  procurementUrl,
  salesUrl,
  adminUrl,
  adminProfileUrl,
  adminRolesUrl,
  adminModulesUrl,
  adminLogsUrl,
  adminAuditUrl,
  adminSecurityUrl,
  adminConfigurationUrl,
  adminWorkflowsUrl,
  adminHealthUrl,
  signInUrl,
  signUpUrl,
  forgotPasswordUrl,
} from '../routes.js'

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
