import { titleCase } from '../utils/titleCase.js'
import { useEffect, useRef, useState } from 'react'
import { AdminButton } from './AdminShell.jsx'
import Icon from './Icon.jsx'
import { EventDetails, Table } from '../pages/AdminRecordsPages.jsx'
import { loginEvents } from '../pages/adminRecords.js'
import '../styles/admin-users.css'

const modules = ['CRM', 'Sales', 'Procurement', 'Inventory', 'Finance', 'Documents', 'Workflows', 'Reports']

function assignedModules(user) {
  if (user.moduleList) return user.moduleList
  if (user.id === 0) return modules
  return user.modules.split(' · ').filter((name) => name !== '—')
}

export function UserEditor({ user, users, departments, roles, statuses, onSave, onClose }) {
  const dialog = useRef(null)
  const editing = Boolean(user)
  const [selected, setSelected] = useState(editing ? assignedModules(user) : ['CRM', 'Sales', 'Documents'])
  const [error, setError] = useState('')
  const [accountStatus, setAccountStatus] = useState(user?.status)
  const restricted = accountStatus === 'Suspended' || accountStatus === 'Locked'

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = fields.get('name').trim()
    const email = fields.get('email').trim()
    if (!name || users.some((entry) => entry.id !== user?.id && entry.email.toLowerCase() === email.toLowerCase())) {
      setError(!name ? 'Enter a full name.' : 'This work email is already in the directory.')
      return
    }
    const reason = fields.get('reason')?.trim() ?? ''
    if (editing && restricted && !reason) {
      setError('Enter a reason for restricting this account.')
      event.currentTarget.elements.reason.focus()
      return
    }
    onSave({
      ...(editing ? { restrictionReason: restricted ? reason : '' } : {}),
      name, email, department: fields.get('department'), role: fields.get('role'),
      modules: selected.join(' · ') || '—', moduleList: selected,
      invitation: editing ? user.invitation : fields.has('invitation'), requireMfa: fields.has('requireMfa'),
      status: editing ? fields.get('status') : fields.has('invitation') ? 'Invited' : 'Pending',
    })
    dialog.current.close()
  }

  return (
    <dialog className="user-editor" ref={dialog} aria-labelledby="user-editor-title" onClose={onClose}>
      <form onSubmit={submit}>
        <header className="user-editor-header">
          <div><h2 id="user-editor-title">{editing ? 'Edit User' : 'Add User'}</h2><p>{editing ? 'Update account details and initial access.' : 'Create an account and choose its onboarding options.'}</p></div>
          <AdminButton aria-label="Close user editor" onClick={() => dialog.current.close()}>✕</AdminButton>
        </header>
        <div className="user-editor-body">
          <fieldset><legend>Personal Details</legend>
            <div className="user-field-pair">
              <label className="setting-field">Full Name *<input name="name" autoComplete="name" placeholder="e.g. Sandrine Uwamahoro" defaultValue={user?.name} onChange={() => setError('')} required /></label>
              <label className="setting-field">Work Email *<input name="email" type="email" autoComplete="email" placeholder="name@tkay.rw" defaultValue={user?.email} onChange={() => setError('')} required /></label>
            </div>
            <label className="setting-field">Department *
              <select name="department" defaultValue={user?.department ?? ''} required><option value="" disabled>Select Department</option>{departments.map((name) => <option key={name}>{name}</option>)}</select>
            </label>
            <small>Determines reporting and data scope defaults.</small>
          </fieldset>
          <fieldset><legend>Role &amp; Initial Access</legend>
            <label className="setting-field">Assigned Role *
              <select name="role" defaultValue={user?.role ?? ''} required><option value="" disabled>Select a Role</option>{roles.map((name) => <option key={name}>{name}</option>)}</select>
            </label>
            {editing && (
              <>
                <label className="setting-field">Account Status<select name="status" value={accountStatus} onChange={(event) => { setAccountStatus(event.target.value); setError('') }}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
                <label className="setting-field">Reason When Restricted{restricted ? ' *' : ''}
                  <textarea name="reason" rows={3} placeholder="Required when selecting Suspended or Locked" defaultValue={user.restrictionReason} onChange={() => setError('')} required={restricted} />
                </label>
              </>
            )}
            <div className="user-module-picker" role="group" aria-label="Initial module access">
              <strong>Initial module access</strong>
              <div className="actions">{modules.map((name) => (
                <button type="button" key={name} className="admin-status" aria-pressed={selected.includes(name)} onClick={() => setSelected((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])}>{name}</button>
              ))}</div>
              <small>Blue modules are selected. The assigned role determines effective permissions.</small>
            </div>
          </fieldset>
          <div className="user-onboarding">
            {!editing && <label className="setting-switch-row"><span><strong>Send invitation email</strong><small>Activation links are intended to be valid for 72 hours.</small></span><input type="checkbox" name="invitation" role="switch" aria-label="Send invitation email" defaultChecked /></label>}
            <label className="setting-switch-row"><span><strong>Require MFA during first sign-in</strong><small>Recommended for managers and privileged roles.</small></span><input type="checkbox" name="requireMfa" role="switch" aria-label="Require MFA during first sign-in" defaultChecked={user?.requireMfa ?? true} /></label>
          </div>
          {error && <p role="alert" className="user-form-error">{error}</p>}
        </div>
        <footer className="user-editor-footer">
          <small>Demo workspace · Invitation emails require backend integration.</small>
          <div className="actions"><AdminButton onClick={() => dialog.current.close()}>Cancel</AdminButton><button className="button primary" type="submit"><Icon name="userAdd" />{editing ? 'Save Changes' : 'Create User'}</button></div>
        </footer>
      </form>
    </dialog>
  )
}

