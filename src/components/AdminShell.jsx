import Icon from './Icon.jsx'
import { Brand, adminUrl, adminRolesUrl, adminModulesUrl, adminLogsUrl, adminAuditUrl, signInUrl } from './PageHeader.jsx'
import '../styles/admin.css'

const workspace = [
  ['Users', 'customers', adminUrl], ['Roles & Permissions', 'shield', adminRolesUrl], ['Module Access', 'grid', adminModulesUrl],
  ['Access Logs', 'logs', adminLogsUrl], ['Audit Trail', 'reporting', adminAuditUrl], ['Security Settings', 'lock'],
  ['System Configuration', 'settings'], ['Workflows & Approvals', 'analytics'],
  ['System Activity & Health', 'activity'],
]

export function AdminButton({ icon, children, primary, ...props }) {
  return <button type="button" className={`button ${primary ? 'primary' : 'secondary'}`} {...props}>{icon && <Icon name={icon} />}{children}</button>
}

export function AdminSidebar({ active, onUnavailable }) {
  return (
    <aside className="admin-sidebar">
      <Brand href={import.meta.env.BASE_URL} />
      <div className="admin-workspace-label"><strong>Platform Administration</strong><small>System Administrator</small></div>
      <nav className="admin-nav" aria-label="Admin workspace">
        <small>Role workspace</small>
        {workspace.map(([label, icon, href]) => href ? (
          <a key={label} href={href} aria-current={label === active ? 'page' : undefined}><Icon name={icon} />{label}</a>
        ) : (
          <button type="button" key={label} onClick={() => onUnavailable(label)}><Icon name={icon} />{label}</button>
        ))}
      </nav>
      <div className="admin-sidebar-end">
        <a className="button admin-logout" href={signInUrl}><Icon name="logout" />Logout</a>
        <div className="admin-support"><strong>Need assistance?</strong><p>Contact the ERP support desk for help.</p></div>
      </div>
    </aside>
  )
}
