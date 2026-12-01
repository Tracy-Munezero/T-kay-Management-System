import { useEffect, useRef, useState } from 'react'
import { downloadCsv } from '../utils/downloadCsv.js'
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
  id: index, name, email: name.toLowerCase().replaceAll(' ', '.') + '@example.com',
  department, role, modules, activity, status,
}))

const statuses = ['Active', 'Suspended', 'Locked', 'Invited']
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

  useEffect(() => { document.title = 'User management | T-Kay Investment Ltd' }, [])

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

  function openDialog(type, user) {
    setDialogState({ type, user })
    dialog.current.showModal()
  }

  function addUser(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const user = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]))
    const newUser = { ...user, id: nextId.current++, modules: '—', activity: '—', status: 'Invited' }
    setUsers((current) => [newUser, ...current])
    setQuery('')
    setDepartment('')
    setRole('')
    setStatus('')
    setPage(1)
    dialog.current.close()
  }

  function updateStatus(event) {
    event.preventDefault()
    const nextStatus = new FormData(event.currentTarget).get('status')
    setUsers((current) => current.map((user) => user.id === dialogState.user.id ? { ...user, status: nextStatus } : user))
    dialog.current.close()
  }

  function exportUsers() {
    const fields = ['name', 'email', 'department', 'role', 'modules', 'activity', 'status']
    downloadCsv('t-kay-user-directory.csv', fields, filtered.map((user) => fields.map((field) => user[field])))
  }

  const dialogType = dialogState?.type
  const dialogTitle = dialogType === 'user' ? dialogState.user.name : dialogType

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

        <div className="admin-heading">
          <div><h1>User management</h1><p>Manage people, access assignments and account lifecycle across T-Kay and AUCA.</p></div>
          <div className="actions">
            <AdminButton icon="upload" onClick={() => openDialog('Bulk import')}>Bulk import</AdminButton>
            <AdminButton icon="download" onClick={exportUsers}>Export</AdminButton>
            <AdminButton icon="userAdd" primary onClick={() => openDialog('Add user')}>Add user</AdminButton>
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
                  <tr key={user.id}>
                    {visibleColumns.map(([key]) => (
                      <td key={key}>{key === 'status' ? <span className="admin-status" data-status={user.status}>{user.status}</span> : user[key]}</td>
                    ))}
                    <td><AdminButton icon="more" aria-label={`Manage ${user.name}`} onClick={() => openDialog('user', user)} /></td>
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
      </div>

      <dialog ref={dialog} aria-labelledby="admin-dialog-title" onClose={() => setDialogState(null)}>
        <h2 id="admin-dialog-title">{dialogTitle}</h2>
        {dialogType === 'Add user' && (
          <form className="admin-dialog-form" onSubmit={addUser}>
            {[['name', 'Full name'], ['email', 'Work email'], ['department', 'Department'], ['role', 'Role']].map(([key, label]) => (
              <label key={key}>{label}<input name={key} type={key === 'email' ? 'email' : 'text'} required /></label>
            ))}
            <button className="button primary" type="submit">Add demo user</button>
          </form>
        )}
        {dialogType === 'user' && (
          <form className="admin-dialog-form" onSubmit={updateStatus}>
            <p>{dialogState.user.email}</p>
            <label>Account status<select name="status" defaultValue={dialogState.user.status}>{statuses.map((value) => <option key={value}>{value}</option>)}</select></label>
            <button className="button primary" type="submit">Save status</button>
          </form>
        )}
        {dialogType === 'Columns' && (
          <div className="admin-dialog-form">
            {columns.filter(([key]) => key !== 'name').map(([key, label]) => (
              <label key={key}><input type="checkbox" checked={!hiddenColumns.includes(key)} onChange={() => setHiddenColumns((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key])} /> {label}</label>
            ))}
          </div>
        )}
        {dialogType === 'Filters' && <p>Use the department, role and status selectors to refine the directory. <button className="text-button" type="button" onClick={() => { setQuery(''); setDepartment(''); setRole(''); setStatus(''); setPage(1); dialog.current.close() }}>Clear filters</button></p>}
        {dialogType === 'Notifications' && <p>You have no demo notifications.</p>}
        {dialogType && !['Add user', 'user', 'Columns', 'Filters', 'Notifications'].includes(dialogType) && <p>This feature is pending integration.</p>}
        <form method="dialog"><button className="button secondary">Close</button></form>
      </dialog>
    </main>
  )
}
