import { titleCase } from '../utils/titleCase.js'
import { useRef } from 'react'
import Icon from './Icon.jsx'
import { Brand, adminUrl, adminRolesUrl, adminModulesUrl, adminLogsUrl, adminAuditUrl, adminSecurityUrl, adminConfigurationUrl, adminWorkflowsUrl, adminHealthUrl, adminProfileUrl, signInUrl } from './PageHeader.jsx'
import '../styles/admin.css'

const workspace = [
  ['Users', 'customers', adminUrl], ['Roles & Permissions', 'shield', adminRolesUrl], ['Module Access', 'grid', adminModulesUrl],
  ['Access Logs', 'logs', adminLogsUrl], ['Audit Trail', 'reporting', adminAuditUrl], ['Security Settings', 'lock', adminSecurityUrl],
  ['System Configuration', 'settings', adminConfigurationUrl], ['Workflows & Approvals', 'analytics', adminWorkflowsUrl],
  ['System Activity & Health', 'activity', adminHealthUrl],
]

export function AdminButton({ icon, children, primary, ...props }) {
  return <button type="button" className={`button ${primary ? 'primary' : 'secondary'}`} {...props}>{icon && <Icon name={icon} />}{typeof children === 'string' ? titleCase(children) : children}</button>
}

export function AdminTop({ onNotifications }) {
  return (
    <header className="admin-top admin-top-actions">
      <AdminButton icon="bell" aria-label="Notifications" aria-haspopup="dialog" onClick={onNotifications} />
      <span className="admin-language">EN</span>
    </header>
  )
}

export function WorkspaceLogout() {
  const logoutDialog = useRef(null)
  return (
    <>
      <button className="button admin-logout" type="button" aria-haspopup="dialog" onClick={() => logoutDialog.current.showModal()}>
          <Icon name="logout" />Log Out
        </button>
      <dialog className="admin-logout-dialog" ref={logoutDialog} aria-labelledby="logout-title">
        <span className="admin-logout-icon"><Icon name="logout" /></span>
        <h2 id="logout-title">Are You Sure You Want to Log Out?</h2>
        <form className="actions" method="dialog">
          <button className="button secondary" autoFocus>Cancel</button>
          <a className="button admin-logout-confirm" href={signInUrl}>Log Out</a>
        </form>
      </dialog>
    </>
  )
}

export function AdminSidebar({ active, onUnavailable }) {

  return (
    <aside className="admin-sidebar">
      <Brand href={adminUrl} />
      <div className="admin-workspace-label"><strong>Platform Administration</strong><small>System Administrator</small></div>
      <nav className="admin-nav" aria-label="Admin workspace">
        <small>Role workspace</small>
        {workspace.map(([label, icon, href]) => href ? (
          <a key={label} href={href} aria-current={label === active ? 'page' : undefined}><Icon name={icon} />{titleCase(label)}</a>
        ) : (
          <button type="button" key={label} onClick={() => onUnavailable(label)}><Icon name={icon} />{titleCase(label)}</button>
        ))}
      </nav>
      <div className="admin-sidebar-end">
        <a className="workspace-profile-link" href={adminProfileUrl} aria-current={active === 'Profile & Settings' ? 'page' : undefined}>Profile &amp; Settings</a>
        <WorkspaceLogout />
        <div className="admin-support"><strong>Need assistance?</strong><p>Contact the ERP support desk for help.</p></div>
      </div>

    </aside>
  )
}
