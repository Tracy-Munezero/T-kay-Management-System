import { titleCase } from '../utils/titleCase.js'
import AdminActionForm from '../components/AdminActionForm.jsx'
import { useRef, useState } from 'react'
import { AdminButton } from '../components/AdminShell.jsx'
import Icon from '../components/Icon.jsx'
import { downloadCsv } from '../utils/downloadCsv.js'
import { EventDetails, Metrics, RecordsPage, Search, Select, Table } from './AdminRecordsPages.jsx'
import { services } from './AdminSettingsPages.jsx'

const workflowStatuses = ['Active', 'Draft', 'Paused']
const workflowModules = ['Procurement', 'Finance', 'Inventory', 'Documents', 'Sales', 'CRM', 'Reports']
const initialWorkflows = [
  ['WF-PROC-004', 'High-value purchase order', 'Procurement', 'PO ≥ RWF 5,000,000', 'Active', ['Procurement Manager', 'Chief Financial Officer', 'Chief Executive Officer']],
  ['WF-PROC-005', 'Supplier onboarding', 'Procurement', 'New supplier submitted', 'Active', ['Procurement', 'Finance']],
  ['WF-FIN-001', 'Expense reimbursement', 'Finance', 'Claim ≥ RWF 100,000', 'Active', ['Line manager', 'Finance']],
  ['WF-INV-001', 'Inventory adjustment', 'Inventory', 'Variance ≥ RWF 500,000', 'Active', ['Warehouse', 'Operations']],
  ['WF-DOC-001', 'Contract publication', 'Documents', 'Contract marked final', 'Draft', ['Legal', 'Chief Financial Officer', 'Chief Executive Officer']],
].map(([id, name, module, trigger, status, approvers]) => ({
  id, name, module, trigger, status, approvers,
  escalation: '12 business hours', fallback: id === 'WF-PROC-004' ? 'Deputy CFO' : '—',
  updated: '30 Sep · Eric N.',
}))

function Status({ value }) {
  const tone = ['Active', 'Operational', 'Resolved'].includes(value) ? 'Active' : value === 'Paused' ? 'Invited' : 'Locked'
  return <span className="admin-status" data-status={tone}>{value}</span>
}

function Panel({ title, caption, children }) {
  return <section className="card admin-directory" aria-label={title}><h2>{titleCase(title)}</h2><p className="records-caption">{caption}</p>{children}</section>
}

