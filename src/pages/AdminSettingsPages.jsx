import { titleCase } from '../utils/titleCase.js'
import AdminActionForm from '../components/AdminActionForm.jsx'
import { useState } from 'react'
import { AdminButton } from '../components/AdminShell.jsx'
import { Metrics, Notice, RecordsPage, Search, Table } from './AdminRecordsPages.jsx'
import '../styles/admin-settings.css'

const security = [
  [
    ['Password policy', 'Requirements for password-based accounts', [
      [['Minimum length', '12 characters', '14 characters', '16 characters'], ['Password history', 'Last 8 passwords', 'Last 12 passwords', 'Last 24 passwords'], ['Expiry', '90 days', '180 days', 'No scheduled expiry']],
      ['Require uppercase, number and symbol', true, 'Applies at next password change'],
      ['Block compromised passwords', true, 'Checks against known compromised passwords'],
    ]],
    ['Multi-factor authentication', 'Verification for protected activity', [
      ['Require MFA for all administrators', true],
      ['Require MFA for finance approvals', true, 'Sample threshold: RWF 500,000'],
      [['Allowed methods', 'Authenticator app, passkey', 'Passkey only', 'Authenticator app only'], ['Grace period', '7 days', '14 days', 'None']],
    ]],
    ['Security notifications', 'Operational alerts for administrators', [
      ['Notify on high-risk sign-in', true],
      ['Notify on policy or role changes', true],
      ['Recipients', 'security@tkay.rw, audit@auca.ac.rw'],
    ]],
  ],
  [
    ['Sessions & login limits', 'Control inactivity and repeated failed attempts', [
      [['Idle timeout', '30 minutes', '15 minutes', '60 minutes'], ['Maximum session', '12 hours', '8 hours', '24 hours'], ['Failed attempts', '5 attempts', '3 attempts', '8 attempts']],
      ['End sessions after password reset', true],
      ['Block sign-in for 30 minutes', true, 'Applies after the failed attempt limit'],
    ]],
    ['Trusted domains & IP restrictions', 'Limit identity creation and privileged access', [
      ['Trusted email domains', 'tkay.rw, auca.ac.rw'],
      ['Administrator IP allowlist', '192.0.2.0/24, 198.51.100.0/24'],
      ['Allow emergency access outside trusted IPs', true, 'Requires a passkey and a security notification'],
    ]],
    ['Recent policy changes', 'Sample changes from the past 30 days', [], 'history'],
  ],
]

const configuration = [
  [
    ['Organization profile', 'Legal identity and partnership details', [
      [['Organization name', 'T-Kay Investment Ltd'], ['Registration number', '118632109']],
      ['Partnership display name', 'T-Kay Investment Ltd in collaboration with AUCA'],
      [['Country', 'Rwanda'], ['Timezone', 'Africa/Kigali (CAT)', 'UTC'], ['Language', 'English (Rwanda)', 'Kinyarwanda', 'French']],
    ]],
    ['Tax & invoice settings', 'Sample billing defaults', [
      [['Base currency', 'RWF · Rwandan Franc', 'USD · US Dollar'], ['Default VAT rate', '18%']],
      [['Invoice prefix', 'TK-INV'], ['Next invoice number', '2026-0842'], ['Fiscal year starts', '01 January']],
      ['Require electronic billing reference', true, 'Store the EBM receipt number on finalized invoices'],
    ]],
    ['Document numbering', 'Automatic sequences for controlled records', [], 'numbering'],
  ],
  [
    ['Email notifications', 'Transactional delivery and message defaults', [
      ['Send workflow notifications', true], ['Send daily administrator digest', true],
      [['Sender name', 'T-Kay Business Platform'], ['Reply-to address', 'platform@tkay.rw']],
    ]],
    ['Backups & retention', 'Backup schedule and storage settings', [
      [['Backup schedule', 'Daily · 02:00 CAT', 'Daily · 04:00 CAT', 'Weekly · 02:00 CAT'], ['Retention', '90 days', '30 days', '180 days']],
      ['Encrypt backup archives', true], ['Keep monthly archive for 7 years', true],
    ], 'backup'],
    ['Integrations', 'Sample service connections', [], 'integrations'],
    ['Maintenance mode', 'Temporarily restrict non-administrator access', [
      ['Enable maintenance mode', false],
    ], 'maintenance'],
  ],
]

