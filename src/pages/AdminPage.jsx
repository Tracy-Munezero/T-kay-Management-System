import AdminActionForm from '../components/AdminActionForm.jsx'
import { useEffect, useRef, useState } from 'react'
import { downloadCsv } from '../utils/downloadCsv.js'
import { AdminPasswordReset, AdminUserProfile, UserEditor } from '../components/AdminUserDetails.jsx'
import Icon from '../components/Icon.jsx'
import { AdminButton, AdminSidebar } from '../components/AdminShell.jsx'

const exampleUsers = [
  ['Aline Mukamana', 'Finance & Accounting', 'Finance Manager', 'Finance · Reports · Documents', 'Today · 10:42', 'Active'],
  ['Patrick Niyonzima', 'Procurement & Supply', 'Procurement Officer', 'Procurement · Inventory', 'Today · 10:18', 'Active'],
  ['Diane Uwase', 'Commercial Operations', 'Sales Supervisor', 'CRM · Sales · Reports', 'Today · 09:58', 'Active'],
  ['Jean Bosco Mugisha', 'Sales', 'Sales Representative', 'CRM · Sales', '29 Sep · 16:22', 'Suspended'],
  ['Claudine Uwera', 'Executive & Audit', 'Internal Auditor', 'Finance · Audit · Reports', '29 Sep · 14:05', 'Active'],
  ['Sarah Ineza', 'Procurement & Supply', 'Procurement Viewer', 'Procurement · Documents', '28 Sep · 11:47', 'Locked'],
  ['Emmanuel Habimana', 'Administration', 'AUCA Project Liaison', 'Documents · Workflows', '27 Sep · 15:31', 'Invited'],
].map(([name, department, role, modules, activity, status], index) => ({
  id: index, name, sampleName: name, email: name.toLowerCase().replaceAll(' ', '.') + '@example.com',
  department, role, modules, activity, status,
}))

const statuses = ['Active', 'Suspended', 'Locked', 'Invited', 'Pending']
const columns = [
  ['name', 'User'], ['department', 'Department'], ['role', 'Role'], ['modules', 'Module access'],
  ['activity', 'Last active'], ['status', 'Status'],
]
const metrics = [
  ['Total users', '248', '+12 this month', 'customers', 'Invited'],
  ['Active users', '219', '88.3% of all accounts', 'user', 'Active'],
  ['Suspended', '5', '2 require review', 'warning', 'Suspended'],
  ['Locked', '2', '1 unlocked today', 'lock', 'Locked'],
]
const pageSize = 7

