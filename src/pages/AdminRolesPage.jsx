import AdminActionForm from '../components/AdminActionForm.jsx'
import { useEffect, useRef, useState } from 'react'
import { AdminButton, AdminSidebar } from '../components/AdminShell.jsx'
import Icon from '../components/Icon.jsx'
import '../styles/admin-roles.css'

const modules = ['CRM', 'Sales', 'Procurement', 'Inventory', 'Finance', 'Documents', 'Workflows', 'Reports & Analytics']
const actions = ['View', 'Create', 'Edit', 'Delete', 'Approve']

const initialRoles = [
  ['System Administrator', 'Full platform administration', 4, false],
  ['Finance Manager', 'Finance control, reporting and approval authority', 12, true],
  ['Procurement Officer', 'Purchasing and supplier operations', 28, false],
  ['Sales Supervisor', 'CRM and sales team oversight', 19, true],
  ['Internal Auditor', 'Read-only governance access', 7, true],
  ['Warehouse Editor', 'Inventory and dispatch updates', 16, true],
  ['Sales Representative', 'Customer and sales records', 22, false],
  ['Procurement Viewer', 'Read-only purchasing records', 11, false],
  ['AUCA Project Liaison', 'Project documents and workflows', 3, true],
  ['Store Manager', 'Stock control and transfers', 10, false],
  ['Finance Officer', 'Financial record processing', 14, false],
  ['Operations Manager', 'Operational oversight', 6, true],
  ['Support Specialist', 'Staff support', 5, false],
  ['Executive Viewer', 'Read-only business reports', 8, false],
].map(([name, description, users, custom], id) => ({
  id, name, description, users, custom,
  modified: id === 1 ? '30 Sep 2026 · Eric N.' : '—',
  permissions: Object.fromEntries(modules.map((module) => {
    if (id === 0 || (id === 1 && module === 'Finance')) return [module, actions]
    if (id === 1 && module !== 'Reports & Analytics') return [module, actions.slice(0, 3)]
    return [module, ['View']]
  })),
}))

const templates = {
  'Finance Viewer': ['Finance', 'Reports & Analytics'],
  'Sales Viewer': ['CRM', 'Sales'],
  'Procurement Viewer': ['Procurement', 'Inventory'],
  'Start with no access': [],
}

function RoleForm({ title, role, onSubmit, onClose }) {
  const [template, setTemplate] = useState(role ? 'Copy source role' : 'Finance Viewer')
  const [selected, setSelected] = useState(() => role ? modules.filter((module) => role.permissions[module].length) : templates['Finance Viewer'])
  return (
    <AdminActionForm id="role-dialog-title" title={title} description="Start from a secure template, then refine module access after creation."
      label={title} icon="shield" onSubmit={onSubmit} onClose={onClose} actionsAtTop note="Required fields are marked with *.">
      <div className="admin-action-fields">
        <h3>Role definition</h3>
        <label className="setting-field">Role name *<input name="roleName" placeholder="e.g. Regional Finance Reviewer" defaultValue={role ? role.name + ' copy' : ''} onChange={(event) => event.currentTarget.setCustomValidity('')} required /></label>
        <label className="setting-field">Description *<textarea name="description" rows={3} placeholder="Describe responsibilities and intended users" defaultValue={role?.description} required /></label>
      </div>
      <div className="admin-action-fields">
        <h3>Base permissions</h3>
        <label className="setting-field">Permission template *
          <select name="template" value={template} onChange={(event) => {
            const value = event.target.value
            setTemplate(value)
            setSelected(value === 'Copy source role' ? modules.filter((module) => role.permissions[module].length) : templates[value])
          }}>
            {role && <option>Copy source role</option>}
            {Object.entries(templates).map(([name, access]) => <option key={name} value={name}>{name}{access.length ? ' · Read-only ' + access.join(' and ') : ''}</option>)}
          </select>
        </label>
        <div className="admin-action-banner"><Icon name="shield" /><div><strong>Least privilege recommended</strong><p>Only add Create, Edit, Delete or Approve capabilities required for this role.</p></div></div>
      </div>
      <div className="admin-action-fields">
        <h3>Initial module access</h3>
        <div className="actions">{modules.map((module) => (
          <label className="admin-action-check" key={module}><input type="checkbox" name="modules" value={module} checked={selected.includes(module)} onChange={() => setSelected((current) => current.includes(module) ? current.filter((item) => item !== module) : [...current, module])} />{module}</label>
        ))}</div>
      </div>
    </AdminActionForm>
  )
}