const history = [
  ['MFA grace period changed from 14 to 7 days', '30 Sep · Eric N.'],
  ['Password minimum raised from 10 to 12', '22 Sep · Eric N.'],
  ['Added AUCA audit recipients', '18 Sep · Claudine U.'],
]
export const services = ['Rwanda Revenue Authority EBM', 'Microsoft 365', 'AUCA Identity Directory', 'SMS gateway', 'Bank payment service', 'Document signing', 'Email delivery']

function fieldsFor(group) {
  return Array.isArray(group[0]) ? group : [group]
}

function defaultsFor(columns) {
  return Object.fromEntries(columns.flatMap((column) => column.flatMap(([, , groups]) =>
    groups.flatMap((group) => fieldsFor(group).map(([label, initial]) => [label, initial])),
  )))
}

function SettingField({ field, value, update }) {
  const [label, initial, ...options] = field
  if (typeof initial === 'boolean') {
    return (
      <label className="setting-switch-row">
        <span><strong>{label}</strong>{options[0] && <small id={label.replaceAll(' ', '-')}>{options[0]}</small>}</span>
        <input type="checkbox" role="switch" checked={value} aria-label={label} aria-describedby={options[0] ? label.replaceAll(' ', '-') : undefined} onChange={(event) => update(label, event.target.checked)} />
      </label>
    )
  }
  return (
    <label className="setting-field"><span>{label}</span>
      {options.length ? (
        <select value={value} onChange={(event) => update(label, event.target.value)}>
          {[initial, ...options].map((option) => <option key={option}>{option}</option>)}
        </select>
      ) : <input value={value} onChange={(event) => update(label, event.target.value)} />}
    </label>
  )
}

function SettingsSummary({ type, changes }) {
  if (type === 'history') {
    return <dl className="settings-summary">{changes.map(([label, date], index) => <div key={index}><dt>{label}</dt><dd>{date}</dd></div>)}</dl>
  }
  if (type === 'integrations') {
    return <dl className="settings-summary">{services.map((name) => <div key={name}><dt>{name}</dt><dd className="admin-status" data-status={name === 'SMS gateway' ? 'Locked' : 'Active'}>{name === 'SMS gateway' ? 'Degraded' : 'Connected'}</dd></div>)}</dl>
  }
  if (type === 'backup') {
    return <dl className="settings-summary"><div><dt>Last successful sample backup</dt><dd className="admin-status" data-status="Active">30 Sep 2026 · 02:00</dd></div></dl>
  }
  if (type === 'maintenance') {
    return <Notice title="Maintenance Preview" danger>In a live workspace, maintenance mode restricts access for non-administrators.</Notice>
  }
  if (type === 'numbering') {
    return <Table label="Document numbering" headers={['Document', 'Pattern', 'Next']} rows={[
      ['PO', ['Purchase order', 'TK-PO-{YYYY}-{####}', '0418']],
      ['PV', ['Payment voucher', 'TK-PV-{YYYY}-{####}', '0289']],
      ['CTR', ['Contract', 'TK-CTR-{YYYY}-{###}', '074']],
    ]} />
  }
}