export default function AdminPage() {
  const [users, setUsers] = useState(exampleUsers)
  const [profileId, setProfileId] = useState(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [hiddenColumns, setHiddenColumns] = useState([])
  const [page, setPage] = useState(1)
  const [dialogState, setDialogState] = useState(null)
  const nextId = useRef(exampleUsers.length)
  const dialog = useRef(null)
  const search = useRef(null)

  const profile = users.find((user) => user.id === profileId)
  useEffect(() => { document.title = (profile?.name ?? 'User management') + ' | T-Kay Investment Ltd' }, [profile?.name])

  useEffect(() => {
    if (dialogState && !dialog.current.open) dialog.current.showModal()
  }, [dialogState])

  const searchTerm = query.trim().toLowerCase()
  const filtered = users.filter((user) =>
    [user.name, user.email, user.role].some((value) => value.toLowerCase().includes(searchTerm)) &&
    (!department || user.department === department) && (!role || user.role === role) &&
    (!status || user.status === status),
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const visibleColumns = columns.filter(([key]) => !hiddenColumns.includes(key))
  const departments = [...new Set(users.map((user) => user.department))].sort()
  const roles = [...new Set(users.map((user) => user.role))].sort()

  function changeFilter(setter, value) {
    setter(value)
    setPage(1)
  }

  function openDialog(type) {
    setDialogState({ type })
  }

  function saveUser(fields) {
    if (profile) {
      setUsers((current) => current.map((user) => user.id === profile.id ? { ...user, ...fields } : user))
      return
    }
    const newUser = { ...fields, id: nextId.current++, activity: '—' }
    setUsers((current) => [newUser, ...current])
    setQuery('')
    setDepartment('')
    setRole('')
    setStatus('')
    setPage(1)
  }

  function changeAccountStatus(nextStatus, reason = '') {
    setUsers((current) => current.map((user) => user.id === profile.id ? { ...user, status: nextStatus, restrictionReason: reason } : user))
    dialog.current.close()
  }

  function exportUsers() {
    const fields = ['name', 'email', 'department', 'role', 'modules', 'activity', 'status']
    downloadCsv('t-kay-user-directory.csv', fields, filtered.map((user) => fields.map((field) => user[field])))
  }

  const dialogType = dialogState?.type
  const isAccountStatusDialog = dialogType === 'Suspend user' || dialogType === 'Reactivate user'

  return (
    <main className="admin-layout">
      <AdminSidebar active="Users" onUnavailable={openDialog} />

      <div className="admin-content">
        <header className="admin-top">
          <label className="admin-search">
            <Icon name="search" /><input aria-label="Search users or roles" placeholder="Search users or roles…" value={query} onChange={(event) => changeFilter(setQuery, event.target.value)} />
          </label>
          <div className="admin-top-actions"><small>● Demo workspace</small><AdminButton icon="bell" aria-label="Notifications" onClick={() => openDialog('Notifications')} /><span className="admin-language">EN</span></div>
        </header>

        {profile ? <AdminUserProfile user={profile} onBack={() => setProfileId(null)} onEdit={() => setEditorOpen(true)} onAction={openDialog} /> : <>
        <div className="admin-heading">
          <div><h1>User management</h1><p>Manage people, access assignments and account lifecycle across T-Kay and AUCA.</p></div>
          <div className="actions">
            <AdminButton icon="upload" onClick={() => openDialog('Bulk import')}>Bulk import</AdminButton>
            <AdminButton icon="download" onClick={exportUsers}>Export</AdminButton>
            <AdminButton icon="userAdd" primary onClick={() => setEditorOpen(true)}>Add user</AdminButton>
          </div>
        </div>

        <div className="admin-metrics" aria-label="Illustrative workspace totals">
          {metrics.map(([label, value, detail, icon, tone]) => (
            <div className="card admin-metric" key={label}>
              <div><span>{label}</span><span className="admin-metric-icon" data-status={tone}><Icon name={icon} /></span></div>
              <strong>{value}</strong><small>{detail}</small>
            </div>
          ))}
        </div>

        <section className="card admin-directory" aria-labelledby="directory-title">
          <div className="admin-directory-heading">
            <div><h2 id="directory-title">User directory</h2><p>{users.length} demo {users.length === 1 ? 'user' : 'users'}</p></div>
            <AdminButton icon="columns" onClick={() => openDialog('Columns')}>Columns</AdminButton>
          </div>
          <div className="admin-filters">
            <label className="admin-search">
              <Icon name="search" /><input ref={search} aria-label="Search name or email" placeholder="Search name or email…" value={query} onChange={(event) => changeFilter(setQuery, event.target.value)} />
            </label>
            {[
              ['All departments', department, setDepartment, departments],
              ['All roles', role, setRole, roles],
              ['All statuses', status, setStatus, statuses],
            ].map(([label, value, setter, options]) => (
              <select key={label} aria-label={label} value={value} onChange={(event) => changeFilter(setter, event.target.value)}>
                <option value="">{label}</option>
                {options.map((option) => <option key={option}>{option}</option>)}
              </select>
            ))}
            <AdminButton icon="filter" onClick={() => openDialog('Filters')}>Filters</AdminButton>
          </div>
          <div className="admin-table" tabIndex={0} role="region" aria-label="User directory results">
            <table>
              <thead><tr>{visibleColumns.map(([key, label]) => <th key={key} scope="col">{label}</th>)}<th scope="col" aria-label="Actions" /></tr></thead>
              <tbody>
                {filtered.slice(start, start + pageSize).map((user) => (
                  <tr key={user.id} className="user-directory-row" onClick={() => setProfileId(user.id)}>
                    {visibleColumns.map(([key]) => (
                      <td key={key}>{key === 'status' ? <span className="admin-status" data-status={user.status}>{user.status}</span> : key === 'name' ? <button type="button" className="user-name">{user.name}</button> : user[key]}</td>
                    ))}
                    <td><AdminButton icon="more" aria-label={`View details for ${user.name}`} /></td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan={visibleColumns.length + 1}>No users match your filters.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="admin-pagination">
            <small>{filtered.length ? `Showing ${start + 1}–${Math.min(start + pageSize, filtered.length)} of ${filtered.length} users` : 'Showing 0 users'}</small>
            <div className="actions">
              <AdminButton disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</AdminButton>
              <span className="admin-language">{currentPage}</span>
              <AdminButton disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next</AdminButton>
            </div>
          </div>
        </section>
        </>}
      </div>

      <dialog ref={dialog} className={dialogType === 'Reset password' ? 'user-reset-dialog' : isAccountStatusDialog ? 'admin-action-dialog compact' : undefined} aria-labelledby="admin-dialog-title" onClose={() => setDialogState(null)}>
        {dialogType === 'Reset password' && profile ? <AdminPasswordReset user={profile} onClose={() => dialog.current.close()} /> : dialogType === 'Suspend user' && profile ? (
          <AdminActionForm id="admin-dialog-title" title="Suspend user" description="Review the account and explain why access is being restricted."
            label="Suspend user" icon="lock" danger onClose={() => dialog.current.close()} onSubmit={(event) => {
              event.preventDefault()
              const input = event.currentTarget.elements.reason
              const reason = input.value.trim()
              if (!reason) {
                input.setCustomValidity('Enter a suspension reason.')
                input.reportValidity()
                return
              }
              changeAccountStatus('Suspended', reason)
            }}>
            <div className="admin-action-banner"><Icon name="user" /><div><strong>{profile.name}</strong><p>{profile.email}</p></div></div>
            <div className="user-security-event" data-status="Locked"><Icon name="warning" /><div><strong>Sign-in will be restricted</strong><p>In the live workspace, this user would lose sign-in access until an administrator reactivates the account.</p></div></div>
            <label className="setting-field">Reason for suspension *<textarea name="reason" rows={3} placeholder="Explain why this account is being suspended" onChange={(event) => event.currentTarget.setCustomValidity('')} required /></label>
          </AdminActionForm>
        ) : dialogType === 'Reactivate user' && profile ? (
          <AdminActionForm id="admin-dialog-title" title="Reactivate user" description="Confirm that this user should regain access."
            label="Reactivate user" icon="check" onClose={() => dialog.current.close()} onSubmit={(event) => {
              event.preventDefault()
              changeAccountStatus('Active')
            }}>
            <div className="admin-action-banner"><Icon name="user" /><div><strong>{profile.name}</strong><p>{profile.email}</p></div></div>
            {profile.restrictionReason && <div className="admin-action-fields"><h3>Suspension reason</h3><p>{profile.restrictionReason}</p></div>}
            <div className="user-security-event" data-status="Active"><Icon name="shield" /><div><strong>Restore sign-in access</strong><p>In the live workspace, the user can sign in again with their assigned role. Confirming here marks the demo account as Active.</p></div></div>
          </AdminActionForm>
        ) : <>
        <h2 id="admin-dialog-title">{dialogType}</h2>
        {dialogType === 'Columns' && (
          <div className="admin-dialog-form">
            {columns.filter(([key]) => key !== 'name').map(([key, label]) => (
              <label key={key}><input type="checkbox" checked={!hiddenColumns.includes(key)} onChange={() => setHiddenColumns((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key])} /> {label}</label>
            ))}
          </div>
        )}
        {dialogType === 'Filters' && <p>Use the department, role and status selectors to refine the directory. <button className="text-button" type="button" onClick={() => { setQuery(''); setDepartment(''); setRole(''); setStatus(''); setPage(1); dialog.current.close() }}>Clear filters</button></p>}
        {dialogType === 'Notifications' && <p>You have no demo notifications.</p>}
        {dialogType && !['Reset password', 'Suspend user', 'Reactivate user', 'Columns', 'Filters', 'Notifications'].includes(dialogType) && <p>This feature is pending integration.</p>}
        <form method="dialog"><button className="button secondary">Close</button></form>
        </>}
      </dialog>
      {editorOpen && <UserEditor user={profile} users={users} departments={departments} roles={roles} statuses={statuses} onSave={saveUser} onClose={() => setEditorOpen(false)} />}
    </main>
  )
}
