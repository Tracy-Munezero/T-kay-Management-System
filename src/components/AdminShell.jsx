import { useRef } from 'react'
import Icon from './Icon.jsx'
import { Brand, adminUrl, adminRolesUrl, adminModulesUrl, adminLogsUrl, adminAuditUrl, adminSecurityUrl, adminConfigurationUrl, adminWorkflowsUrl, adminHealthUrl, signInUrl } from './PageHeader.jsx'
import '../styles/admin.css'

const workspace = [
  ['Users', 'customers', adminUrl], ['Roles & Permissions', 'shield', adminRolesUrl], ['Module Access', 'grid', adminModulesUrl],
  ['Access Logs', 'logs', adminLogsUrl], ['Audit Trail', 'reporting', adminAuditUrl], ['Security Settings', 'lock', adminSecurityUrl],
  ['System Configuration', 'settings', adminConfigurationUrl], ['Workflows & Approvals', 'analytics', adminWorkflowsUrl],
  ['System Activity & Health', 'activity', adminHealthUrl],
]

export function AdminButton({ icon, children, primary, ...props }) {
  return <button type="button" className={`button ${primary ? 'primary' : 'secondary'}`} {...props}>{icon && <Icon name={icon} />}{children}</button>
}

export function AdminSidebar({ active, onUnavailable }) {
  const logoutDialog = useRef(null)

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
        <button className="button admin-logout" type="button" aria-haspopup="dialog" onClick={() => logoutDialog.current.showModal()}>
          <Icon name="logout" />Logout
        </button>
        <div className="admin-support"><strong>Need assistance?</strong><p>Contact the ERP support desk for help.</p></div>
      </div>
      <dialog className="admin-logout-dialog" ref={logoutDialog} aria-labelledby="logout-title">
        <span className="admin-logout-icon"><Icon name="logout" /></span>
        <h2 id="logout-title">Are you sure you want to log out?</h2>
        <form className="actions" method="dialog">
          <button className="button secondary" autoFocus>Cancel</button>
          <a className="button admin-logout-confirm" href={signInUrl}>Log out</a>
        </form>
      </dialog>
    </aside>
  )
}