function WorkflowEditor({ mode, workflow, onSave, onClose }) {
  const source = mode === 'Create workflow' ? null : workflow

  const [approvers, setApprovers] = useState(() => (source?.approvers ?? ['Procurement Manager', 'Chief Financial Officer', 'Chief Executive Officer']).map((name, id) => ({ id, name })))
  const nextStep = useRef(approvers.length)
  const defaultTrigger = 'Record submitted for approval'
  const triggerOptions = [...new Set([defaultTrigger, 'New record created', 'Record marked final', ...(source ? [source.trigger] : [])])]

  function move(index, offset) {
    setApprovers((current) => {
      const updated = [...current]
      const [step] = updated.splice(index, 1)
      updated.splice(index + offset, 0, step)
      return updated
    })
  }

  function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const fields = Object.fromEntries([...data].map(([key, value]) => [key, value.trim()]))
    const sequence = approvers.map(({ name }) => name.trim())
    if (!fields.name || sequence.some((name) => !name)) return
    onSave({ ...fields, approvers: sequence, notify: data.has('notify') }, mode === 'Edit workflow' ? source.id : null)
    onClose()
  }

  return (
    <AdminActionForm id="records-dialog-title" title={mode} description="Define when approval starts, who decides and how delays escalate."
      label={mode === 'Edit workflow' ? 'Save Workflow' : mode} icon="analytics" onSubmit={submit} onClose={onClose} note="Required fields are marked with *.">
      <div className="admin-action-fields">
        <h3>Workflow Basics</h3>
        <label className="setting-field">Workflow Name *<input name="name" required placeholder="e.g. High-value supplier contract" defaultValue={mode === 'Duplicate workflow' ? source.name + ' copy' : source?.name} /></label>
        <div className="user-field-pair">
          <label className="setting-field">Module *<select name="module" defaultValue={source?.module ?? 'Procurement'}>{workflowModules.map((value) => <option key={value}>{value}</option>)}</select></label>
          <label className="setting-field">Trigger *<select name="trigger" defaultValue={source?.trigger ?? defaultTrigger}>{triggerOptions.map((value) => <option key={value}>{value}</option>)}</select></label>
          <label className="setting-field">Approval Threshold<input name="threshold" placeholder="RWF 5,000,000" defaultValue={source?.threshold} /></label>
          <label className="setting-field">Threshold Basis<select name="thresholdBasis" defaultValue={source?.thresholdBasis ?? 'Total record value'}><option value="Total record value">Total Record Value</option><option value="Line item value">Line Item Value</option><option value="Variance value">Variance Value</option></select></label>
        </div>
        <small>Leave the threshold blank to apply to all values.</small>
      </div>
      <div className="admin-action-fields">
        <div className="admin-directory-heading"><h3>Approver Sequence</h3><AdminButton icon="userAdd" onClick={() => {
          const id = nextStep.current++
          setApprovers((current) => [...current, { id, name: '' }])
        }}>Add Approver</AdminButton></div>
        {approvers.map(({ id, name }, index) => (
          <div className="workflow-editor-step" key={id}>
            <span className="admin-language">{index + 1}</span>
            <label className="setting-field"><input aria-label={`Approver ${index + 1}`} value={name} required placeholder="Enter approver role" onChange={(event) => {
              const value = event.target.value
              setApprovers((current) => current.map((item) => item.id === id ? { ...item, name: value } : item))
            }} /></label>
            <span className="admin-status" data-status={index === approvers.length - 1 ? 'Locked' : 'Invited'}>{index === approvers.length - 1 ? 'Final approval' : 'Required'}</span>
            <div className="actions">
              <AdminButton disabled={index === 0} aria-label={`Move approver ${index + 1} up`} onClick={() => move(index, -1)}>↑</AdminButton>
              <AdminButton disabled={index === approvers.length - 1} aria-label={`Move approver ${index + 1} down`} onClick={() => move(index, 1)}>↓</AdminButton>
              <AdminButton disabled={approvers.length === 1} aria-label={`Remove approver ${index + 1}`} onClick={() => setApprovers((current) => current.filter((item) => item.id !== id))}>✕</AdminButton>
            </div>
          </div>
        ))}
      </div>
      <div className="admin-action-fields">
        <h3>Escalation</h3>
        <div className="user-field-pair">
          <label className="setting-field">Escalate After<select name="escalation" defaultValue={source?.escalation ?? '12 business hours'}><option value="8 business hours">8 Business Hours</option><option value="12 business hours">12 Business Hours</option><option value="24 business hours">24 Business Hours</option></select></label>
          <label className="setting-field">Escalate to<select name="fallback" defaultValue={source?.fallback === '—' ? '' : source?.fallback ?? 'Deputy CFO'}><option value="">No Fallback</option><option>Deputy CFO</option><option>Operations Manager</option><option>System Administrator</option></select></label>
        </div>
        <label className="setting-switch-row"><span><strong>Notify current and next approver before escalation</strong><small>Reminder scheduled for two hours before the deadline.</small></span><input type="checkbox" role="switch" name="notify" defaultChecked={source?.notify ?? true} /></label>
        <label className="setting-field">Status<select name="status" defaultValue={mode === 'Edit workflow' ? source.status : 'Draft'}>{workflowStatuses.map((value) => <option key={value}>{value}</option>)}</select></label>
      </div>
    </AdminActionForm>
  )
}