export function AdminPasswordReset({ user, onClose }) {
  const [submitted, setSubmitted] = useState(false)
  const initials = user.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()

  return (
    <form className="user-reset-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }}>
      <header className="user-editor-header">
        <div><h2 id="admin-dialog-title">Reset Password</h2><p>Review reset options for the selected user.</p></div>
        <AdminButton aria-label="Close password reset" onClick={onClose}>✕</AdminButton>
      </header>
      <div className="user-editor-body">
        <div className="user-identity user-reset-identity">
          <span className="user-avatar" aria-hidden="true">{initials}</span>
          <div><strong>{user.name}</strong><p>{user.email}</p></div>
        </div>
        <div className="user-security-event" data-status="Locked">
          <Icon name="shield" /><div><strong>Secure reset process</strong><p>The intended flow uses a single-use reset link that expires after 60 minutes and prompts an administrator to review active sessions.</p></div>
        </div>
        <div className="user-onboarding">
          <label className="setting-switch-row"><span><strong>Force password change at next sign-in</strong><small>Recommended for administrator-initiated resets.</small></span><input type="checkbox" role="switch" defaultChecked /></label>
          <label className="setting-switch-row"><span><strong>Send reset email</strong><small>Send the reset link to the work email above.</small></span><input type="checkbox" role="switch" defaultChecked /></label>
        </div>
        {submitted && <p role="status">Reset preview complete. Password changes and email delivery require backend integration.</p>}
      </div>
      <footer className="user-editor-footer"><div className="actions">
        <AdminButton onClick={onClose}>{submitted ? 'Close' : 'Cancel'}</AdminButton>
        {!submitted && <button type="submit" className="button user-danger"><Icon name="key" />Reset Password</button>}
      </div></footer>
    </form>
  )
}

function Panel({ title, caption, children }) {
  return <section className="card user-panel" aria-label={title}><h2>{titleCase(title)}</h2>{caption && <p className="records-caption">{caption}</p>}{children}</section>
}