export default function AdminRolesPage() {
  const [roles, setRoles] = useState(initialRoles)
  const [selectedId, setSelectedId] = useState(1)
  const [drafts, setDrafts] = useState({})
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [notice, setNotice] = useState('')
  const [dialogTitle, setDialogTitle] = useState('')
  const dialog = useRef(null)
  const search = useRef(null)
  const nextId = useRef(initialRoles.length)
  const role = roles.find(({ id }) => id === selectedId)
  const permissions = drafts[selectedId] ?? role.permissions
  const results = roles.filter(({ name, description }) => (name + ' ' + description).toLowerCase().includes(query.trim().toLowerCase()))
  const displayed = expanded || query.trim() ? results : results.slice(0, 6)

  useEffect(() => { document.title = 'Roles & permissions | T-Kay Investment Ltd' }, [])

  useEffect(() => {
    if (dialogTitle && !dialog.current.open) dialog.current.showModal()
  }, [dialogTitle])

  function openDialog(title) {
    setDialogTitle(title)
  }

  function selectRole(id) {
    setSelectedId(id)
    setNotice('')
  }

  function togglePermission(module, action) {
    const assigned = permissions[module]
    const updated = assigned.includes(action) ? assigned.filter((item) => item !== action) : [...assigned, action]
    setDrafts((current) => ({ ...current, [selectedId]: { ...permissions, [module]: updated } }))
    setNotice('')
  }

  function savePermissions() {
    setRoles((current) => current.map((item) => item.id === selectedId ? { ...item, permissions, modified: 'Just now · Demo admin' } : item))
    setDrafts((current) => {
      const remaining = { ...current }
      delete remaining[selectedId]
      return remaining
    })
    setNotice('Permissions saved for this preview.')
  }

  function addRole(event) {
    event.preventDefault()
    const form = event.currentTarget
    const name = form.elements.roleName.value.trim()
    if (!name || roles.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      form.elements.roleName.setCustomValidity('Enter a unique role name.')
      form.elements.roleName.reportValidity()
      return
    }
    const id = nextId.current++
    const fields = new FormData(form)
    const selected = fields.getAll('modules')
    const copy = fields.get('template') === 'Copy source role'
    const newRole = {
      id, name, description: form.elements.description.value.trim(), users: 0,
      custom: true, modified: 'Just now · Demo admin',
      permissions: Object.fromEntries(modules.map((module) => [module, selected.includes(module) ? (copy && role.permissions[module].length ? [...role.permissions[module]] : ['View']) : []])),
    }
    setRoles((current) => [...current, newRole])
    setQuery('')
    setExpanded(true)
    selectRole(id)
    dialog.current.close()
  }

  const editingRole = dialogTitle === 'Create role' || dialogTitle === 'Duplicate role'

  return (
    <main className="admin-layout">
      <AdminSidebar active="Roles & Permissions" onUnavailable={openDialog} />
      <div className="admin-content">
        <header className="admin-top">
          <label className="admin-search"><Icon name="search" /><input aria-label="Search roles" placeholder="Search roles…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="admin-top-actions"><small>● Demo workspace</small><AdminButton icon="bell" aria-label="Notifications" onClick={() => openDialog('Notifications')} /><span className="admin-language">EN</span></div>
        </header>
        <div className="admin-heading">
          <div><h1>Roles &amp; permissions</h1><p>Define controlled access patterns and approval authority across the platform.</p></div>
          <AdminButton primary icon="userAdd" onClick={() => openDialog('Create role')}>Create role</AdminButton>
        </div>

        <div className="admin-roles-grid">
          <section className="card admin-roles-panel" aria-labelledby="role-directory-title">
            <div className="admin-directory-heading">
              <div><h2 id="role-directory-title">Role directory</h2><p>{roles.length} roles · {roles.filter((item) => item.custom).length} custom</p></div>
              <AdminButton icon="search" aria-label="Search role directory" onClick={() => search.current.focus()} />
            </div>
            <label className="admin-search role-directory-search"><Icon name="search" /><input ref={search} aria-label="Find a role" placeholder="Find a role…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            <ul className="role-list">
              {displayed.map((item) => (
                <li key={item.id}>
                  <button type="button" aria-pressed={item.id === selectedId} onClick={() => selectRole(item.id)}>
                    <span>{item.name}</span><span className="admin-status" data-status={item.custom ? 'Active' : 'Invited'}>{item.users} users</span>
                    <small>{item.description || 'Custom role'}</small>
                  </button>
                </li>
              ))}
            </ul>
            {!displayed.length && <p>No roles match your search.</p>}
            {!query.trim() && roles.length > 6 && (
              <button type="button" className="text-button role-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                {expanded ? 'Show fewer roles' : `View ${roles.length - 6} more roles`}
              </button>
            )}
          </section>

          <div className="role-details">
            <section className="card admin-roles-panel" aria-labelledby="current-role-title">
              <div className="admin-directory-heading">
                <div><h2 id="current-role-title">{role.name}</h2><p>{role.description || 'Manage this role’s module permissions.'}</p></div>
                <div className="actions">
                  <AdminButton onClick={() => openDialog('Duplicate role')}>Duplicate role</AdminButton>
                  <AdminButton primary onClick={savePermissions} disabled={!drafts[selectedId]}>Save changes</AdminButton>
                </div>
              </div>
              <dl className="role-metadata">
                <div><dt>Type</dt><dd>{role.custom ? 'Custom role' : 'System role'}</dd></div>
                <div><dt>Assigned users</dt><dd>{role.users}</dd></div>
                <div><dt>Last modified</dt><dd>{role.modified}</dd></div>
                <div><dt>Status</dt><dd className="admin-status" data-status="Active">Active</dd></div>
              </dl>
              {notice && <p className="role-save-notice" role="status">{notice}</p>}
            </section>

            <section className="card admin-roles-panel" aria-labelledby="matrix-title">
              <div className="admin-directory-heading"><div><h2 id="matrix-title">Module permission matrix</h2><p>Effective capabilities for users assigned to {role.name}</p></div></div>
              <div className="admin-table role-matrix" tabIndex={0} role="region" aria-label="Module permission matrix">
                <table>
                  <thead><tr><th scope="col">Module</th>{actions.map((action) => <th scope="col" key={action}>{action}</th>)}</tr></thead>
                  <tbody>
                    {modules.map((module) => (
                      <tr key={module}>
                        <th scope="row">{module}</th>
                        {actions.map((action) => (
                          <td key={action}>
                            <input type="checkbox" aria-label={`${action}: ${module}`} checked={permissions[module].includes(action)} onChange={() => togglePermission(module, action)} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </div>

      <dialog ref={dialog} className={editingRole ? 'admin-action-dialog' : undefined} aria-labelledby="role-dialog-title" onClose={() => setDialogTitle('')}>
        {editingRole ? <RoleForm key={dialogTitle + role.id} title={dialogTitle} role={dialogTitle === 'Duplicate role' ? role : null} onSubmit={addRole} onClose={() => dialog.current.close()} /> : <>
          <h2 id="role-dialog-title">{dialogTitle}</h2>
          <p>{dialogTitle === 'Notifications' ? 'You have no demo notifications.' : 'This feature is pending integration.'}</p>
          <form method="dialog"><button className="button secondary">Close</button></form>
        </>}
      </dialog>
    </main>
  )
}