export function WorkflowsPage() {
  const [workflows, setWorkflows] = useState(initialWorkflows)
  const [query, setQuery] = useState('')
  const [module, setModule] = useState('')
  const [status, setStatus] = useState('')
  const [selectedId, setSelectedId] = useState(initialWorkflows[0].id)
  const [modal, setModal] = useState(null)
  const nextId = useRef(1)
  const term = query.trim().toLowerCase()
  const filtered = workflows.filter((item) => [item.name, item.id, item.trigger, ...item.approvers].join(' ').toLowerCase().includes(term)
    && (!module || item.module === module) && (!status || item.status === status))
  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0]

  function save(fields, existingId) {
    const id = existingId ?? `WF-DEMO-${String(nextId.current++).padStart(3, '0')}`
    const entry = { ...fields, id, updated: 'Just now · Demo admin' }
    setWorkflows((current) => existingId ? current.map((item) => item.id === id ? entry : item) : [...current, entry])
    setSelectedId(id)
    setQuery('')
    setModule('')
    setStatus('')
  }

  function openEditor(mode) {
    setModal({ title: mode, form: (close) => <WorkflowEditor mode={mode} workflow={selected} onSave={save} onClose={close} /> })
  }

  const counts = workflowStatuses.map((value) => workflows.filter((item) => item.status === value).length)

  return (
    <RecordsPage title="Workflow & Approval Administration" active="Workflows & Approvals"
      description="Manage business approvals, thresholds and escalation paths."
      query={query} setQuery={setQuery} searchLabel="Search workflows" modal={modal} setModal={setModal}
      actions={<AdminButton primary icon="userAdd" onClick={() => openEditor('Create workflow')}>Create Workflow</AdminButton>}>
      <Metrics items={[
        ['Active workflows', counts[0], 'In the demo directory', 'analytics', 'teal'],
        ['Pending approvals', '42', '6 overdue · Sample', 'activity', 'Locked'],
        ['Completed this month', '386', 'Median time 4.2 hours · Sample', 'check', 'Active'],
        ['Escalations', '9', 'Last 30 days · Sample', 'arrow', 'Suspended'],
      ]} />
      <div className="operations-split">
        <Panel title="Workflow Directory" caption={counts.map((count, index) => count + ' ' + workflowStatuses[index].toLowerCase()).join(' · ')}>
          <div className="admin-filters">
            <Search label="Find workflow" value={query} onChange={setQuery} />
            <Select label="Module" empty="All modules" values={workflowModules} value={module} onChange={setModule} />
            <Select label="Status" empty="All statuses" values={workflowStatuses} value={status} onChange={setStatus} />
          </div>
          <Table label="Workflow directory" headers={['Workflow', 'Module', 'Trigger', 'Steps', 'Approvers', 'Status']} rows={filtered.map((item) => [item.id, [
            <button data-row-details className="workflow-name" type="button" aria-pressed={selected?.id === item.id} onClick={() => setSelectedId(item.id)}>{item.name}</button>,
            item.module, item.trigger, item.approvers.length, item.approvers.join(' → '), <Status value={item.status} />,
          ]])} />
        </Panel>
        <Panel title={selected?.name ?? 'Workflow Details'} caption={selected ? selected.id + ' · ' + selected.status : 'Select a workflow to review its steps.'}>
          {selected && (
            <>
              <div className="operations-trigger"><Icon name="activity" /><div><strong>Trigger</strong><p>{selected.trigger}{selected.threshold && ' · ' + selected.thresholdBasis + ': ' + selected.threshold}</p></div></div>
              <h3 className="operations-label">Approver Sequence</h3>
              <ol className="workflow-sequence">
                {selected.approvers.map((name, index) => <li key={index}><span aria-hidden="true">{index + 1}</span>{name}</li>)}
              </ol>
              <EventDetails labels={['Escalation', 'Fallback approver', 'Escalation reminder', 'Last updated']} values={[selected.escalation || '—', selected.fallback || '—', (selected.notify ?? true) ? 'Enabled' : 'Disabled', selected.updated]} />
              <div className="actions"><AdminButton onClick={() => openEditor('Duplicate workflow')}>Duplicate</AdminButton><AdminButton primary onClick={() => openEditor('Edit workflow')}>Edit Workflow</AdminButton></div>
            </>
          )}
        </Panel>
      </div>
      <Panel title="Approval Thresholds & Escalation Rules" caption="Sample rules for financial workflows">
        <dl className="role-metadata">
          {[['Purchase orders', 'RWF 5,000,000'], ['Expenses', 'RWF 100,000'], ['Inventory variance', 'RWF 500,000'], ['Default escalation', '12 business hours']].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </Panel>
    </RecordsPage>
  )
}

