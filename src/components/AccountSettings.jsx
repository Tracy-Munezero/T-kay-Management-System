import { titleCase } from '../utils/titleCase.js'
import { useEffect, useRef, useState } from 'react'
import { AdminButton } from './AdminShell.jsx'
import Icon from './Icon.jsx'

export default function AccountSettings({ identity, profile, onSave }) {
  const [tab, setTab] = useState('Profile')
  const [draft, setDraft] = useState(profile)
  const [message, setMessage] = useState('')
  const [photo, setPhoto] = useState('')
  const fileInput = useRef(null)

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo) }, [photo])

  function set(key, value) {
    setDraft((current) => ({ ...current, [key]: value }))
    setMessage('')
  }
  function text(label, key, props = {}) {
    return <label className="setting-field">{titleCase(label)}<input {...props} value={draft[key] ?? ''} onChange={(event) => set(key, event.target.value)} /></label>
  }
  function select(label, key, values) {
    return <label className="setting-field">{titleCase(label)}<select value={draft[key] ?? values[0]} onChange={(event) => set(key, event.target.value)}>{values.map((value) => <option key={value}>{value}</option>)}</select></label>
  }
  function locked(label, value) {
    return <label className="setting-field">{titleCase(label)}<span className="account-locked"><input value={value} readOnly /><Icon name="lock" /></span></label>
  }
  const notifications = (
    <section className="card account-settings-card">
      <h2>Preferences &amp; Notifications</h2>
      {[['assigned', 'Email me when a request is assigned'], ['reminders', 'Show in-app approval reminders'], ['digest', 'Send a daily activity digest']].map(([key, label]) => (
        <label className="account-preference" key={key}><input type="checkbox" checked={draft[key] ?? key !== 'digest'} onChange={(event) => set(key, event.target.checked)} />{label}</label>
      ))}
      <small>Security alerts are managed by the workspace. Delivery requires backend integration.</small>
    </section>
  )

  return (
    <form className="account-settings" onSubmit={(event) => { event.preventDefault(); onSave(draft); setMessage('Preferences saved for this preview.') }}>
      <p>Manage your personal details and preferences.</p>
      <nav className="account-tabs" aria-label="Account settings sections">
        {['Profile', 'Security', 'Notifications'].map((item) => <button type="button" className="user-name" key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}
      </nav>
      {tab === 'Profile' && (
        <div className="account-grid">
          <div>
            <section className="card account-settings-card">
              <h2>Personal Information</h2><p className="records-caption">Your work identity is used in records and approval history.</p>
              <div className="account-photo">
                <span className="user-avatar">{photo ? <img src={photo} alt="Profile preview" /> : (draft.firstName?.[0] ?? '') + (draft.lastName?.[0] ?? '')}</span>
                <span><strong>{draft.firstName} {draft.lastName}</strong><small>{identity.role} · {draft.office ?? 'Kigali head office'}</small></span>
                <input hidden type="file" accept="image/png,image/jpeg,image/webp" ref={fileInput} onChange={(event) => {
                  const file = event.target.files[0]
                  if (file && ['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { setPhoto(URL.createObjectURL(file)); setMessage('Photo preview updated for this visit.') }
                }} />
                <AdminButton onClick={() => fileInput.current.click()}>Change Photo</AdminButton>
              </div>
              <div className="user-field-pair">{text('First name', 'firstName', { required: true, autoComplete: 'given-name' })}{text('Last name', 'lastName', { required: true, autoComplete: 'family-name' })}</div>
              {locked('Work email', identity.email)}<small>Contact your administrator to update your work email.</small>
              <div className="user-field-pair">{text('Phone number', 'phone', { type: 'tel', autoComplete: 'tel' })}{select('Office location', 'office', ['Kigali head office', 'Huye Depot', 'Remote'])}</div>
            </section>
            <section className="card account-settings-card">
              <h2>Regional Settings</h2><p className="records-caption">Preferences for dates, amounts and time-based notifications.</p>
              <div className="user-field-pair">
                {select('Language', 'language', ['English', 'Kinyarwanda', 'French'])}
                {select('Time zone', 'timeZone', ['Africa/Kigali (CAT)', 'UTC'])}
                {select('Date format', 'dateFormat', ['DD MMM YYYY', 'YYYY-MM-DD', 'DD/MM/YYYY'])}
                {locked('Currency', 'RWF · Rwandan franc')}
              </div>
            </section>
          </div>
          <div>
            <section className="card account-settings-card">
              <h2>Workspace &amp; Assigned Role</h2><span className="admin-status" data-status="teal">Active staff account</span>
              {locked('Department', identity.department)}{locked('Assigned role', identity.role)}
              <small>Workspace: {identity.workspace}</small>
              <div className="admin-action-banner"><Icon name="shield" /><div><strong>Role is managed centrally</strong><p>Contact your administrator for an access review.</p></div></div>
            </section>
            {notifications}
          </div>
        </div>
      )}
      {tab === 'Security' && <section className="card account-settings-card"><h2>Account Security</h2><p>Use password recovery from the sign-in page to preview a password reset. Password and MFA changes require authentication integration.</p></section>}
      {tab === 'Notifications' && notifications}
      <div className="actions account-settings-actions">
        <span role="status">{message}</span>
        <AdminButton onClick={() => { setDraft(profile); setPhoto(''); setMessage('Unsaved changes discarded.') }}>Cancel</AdminButton>
        <button className="button primary" type="submit">Save Changes</button>
      </div>
    </form>
  )
}