function SettingsPage({ isSecurity }) {
  const columns = isSecurity ? security : configuration
  const [saved, setSaved] = useState(() => defaultsFor(columns))
  const [draft, setDraft] = useState(saved)
  const [changes, setChanges] = useState(history)
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const pending = Object.keys(draft).filter((key) => draft[key] !== saved[key])
  const visible = columns.map((column) => column.filter(([title, subtitle, groups]) =>
    [title, subtitle, ...groups.flatMap((group) => fieldsFor(group).map(([label]) => label))].join(' ').toLowerCase().includes(query.trim().toLowerCase())))
  const domains = saved['Trusted email domains']?.split(',').map((domain) => domain.trim()).filter(Boolean) ?? []

  function update(label, value) {
    setDraft((current) => ({ ...current, [label]: value }))
    setNotice('')
  }

  function save() {
    setSaved(draft)
    if (isSecurity) setChanges((current) => [[pending.join(', '), 'Just now · Demo admin'], ...current])
    setNotice('Changes saved for this preview.')
  }

  function reviewSecurityPolicy() {
    const display = (value) => typeof value === 'boolean' ? (value ? 'Enabled' : 'Disabled') : value || 'Empty'
    setModal({ form: (close) => (
      <AdminActionForm id="records-dialog-title" title="Confirm Security Policy Changes"
        description="Review the impact before applying these changes." label="Confirm & Apply" icon="shield"
        onClose={close} onSubmit={(event) => { event.preventDefault(); save(); close() }}>
        <Notice title="These Changes Can Affect Workspace Users">Some users may need to update their password or enroll another authentication method.</Notice>
        <div className="admin-action-fields">
          <h3>Changed Policies</h3>
          <dl className="admin-policy-diff">{pending.map((key) => <div key={key}><dt>{key}</dt><dd>{display(saved[key])} → {display(draft[key])}</dd></div>)}</dl>
        </div>
        <div className="admin-action-banner"><div><strong>Expected impact</strong><p>Changes to passwords, MFA or session limits can affect how users sign in. This preview applies your choices locally.</p></div></div>
        <label className="setting-field">Administrator Password (Preview)<input type="password" autoComplete="off" placeholder="Demo value only" /></label>
        <small>Live re-authentication requires the authentication service. Use a demo value here.</small>
      </AdminActionForm>
    ) })
  }

  const summary = isSecurity ? [
    ['Security posture', '92 / 100', 'Sample score · +4 this quarter', 'shield', 'Active'],
    ['MFA coverage', '94.8%', '235 of 248 users', 'lock', 'teal'],
    ['Policy exceptions', '3', 'All expire within 14 days', 'warning', 'Locked'],
    ['Trusted domains', new Set(domains).size, domains.join(' · ') || 'No trusted domains', 'grid', 'Invited'],
  ] : [
    ['Environment', 'Demo', 'System configuration preview', 'settings', 'Active'],
    ['Last backup', '02:00 CAT', '30 Sep 2026 · Sample backup', 'logs', 'teal'],
    ['Integrations', '6 / 7', 'One sample service degraded', 'activity', 'Locked'],
    ['Pending changes', pending.length, pending.length ? 'Not yet saved' : 'All changes saved', 'reporting', 'Invited'],
  ]

  return (
    <RecordsPage title={isSecurity ? 'Security Settings' : 'System Configuration'}
      active={isSecurity ? 'Security Settings' : 'System Configuration'}
      description={isSecurity ? 'Manage account, session and trusted network policies.' : 'Manage organization, financial, communication and platform settings.'}
      modal={modal} setModal={setModal}
      actions={<><AdminButton disabled={!pending.length} onClick={() => { setDraft(saved); setNotice('Changes discarded.') }}>Discard Changes</AdminButton>
        <AdminButton primary icon={isSecurity ? 'shield' : 'settings'} disabled={!pending.length} onClick={isSecurity ? reviewSecurityPolicy : save}>{isSecurity ? 'Save Security Policy' : 'Save Configuration'}</AdminButton></>}>
      {notice && <p role="status" className="settings-notice">{notice}</p>}
      <Metrics items={summary} />
      <div className="admin-filters"><Search label="Search settings" value={query} onChange={setQuery} /></div>
      {!visible.some((column) => column.length) && <p className="settings-notice">No settings match your search.</p>}
      <div className="settings-columns">
        {visible.map((column, index) => (
          <div className="settings-column" key={index}>
            {column.map(([title, subtitle, groups, summaryType]) => (
              <section className="card settings-panel" key={title} aria-label={title}>
                <h2>{titleCase(title)}</h2><p className="records-caption">{subtitle}</p>
                {summaryType === 'maintenance' && <SettingsSummary type={summaryType} />}
                {groups.map((group) => {
                  const fields = fieldsFor(group)
                  return <div className="settings-fields" key={fields[0][0]}>{fields.map((field) => <SettingField key={field[0]} field={field} value={draft[field[0]]} update={update} />)}</div>
                })}
                {summaryType && summaryType !== 'maintenance' && <SettingsSummary type={summaryType} changes={changes} />}
              </section>
            ))}
          </div>
        ))}
      </div>
    </RecordsPage>
  )
}

export function SecuritySettingsPage() { return <SettingsPage key="security" isSecurity /> }
export function SystemConfigurationPage() { return <SettingsPage key="configuration" /> }
