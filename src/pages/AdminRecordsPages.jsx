import { titleCase } from '../utils/titleCase.js'
import { useEffect, useRef, useState } from 'react'
import { AdminButton, AdminSidebar, AdminTop } from '../components/AdminShell.jsx'
import Icon from '../components/Icon.jsx'
import { downloadCsv } from '../utils/downloadCsv.js'
import { accessRequests, auditEvents, loginEvents, moduleAccess, moduleNames } from './adminRecords.js'
import '../styles/admin-records.css'

const tones = {
  View: 'Invited', Edit: 'purple', Full: 'teal', Approve: 'Locked', Restricted: 'Suspended',
  Successful: 'Active', Low: 'Active', Failed: 'Suspended', High: 'Suspended',
  Blocked: 'Suspended', Critical: 'Suspended', 'MFA challenge': 'Locked',
  Medium: 'purple', Warning: 'Locked', Info: 'Invited',
}

export function Badge({ value }) {
  return value ? <span className="admin-status" data-status={tones[value]}>{value}</span> : <span aria-label="No access">—</span>
}

export function Search({ label, value, onChange }) {
  return <label className="admin-search"><Icon name="search" /><input type="search" aria-label={label} placeholder={label + '…'} value={value} onChange={(event) => onChange(event.target.value)} /></label>
}

export function Select({ label, empty, values, value, onChange, visible = false, formatOption = (value) => value }) {
  return (
    <label className="records-select">
      {visible && <span>{titleCase(label)}</span>}
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{titleCase(empty)}</option>
        {values.map((item) => <option key={item} value={item}>{titleCase(formatOption(item))}</option>)}
      </select>
    </label>
  )
}

export function Metrics({ items }) {
  return (
    <div className="admin-metrics" aria-label="Illustrative summary">
      {items.map(([title, value, detail, icon, tone]) => (
        <div className="card admin-metric" key={title}>
          <div><span>{titleCase(title)}</span><span className="admin-metric-icon" data-status={tone}><Icon name={icon} /></span></div>
          <strong>{value}</strong><small>{detail}</small>
        </div>
      ))}
    </div>
  )
}

function openRowDetails(event) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (event.target.closest('a, button, input, select, textarea, label, summary, [contenteditable], [role="button"], [role="link"], [popover]')) return
  if (window.getSelection()?.type === 'Range') return
  event.currentTarget.querySelector('[data-row-details]')?.click()
}

export function Table({ label, headers, rows }) {
  return (
    <div className="admin-table records-table" tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead><tr>{headers.map((name) => <th key={name || 'actions'} scope="col" aria-label={name || 'Actions'}>{titleCase(name)}</th>)}</tr></thead>
        <tbody>{rows.length ? rows.map(([id, cells, selected]) => (
          <tr key={id} onClick={openRowDetails} data-selected={selected || undefined}>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>
        )) : <tr><td colSpan={headers.length}>No records match these filters.</td></tr>}</tbody>
      </table>
    </div>
  )
}

export function Notice({ title, children, danger = false }) {
  return (
    <div className={`records-notice${danger ? ' records-danger' : ''}`}>
      <Icon name="warning" /><div><strong>{title}</strong>{children && <p>{children}</p>}</div>
    </div>
  )
}

export function RecordsPage({ title, active, description, query, setQuery, searchLabel, actions, children, modal, setModal, modalData }) {
  const dialog = useRef(null)

  useEffect(() => { document.title = titleCase(title) + ' | T-Kay Investment Ltd' }, [title])
  useEffect(() => {
    if (modal && !dialog.current.open) dialog.current.showModal()
  }, [modal])

  function open(title) {
    setModal({ title, body: <p>{title === 'Notifications' ? 'You have no demo notifications.' : 'This feature is pending integration.'}</p> })
  }

  return (
    <main className="admin-layout">
      <AdminSidebar active={active} onUnavailable={open} />
      <div className="admin-content">
        <AdminTop onNotifications={() => open('Notifications')}>
          {searchLabel ? <Search label={searchLabel} value={query} onChange={setQuery} /> : null}
        </AdminTop>
        <div className="admin-heading"><div><h1>{titleCase(title)}</h1><p>{description}</p></div><div className="actions">{actions}</div></div>
        {children}
      </div>
      <dialog ref={dialog} className={modal?.form ? 'admin-action-dialog' : undefined} aria-labelledby="records-dialog-title" onClose={() => setModal(null)}>
        {modal?.form ? modal.form(() => dialog.current.close(), modalData) : <>
          <h2 id="records-dialog-title">{titleCase(modal?.title)}</h2>
          {typeof modal?.body === 'function' ? modal.body(modalData) : modal?.body}
          <form method="dialog"><button className="button secondary">Close</button></form>
        </>}
      </dialog>
    </main>
  )
}