export function AdminUserProfile({ user, onBack, onEdit, onAction }) {
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus() }, [user.id])
  const isAline = user.id === 0
  const initials = user.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()
  const sessions = loginEvents.filter((event) => event[1] === user.sampleName)
  if (isAline) {
    sessions.push(
      ['29 Sep · 16:03', '', '', 'Kigali, RW', 'Safari · iPhone 15', 'Successful'],
      ['27 Sep · 08:41', '', '', 'Musanze, RW', 'Chrome · Windows 11', 'Successful'],
    )
  }
  const profileModules = assignedModules(user)
  const activity = isAline ? [['Approved invoice INV-2026-0841', '10:37'], ['Exported finance report', '09:16'], ['Updated supplier TK-S0042', '29 Sep'], ['Viewed procurement request', '29 Sep']] : []
  return (
    <>
      <div className="admin-heading">
        <div><button className="text-button user-back" type="button" onClick={onBack}><Icon name="back" /> Back to Users</button><h1 ref={heading} tabIndex={-1}>{user.name}</h1><p>{user.role} · {user.email} · User ID TK-{String(user.id + 48).padStart(4, '0')}</p></div>
        <div className="actions">
          <AdminButton icon="key" onClick={() => onAction('Reset password')}>Reset Password</AdminButton>
          <button className={`button ${user.status === 'Suspended' ? 'secondary' : 'user-danger'}`} type="button" onClick={() => onAction(user.status === 'Suspended' ? 'Reactivate user' : 'Suspend user')}><Icon name="user" />{user.status === 'Suspended' ? 'Reactivate' : 'Suspend'}</button>
          <AdminButton primary onClick={onEdit}>Edit User</AdminButton>
        </div>
      </div>
      <div className="user-profile-top">
        <section className="card user-panel" aria-label="Personal details">
          <div className="user-identity"><span className="user-avatar" aria-hidden="true">{initials}</span><div><h2>{user.name}</h2><p>{user.email}</p><span className="admin-status" data-status={user.status}>{user.status} account</span></div></div>
          <EventDetails labels={['Department', 'Assigned role', 'Manager']} values={[user.department, user.role, isAline ? 'Beata Uwamariya' : '—']} />
        </section>
        <Panel title="Account & Authentication" caption="Identity status and sign-in protection">
          <div className="user-auth-grid">
            <EventDetails labels={['Account created', 'Last password change', 'Last successful login']} values={[isAline ? '14 Mar 2025' : '—', isAline ? '08 Aug 2026' : '—', sessions.find((event) => event[5] === 'Successful')?.[0] ?? '—']} />
            <EventDetails labels={['Password', 'Authenticator app', 'Recovery codes']} values={[isAline ? 'Current' : '—', isAline ? 'Enrolled' : user.requireMfa ? 'Required at first sign-in' : '—', isAline ? '8 remaining' : '—']} />
          </div>
          {isAline && <div className="user-security-event" data-status="Active"><Icon name="shield" /><div><strong>Strong authentication</strong><p>MFA is required for Finance approvals and remote sign-ins in this sample profile.</p></div></div>}
        </Panel>
      </div>
      <div className="user-profile-bottom">
        <Panel title="Module Access" caption="Sample role access and initial assignments">
          {profileModules.length ? <ul className="user-access-list">{profileModules.map((name, index) => {
            const level = isAline && !user.moduleList ? index < 5 ? 'Full access' : index < 7 ? 'Create & edit' : 'View only' : 'Assigned'
            return <li key={name}><span><Icon name="grid" />{name === 'Reports' ? 'Reports & Analytics' : name}</span><span className="admin-status" data-status={level === 'Full access' ? 'teal' : level === 'View only' ? 'purple' : 'Invited'}>{level}</span></li>
          })}</ul> : <p className="records-caption">No modules assigned.</p>}
        </Panel>
        <div className="user-profile-stack">
          <Panel title="Recent Sessions" caption="Sample sign-in activity">
            <Table label="Recent sessions" headers={['Time', 'Location', 'Device', 'Result']} rows={sessions.map((event) => [event[0], [event[0], event[3], event[4], <span className="admin-status" data-status={event[5] === 'Successful' ? 'Active' : event[5] === 'MFA challenge' ? 'Locked' : 'Suspended'}>{event[5]}</span>]])} />
          </Panel>
          <div className="user-profile-lower">
            <Panel title="Recent Activity">{activity.length ? <EventDetails labels={activity.map(([label]) => label)} values={activity.map(([, value]) => value)} /> : <p className="records-caption">No sample activity for this user.</p>}</Panel>
            <Panel title="Security Events">{isAline ? (
              <div className="user-security-list">
                <div className="user-security-event" data-status="Invited"><Icon name="activity" /><div><strong>New device verified</strong><p>Chrome on Windows · 27 Sep</p></div></div>
                <div className="user-security-event" data-status="Active"><Icon name="shield" /><div><strong>MFA challenge passed</strong><p>Kigali · 30 Sep, 10:42 CAT</p></div></div>
                <EventDetails labels={['Risk score']} values={['Low']} />
              </div>
            ) : <p className="records-caption">No sample security events for this user.</p>}</Panel>
          </div>
        </div>
      </div>
    </>
  )
}