const jobs = [
  ['Nightly data backup', 'Daily · 02:00', '02:00 CAT'],
  ['Audit archive export', 'Hourly', '11:00 CAT'],
  ['AUCA directory sync', 'Every 30 min', '10:30 CAT'],
  ['Finance report refresh', 'Every 15 min', '10:45 CAT'],
]
const incidents = [
  ['SMS delivery delay', 'Degraded', '30 Sep · Started 10:04 CAT', 'SMS gateway', 'Some SMS notifications were delivered late.', 'The sample incident is still open.'],
  ['Report queue slowdown', 'Resolved', '28 Sep · 31 minutes', 'Reporting', 'Scheduled reports took longer than usual to generate.', 'Report processing returned to its normal rate.'],
  ['AUCA sync timeout', 'Resolved', '21 Sep · 8 minutes', 'AUCA Identity Directory', 'A scheduled directory sync timed out.', 'The next sync completed successfully.'],
]

function IncidentHistory({ onClose }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [selectedName, setSelectedName] = useState(incidents[0][0])
  const term = query.trim().toLowerCase()
  const matches = incidents.filter(([name, state, , service]) =>
    (!status || state === status) && (name + ' ' + service).toLowerCase().includes(term))
  const selected = matches.find(([name]) => name === selectedName) ?? matches[0]

  return (
    <div className="admin-action-form">
      <header className="user-editor-header">
        <div><h2 id="records-dialog-title">Incident History</h2><p>Review sample service disruptions and how they were resolved.</p></div>
        <AdminButton aria-label="Close incident history" onClick={onClose}>✕</AdminButton>
      </header>
      <div className="user-editor-body">
        <div className="admin-filters incident-history-filters">
          <Search label="Search incidents or services" value={query} onChange={setQuery} />
          <Select label="Incident Status" empty="All statuses" values={['Degraded', 'Resolved']} value={status} onChange={setStatus} />
        </div>
        {matches.length ? (
          <ul className="records-request-list">
            {matches.map(([name, state, detail]) => (
              <li key={name}>
                <button type="button" className="records-request-option incident-history-option" aria-pressed={selected[0] === name} onClick={() => setSelectedName(name)}>
                  <span><strong>{name}</strong><small>{detail}</small></span><Status value={state} />
                </button>
              </li>
            ))}
          </ul>
        ) : <p>No incidents match your filters.</p>}
        {selected && (
          <section className="admin-action-fields" aria-label="Incident details" aria-live="polite">
            <div className="admin-action-banner"><Icon name={selected[1] === 'Resolved' ? 'check' : 'warning'} /><div><strong>{selected[0]}</strong><p>{selected[4]}</p></div></div>
            <dl className="admin-policy-diff">
              <div><dt>Affected service</dt><dd>{selected[3]}</dd></div>
              <div><dt>Status</dt><dd>{selected[1]}</dd></div>
              <div><dt>Latest update</dt><dd>{selected[5]}</dd></div>
            </dl>
          </section>
        )}
      </div>
      <footer className="user-editor-footer"><small>{matches.length} of {incidents.length} sample incidents</small><div className="actions"><AdminButton primary onClick={onClose}>Done</AdminButton></div></footer>
    </div>
  )
}
const storage = [
  ['Primary database', 'Operational'], ['Read replica', 'Operational'], ['Database latency', '21 ms'],
  ['Object storage', '684 GB / 1 TB'], ['Last backup', '02:00 CAT'], ['Capacity forecast', '80% in 73 days'],
]
const hourlyRequests = [510, 640, 580, 750, 685, 865, 775, 990, 890, 800, 960, 730]
const healthMetrics = [
  ['Platform uptime', '99.98%', 'Last 30 days', 'activity', 'Active'],
  ['Active sessions', '186', '43 privileged sessions', 'customers', 'Invited'],
  ['Background jobs', '27', '2 queued · 0 failed', 'logs', 'teal'],
  ['Storage used', '68.4%', '684 GB of 1 TB', 'inventory', 'Locked'],
]