const options = (rows, index) => [...new Set(rows.map((row) => row[index]))].sort()
const includes = (values, query) => values.join(' ').toLowerCase().includes(query.trim().toLowerCase())

function AccessRequestReview({ requests, assignments, lastChange, onDecide, onClose }) {
  const [selectedId, setSelectedId] = useState(null)
  const request = requests.find(({ id }) => id === selectedId) ?? requests[0]
  const assignment = request && assignments.find(([name]) => name === request.name)
  const current = assignment?.[3][moduleNames.indexOf(request.module)]
  const keepsFullAccess = current === 'Full' && request.level !== 'Full'

  return (
    <form className="admin-action-form" onSubmit={(event) => {
      event.preventDefault()
      const decision = event.nativeEvent.submitter?.value
      if (request && (decision === 'approve' || decision === 'decline')) onDecide(request, decision === 'approve')
    }}>
      <header className="user-editor-header">
        <div><h2 id="records-dialog-title">Review Access Requests</h2><p>Review proposed changes before applying them to the access matrix.</p></div>
        <AdminButton aria-label="Close access request review" onClick={onClose}>✕</AdminButton>
      </header>
      <div className="user-editor-body">
        {request ? (
          <>
            <div className="admin-action-banner"><Icon name="shield" /><div><strong>{requests.length} awaiting review</strong><p>Approving updates the demo matrix. Declining keeps the current access.</p></div></div>
            <div className="admin-action-fields">
              <h3>Pending Requests</h3>
              <ul className="records-request-list">
                {requests.map((item) => (
                  <li key={item.id}>
                    <button type="button" className="records-request-option" aria-pressed={item.id === request.id} onClick={() => setSelectedId(item.id)}>
                      <strong>{titleCase(item.title)}</strong><small>{item.name} · {item.module}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="admin-action-fields">
              <h3>Requested Change</h3>
              <dl className="admin-policy-diff">
                <div><dt>User or role</dt><dd>{request.name}</dd></div>
                <div><dt>Module</dt><dd>{request.module}</dd></div>
                <div><dt>Scope</dt><dd>{assignment?.[2] ?? '—'}</dd></div>
                <div><dt>Current access</dt><dd>{current || 'No access'}</dd></div>
                <div><dt>Requested access</dt><dd>{request.level}</dd></div>
              </dl>
              {keepsFullAccess && <small>Full access already includes this permission. Approval keeps Full access in place.</small>}
            </div>
          </>
        ) : <div className="admin-action-banner"><Icon name="check" /><div><strong>All requests reviewed</strong><p>There are no pending requests in this preview.</p></div></div>}
        <p className="records-caption" role="status">{lastChange}</p>
      </div>
      <footer className="user-editor-footer"><div className="actions">
        <AdminButton onClick={onClose}>{request ? 'Cancel' : 'Close'}</AdminButton>
        {request && <>
          <button type="submit" className="button secondary" value="decline">Decline Request</button>
          <button type="submit" className="button primary" value="approve"><Icon name="check" />Approve Request</button>
        </>}
      </div></footer>
    </form>
  )
}

export function ModuleAccessPage() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [module, setModule] = useState('')
  const [scope, setScope] = useState('')
  const [restricted, setRestricted] = useState(false)
  const [assignments, setAssignments] = useState(moduleAccess)
  const [requests, setRequests] = useState(accessRequests)
  const [modal, setModal] = useState(null)
  const [lastChange, setLastChange] = useState('Last sample change · 30 Sep 2026, 10:18 CAT')

  const indexes = module ? [moduleNames.indexOf(module)] : moduleNames.map((_, index) => index)
  const headers = ['User / role', ...indexes.map((index) => moduleNames[index]), 'Scope']
  const filtered = assignments.filter(([name, kind, rowScope, levels]) =>
    includes([name, kind], query) && (!type || kind === type) && (!scope || rowScope === scope) &&
    (!restricted || indexes.some((index) => levels[index] === 'Restricted')))
  const rows = filtered.map(([name, kind, rowScope, levels]) => [name + ' · ' + kind, ...indexes.map((index) => levels[index]), rowScope])

  function decide(request, approved) {
    setRequests((current) => current.filter(({ id }) => id !== request.id))
    if (approved) {
      const index = moduleNames.indexOf(request.module)
      setAssignments((current) => current.map(([name, kind, rowScope, levels]) =>
        name === request.name ? [name, kind, rowScope, levels.map((level, column) => column === index && level !== 'Full' ? request.level : level)] : [name, kind, rowScope, levels]))
    }
    setLastChange(`Last demo decision · ${request.title} ${approved ? 'approved' : 'declined'}`)
  }

  return (
    <RecordsPage title="Module Access Control" active="Module Access" description="Review role and user access across protected business modules."
      query={query} setQuery={setQuery} searchLabel="Search users or roles" modal={modal} setModal={setModal} modalData={{ requests, assignments, lastChange }}
      actions={<><AdminButton icon="download" onClick={() => downloadCsv('t-kay-access-matrix.csv', headers, rows)}>Export Matrix</AdminButton>
        <AdminButton icon="logs" primary onClick={() => setModal({ form: (close, review) => (
          <AccessRequestReview {...review} onClose={close} onDecide={decide} />
        ) })}>Review Requests</AdminButton></>}>
      <Metrics items={[
        ['Access assignments', '1,486', 'Across 248 users', 'key', 'Invited'],
        ['Direct grants', '31', '12.5% of accounts', 'userAdd', 'purple'],
        ['Restrictions', '18', 'Data and location scope', 'shield', 'Locked'],
        ['Pending changes', requests.length, 'Awaiting demo review', 'activity', 'teal'],
      ]} />
      <section className="card admin-directory" aria-labelledby="matrix-heading">
        <h2 id="matrix-heading">User &amp; Role Access Matrix</h2><p className="records-caption">Effective permissions · inheritance and direct grants combined</p>
        <div className="admin-filters">
          <Search label="Search user or role" value={query} onChange={setQuery} />
          <Select label="Subject Type" empty="Users and roles" values={['User', 'Role']} value={type} onChange={setType} />
          <Select label="Module" empty="All modules" values={moduleNames} value={module} onChange={setModule} />
          <Select label="Scope" empty="All scopes" values={options(assignments, 2)} value={scope} onChange={setScope} />
          <AdminButton icon="shield" aria-pressed={restricted} onClick={() => setRestricted(!restricted)}>Restrictions</AdminButton>
        </div>
        {requests.length > 0 && <Notice title={`${requests.length} high-impact access ${requests.length === 1 ? 'change requires' : 'changes require'} approval`}>{requests.map(({ title }) => title).join(' · ')}</Notice>}
        <Table label="Module access matrix" headers={headers} rows={rows.map(([name, ...values]) => [name, [name, ...values.slice(0, -1).map((value, index) => <Badge key={index} value={value} />), values.at(-1)]])} />
        <div className="admin-pagination matrix-footer"><small>{lastChange}</small></div>
      </section>
    </RecordsPage>
  )
}

const loginHeaders = ['Timestamp', 'User', 'IP address', 'Location', 'Device', 'Result', 'Risk']

export function AccessLogsPage() {
  const [query, setQuery] = useState('')
  const [date, setDate] = useState('30 Sep 2026')
  const [user, setUser] = useState('')
  const [result, setResult] = useState('')
  const [device, setDevice] = useState('')
  const [risk, setRisk] = useState('')
  const [modal, setModal] = useState(null)
  const filtered = loginEvents.filter((event) => includes(event, query) &&
    (!date || event[0].startsWith(date.slice(0, 6))) && (!user || event[1] === user) &&
    (!device || event[4] === device) && (!result || event[5] === result) && (!risk || event[6] === risk))

  return (
    <RecordsPage title="Access Logs" active="Access Logs" description="Monitor authentication attempts, device context and identity risk signals."
      query={query} setQuery={setQuery} searchLabel="Search authentication activity" modal={modal} setModal={setModal}
      actions={<AdminButton primary icon="download" onClick={() => downloadCsv('t-kay-access-logs.csv', loginHeaders, filtered)}>Export Logs</AdminButton>}>
      <Metrics items={[
        ['Successful sign-ins', '1,842', 'Last 24 hours · +6.2%', 'user', 'Active'],
        ['Failed attempts', '23', '8 from one account', 'warning', 'Suspended'],
        ['MFA challenges', '146', '97.9% completed', 'shield', 'teal'],
        ['High-risk events', '3', '1 requires attention', 'lock', 'Locked'],
      ]} />
      <section className="card admin-directory" aria-labelledby="authentication-heading">
        <h2 id="authentication-heading">Authentication Activity</h2><p className="records-caption">All times shown in Central Africa Time (CAT)</p>
        <div className="admin-filters records-log-filters">
          <Select label="Date" empty="All dates" values={['30 Sep 2026', '29 Sep 2026']} value={date} onChange={setDate} visible />
          <Select label="User" empty="All users" values={options(loginEvents, 1)} value={user} onChange={setUser} visible />
          <Select label="Result" empty="All results" values={options(loginEvents, 5)} value={result} onChange={setResult} visible />
          <Select label="Device" empty="All devices" values={options(loginEvents, 4)} value={device} onChange={setDevice} visible />
          <Select label="Risk" empty="All risk levels" values={options(loginEvents, 6)} value={risk} onChange={setRisk} visible />
          <Search label="Search IP or location" value={query} onChange={setQuery} />
        </div>
        <Notice title="Suspicious Event Detected" danger>Sample alert. Eight failed attempts for Jean Bosco Mugisha from three IP addresses in 11 minutes.</Notice>
        <Table label="Authentication activity" headers={[...loginHeaders, '']} rows={filtered.map((event) => [
          event[0], [...event.slice(0, 5), <Badge value={event[5]} />, <Badge value={event[6]} />,
            <AdminButton data-row-details aria-label={`View event for ${event[1]} at ${event[0]}`} onClick={() => setModal({ title: 'Authentication Event', body: <EventDetails labels={loginHeaders} values={event} /> })}>
              {event[6] === 'Critical' ? 'Investigate' : event[6] === 'High' ? 'Review' : 'View'}
            </AdminButton>],
        ])} />
        <div className="admin-pagination"><small>{filtered.length} sample events shown</small><small>Illustrative retention · 365 days</small></div>
      </section>
    </RecordsPage>
  )
}

export function EventDetails({ labels, values }) {
  return <dl className="records-details">{labels.map((label, index) => <div key={label}><dt>{titleCase(label)}</dt><dd>{values[index]}</dd></div>)}</dl>
}

const auditHeaders = ['Timestamp', 'Actor', 'Action', 'Module', 'Affected record', 'Severity']

export function AuditTrailPage() {
  const [query, setQuery] = useState('')
  const [date, setDate] = useState('')
  const [module, setModule] = useState('')
  const [severity, setSeverity] = useState('')
  const [source, setSource] = useState('')
  const [selectedId, setSelectedId] = useState('009184')
  const [copyStatus, setCopyStatus] = useState('')
  const [modal, setModal] = useState(null)
  const filtered = auditEvents.filter((event) => includes(event, query) && (!date || event[0].startsWith(date.slice(0, 6))) &&
    (!module || event[3] === module) && (!severity || event[5] === severity) && (!source || event[7] === source))
  const event = filtered.find((item) => item[6] === selectedId) ?? filtered[0]
  const eventId = event ? 'AUD-EVT-' + event[6] : ''

  async function copyId() {
    try {
      await navigator.clipboard.writeText(eventId)
      setCopyStatus(`Copied ${eventId}.`)
    } catch {
      setCopyStatus(`Copy unavailable. Event ID: ${eventId}`)
    }
  }

  return (
    <RecordsPage title="Audit Trail" active="Audit Trail" description="Review administrative and business changes in chronological order."
      query={query} setQuery={setQuery} searchLabel="Search audit events" modal={modal} setModal={setModal} modalData={source}
      actions={<AdminButton icon="download" primary onClick={() => downloadCsv('t-kay-audit-trail.csv', [...auditHeaders, 'Event ID', 'Source', 'Before', 'After'], filtered.map((row) => [...row.slice(0, 6), 'AUD-EVT-' + row[6], ...row.slice(7)]))}>Export Audit Report</AdminButton>}>
      <div className="card records-filter-panel">
        <div className="admin-filters">
          <Search label="Search action, actor or record" value={query} onChange={setQuery} />
          <Select label="Date" empty="All dates" values={['30 Sep 2026', '29 Sep 2026']} value={date} onChange={setDate} />
          <Select label="Module" empty="All modules" values={options(auditEvents, 3)} value={module} onChange={setModule} />
          <Select label="Severity" empty="All severities" values={['Critical', 'High', 'Warning', 'Medium', 'Info']} value={severity} onChange={setSeverity} />
          <AdminButton icon="filter" aria-pressed={Boolean(source)} onClick={() => setModal({ title: 'More Filters', body: (currentSource) => (
            <div className="admin-dialog-form"><Select label="Source" empty="All sources" values={options(auditEvents, 7)} value={currentSource} onChange={setSource} visible /></div>
          ) })}>More Filters</AdminButton>
        </div>
        {source && <p className="records-caption">Source: {source} · <button className="text-button" type="button" onClick={() => setSource('')}>Clear Source</button></p>}
      </div>

      <div className="records-audit-grid">
        <section className="card admin-directory" aria-labelledby="audit-heading">
          <h2 id="audit-heading">Chronological Record</h2><p className="records-caption">Sample audit events · illustrative retention of seven years</p>
          <div className="records-severity actions" aria-label="Filter by severity">
            {['', 'Critical', 'High', 'Warning', 'Medium', 'Info'].map((level) => (
              <button type="button" key={level} className="admin-status" data-status={tones[level] ?? 'Invited'} aria-pressed={severity === level} onClick={() => setSeverity(level)}>
                {level || 'All'} · {level ? auditEvents.filter((row) => row[5] === level).length : auditEvents.length}
              </button>
            ))}
          </div>
          <Table label="Chronological audit record" headers={auditHeaders} rows={filtered.map((row) => [row[6], [
            row[0], row[1], <button className="text-button audit-action" data-row-details type="button" aria-pressed={event?.[6] === row[6]} onClick={() => { setSelectedId(row[6]); setCopyStatus('') }}>{row[2]}</button>,
            row[3], row[4], <Badge value={row[5]} />,
          ], event?.[6] === row[6]])} />
          <div className="admin-pagination"><small>{filtered.length} sample events shown</small></div>
        </section>

        <section className="card admin-directory" aria-labelledby="audit-details-heading">
          <h2 id="audit-details-heading">Audit Event Details</h2>
          {event ? (
            <>
              <div className="admin-pagination records-event-meta"><small>Event {eventId}</small><Badge value={event[5]} /></div>
              <Notice title={event[2]} danger={['High', 'Critical'].includes(event[5])}>{event[4]} · {event[3]}</Notice>
              <EventDetails labels={['Actor', 'Timestamp', 'Source', 'Affected record']} values={[event[1], event[0] + ' CAT', event[7], event[4]]} />
              <div className="records-changes">
                <h3>Before and After</h3>
                <div><strong>Before</strong><p>{event[8]}</p></div>
                <div><strong>After</strong><p>{event[9]}</p></div>
              </div>
              <AdminButton icon="reporting" onClick={copyId}>Copy Event ID</AdminButton>
              <p className="records-caption" role="status">{copyStatus.endsWith(eventId + '.') || copyStatus.endsWith(eventId) ? copyStatus : ''}</p>
            </>
          ) : <p>Select an event to view its details.</p>}
        </section>
      </div>
    </RecordsPage>
  )
}
