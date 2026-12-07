import { titleCase } from '../utils/titleCase.js'
import { useEffect, useId, useRef, useState } from 'react'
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

export function WorkspaceSearch({ entries, route }) {
  const [term, setTerm] = useState('')
  const resultsId = useId()
  const input = useRef(null)
  const normalized = term.trim().toLowerCase()
  const matches = normalized ? entries.filter(({ label, context, keywords }) => [label, context, keywords].join(' ').toLowerCase().includes(normalized)).slice(0, 8) : []

  useEffect(() => { setTerm('') }, [route])
  useEffect(() => {
    function shortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        event.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  return <div className="store-workspace-search" onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setTerm('')
  }} onKeyDown={(event) => {
    if (event.key === 'Escape') { setTerm(''); input.current.focus() }
  }}>
    <label className="admin-search">
      <Icon name="search" />
      <input type="search" ref={input} aria-label="Search workspace" aria-controls={normalized ? resultsId : undefined}
        placeholder="Search workspace…" value={term} onChange={(event) => setTerm(event.target.value)} />
      <kbd aria-hidden="true">⌘ K</kbd>
    </label>
    {normalized && <div className="card store-search-results" id={resultsId}>
      {matches.length ? matches.map(({ label, context, url, onSelect }) => <a key={url + label} href={url} onClick={(event) => { setTerm(''); onSelect?.(event) }}><strong>{label}</strong>{context && <small>{context}</small>}</a>)
        : <p className="records-caption" role="status">No workspace results.</p>}
    </div>}
  </div>
}

export function AdminTop({ children, onNotifications }) {
  return (
    <header className="admin-top admin-top-actions">
      {children}
      <WorkspaceSearch entries={[
        ...workspace.map(([label, , url]) => ({ label, url })),
        { label: 'Profile & Settings', url: adminProfileUrl },
      ]} />
      <AdminButton icon="bell" aria-label="Notifications" onClick={onNotifications} />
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
      <Brand href={import.meta.env.BASE_URL} />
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
        <a className="workspace-profile-link" href={adminProfileUrl} aria-current={active === 'Profile & settings' ? 'page' : undefined}>Profile &amp; Settings</a>
        <WorkspaceLogout />
        <div className="admin-support"><strong>Need assistance?</strong><p>Contact the ERP support desk for help.</p></div>
      </div>

    </aside>
  )
}