export function SystemHealthPage() {
  const [modal, setModal] = useState(null)
  const [query, setQuery] = useState('')
  const [refreshed, setRefreshed] = useState('')
  const term = query.trim().toLowerCase()
  const health = services.map((name) => [name, name === 'SMS gateway' ? 'Degraded' : 'Operational'])
  const matches = (row) => row.join(' ').toLowerCase().includes(term)
  const filteredHealth = health.filter(matches)
  const filteredJobs = jobs.filter(matches)
  const filteredIncidents = incidents.filter(matches)
  const trendMatches = !term || 'error activity trend requests'.includes(term)
  const storageMatches = !term || 'storage database'.includes(term)
  const noMatches = !trendMatches && !storageMatches && !filteredHealth.length && !filteredJobs.length && !filteredIncidents.length

  function refresh() {
    setRefreshed(new Intl.DateTimeFormat('en-RW', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Africa/Kigali', hourCycle: 'h23' }).format(new Date()))
  }

  function downloadReport() {
    downloadCsv('t-kay-system-health.csv', ['Category', 'Item', 'Value', 'Details'], [
      ...healthMetrics.map(([label, value, detail]) => ['Metric', label, value, detail]),
      ...hourlyRequests.map((value, hour) => ['Requests', String(hour).padStart(2, '0') + ':00 CAT', value]),
      ...storage.map((row) => ['Storage', ...row]),
      ...health.map((row) => ['Service', ...row]),
      ...jobs.map((row) => ['Job', ...row]),
      ...incidents.map(([name, status, detail]) => ['Incident', name, status, detail]),
    ])
  }

  return (
    <RecordsPage title="System Activity & Health" active="System Activity & Health"
      description="Review availability, service performance and operational incidents."
      query={query} setQuery={setQuery} searchLabel="Search system health" modal={modal} setModal={setModal}
      actions={<><AdminButton icon="activity" onClick={refresh}>Refresh</AdminButton><AdminButton primary icon="download" onClick={downloadReport}>Download Report</AdminButton></>}>
      {refreshed && <p className="settings-notice" role="status">Sample report refreshed at {refreshed} CAT.</p>}
      <Metrics items={healthMetrics} />
      {noMatches && <p className="settings-notice">No health records match your search.</p>}
      <div className="operations-split">
        {trendMatches && (
          <Panel title="Error & Activity Trend" caption="Hourly sample request volume · 0.07% overall error rate">
            <figure className="health-chart">
              <ol aria-label="Requests by hour, Central Africa Time">
                {hourlyRequests.map((value, index) => {
                  const hour = String(index).padStart(2, '0')
                  return <li key={hour} title={`${hour}:00 CAT · ${value} requests`} aria-label={`${hour}:00 CAT: ${value} requests`}><span style={{ '--request-height': value / 10 + '%' }} aria-hidden="true" /><small>{hour}</small></li>
                })}
              </ol>
            </figure>
          </Panel>
        )}
        {storageMatches && <Panel title="Storage & Database" caption="Sample infrastructure resources"><EventDetails labels={storage.map(([label]) => label)} values={storage.map(([, value]) => value === 'Operational' ? <Status value={value} /> : value)} /></Panel>}
      </div>
      <div className="health-bottom">
        {filteredHealth.length > 0 && <Panel title="Integration Health" caption="Sample business services"><EventDetails labels={filteredHealth.map(([name]) => name)} values={filteredHealth.map(([, value]) => <Status value={value} />)} /></Panel>}
        {filteredJobs.length > 0 && <Panel title="Background Jobs" caption="Sample scheduled jobs"><Table label="Background jobs" headers={['Job', 'Schedule', 'Last run']} rows={filteredJobs.map((row) => [row[0], row])} /></Panel>}
        {filteredIncidents.length > 0 && (
          <Panel title="Recent Incidents" caption="Last 30 days in the sample report">
            <ul className="health-incidents">
              {filteredIncidents.map(([name, status, detail]) => <li key={name} data-status={status === 'Degraded' ? 'Locked' : 'Active'}><Icon name={status === 'Degraded' ? 'warning' : 'check'} /><div><strong>{name}</strong><p>{status} · {detail}</p></div></li>)}
            </ul>
            <AdminButton onClick={() => setModal({ form: (close) => <IncidentHistory onClose={close} /> })}>View Incident History</AdminButton>
          </Panel>
        )}
      </div>
    </RecordsPage>
  )
}
