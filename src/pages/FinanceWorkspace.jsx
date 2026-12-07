import { titleCase } from '../utils/titleCase.js'
import { useEffect, useRef, useState } from 'react'
import AccountSettings from '../components/AccountSettings.jsx'
import AdminActionForm from '../components/AdminActionForm.jsx'
import { AdminButton, WorkspaceLogout } from '../components/AdminShell.jsx'
import Icon from '../components/Icon.jsx'
import WorkspaceActions from '../components/WorkspaceActions.jsx'
import { Brand, financeUrl } from '../components/PageHeader.jsx'
import { EventDetails, Search, Select, Table } from './AdminRecordsPages.jsx'
import { downloadCsv } from '../utils/downloadCsv.js'
import { aging, departments, financeRecords, financeSections, ledgerSample, monthly, period, profit, reportNames } from './financeData.js'
import '../styles/sales.css'
import '../styles/finance.css'

const link = (section, id) => financeUrl + '#' + section + (id ? '/' + id : '')
const overviewShortcuts = {
  expenses: ['New expense', 'addCircle'],
  receipts: ['Upload receipt', 'upload'],
  payments: ['Payment', 'send'],
  budgets: ['Budget', 'chart'],
  approvals: ['Approvals', 'stamp'],
}
const getRoute = () => window.location.hash.slice(1) || 'overview'
const number = new Intl.NumberFormat('en-GB')
const shortDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' })
const dateLabel = (value) => value ? shortDate.format(new Date(value)) : '—'
const rwf = (value) => 'RWF ' + number.format(value)
const millions = (value) => number.format(value / 1000000) + 'M'
const snapshotDate = '2026-09-30'
const identity = { role: 'Finance Team', department: 'Finance', workspace: 'Finance Team', email: 'diane.uwase@example.com' }
const pending = (row) => !['Approved', 'Rejected', 'Changes requested'].includes(row.status)
const needsReceipt = (row) => ['Missing', 'Rejected'].includes(row.evidence)
const available = (row) => row.amount - row.actual - row.committed
const usePercent = (row, committed = true) => Math.round(100 * (row.actual + (committed ? row.committed : 0)) / row.amount)
const ledgerHeaders = ['Reference', 'Date', 'Description', 'Account', 'Amount (RWF)', 'Status']

const registers = {
  income: {
    title: 'Income Register', search: 'Search customer, source or reference', filters: [['category', 'Sources'], ['account', 'Accounts'], ['status', 'Statuses']],
    fields: [['id', 'Reference'], ['date', 'Date', dateLabel], ['name', 'Customer'], ['category', 'Source'], ['account', 'Account'], ['method', 'Method'], ['amount', 'Amount (RWF)', number.format], ['status', 'Status']],
    tabs: [['All income', () => true], ['Received', (row) => row.status === 'Received'], ['Receivables', (row) => row.status !== 'Received']],
  },
  expenses: {
    title: 'Expense Register', search: 'Search expense, payee or reference', filters: [['category', 'Categories'], ['department', 'Departments'], ['status', 'Statuses']],
    fields: [['id', 'Reference'], ['date', 'Date', dateLabel], ['name', 'Payee'], ['description', 'Description'], ['category', 'Category'], ['department', 'Department'], ['amount', 'Amount (RWF)', number.format], ['evidence', 'Evidence'], ['status', 'Status']],
    tabs: [['All expenses', () => true], ['Awaiting approval', pending], ['Needs receipt', needsReceipt]],
  },
  payments: {
    title: 'Payment Register', search: 'Search beneficiary, invoice or payment', filters: [['date', 'Due dates', dateLabel], ['account', 'Accounts'], ['status', 'Statuses']],
    fields: [['id', 'Reference'], ['name', 'Beneficiary'], ['reference', 'Invoice'], ['date', 'Due date', dateLabel], ['scheduled', 'Scheduled', dateLabel], ['account', 'Account'], ['method', 'Method'], ['amount', 'Amount (RWF)', number.format], ['status', 'Status']],
    tabs: [['Outgoing', () => true], ['Incoming', (row) => row.status === 'Received']],
  },
  budgets: {
    title: 'Department Budgets', search: 'Search budget or owner', filters: [['name', 'Departments'], ['status', 'Statuses']],
    fields: [['name', 'Department'], ['owner', 'Owner'], ['amount', 'Allocation', millions], ['actual', 'Actual', millions], ['committed', 'Committed', millions], ['variance', 'Variance', millions], ['available', 'Available', millions], ['utilization', 'Utilization'], ['status', 'Status']],
    tabs: [[period, (row) => row.period === period], ['Q4 2026 drafts', (row) => row.period === 'Q4 2026'], ['Reallocations', () => true]],
  },
  receipts: {
    title: 'Evidence Register', search: 'Search file, owner or linked record', filters: [['category', 'Document types'], ['recordType', 'Record types'], ['status', 'Statuses']],
    fields: [['name', 'Document'], ['reference', 'Linked record'], ['owner', 'Owner'], ['date', 'Date', dateLabel], ['category', 'File type'], ['amount', 'Amount (RWF)', number.format], ['status', 'Status']],
    tabs: [['All evidence', () => true], ['To verify', (row) => row.status === 'Uploaded'], ['Missing', (row) => row.status === 'Missing'], ['Rejected', (row) => row.status === 'Rejected']],
  },
  approvals: {
    title: 'Approval Inbox', search: 'Search request, submitter or reference', filters: [['category', 'Request types'], ['priority', 'Priorities'], ['status', 'Stages']],
    fields: [['name', 'Request'], ['id', 'Reference'], ['category', 'Type'], ['amount', 'Amount (RWF)', number.format], ['owner', 'Submitter'], ['date', 'Due date', dateLabel], ['priority', 'Priority'], ['status', 'Approval stage'], ['evidence', 'Evidence']],
    tabs: [['Finance queue', pending], ['Assigned to me', (row) => row.assigned && pending(row)], ['Completed', (row) => !pending(row)]],
  },
}

function Panel({ title, note, action, children }) {
  return <section className="card sales-panel finance-panel"><header><div><h2>{titleCase(title)}</h2>{note && <p>{note}</p>}</div>{action}</header>{children}</section>
}
function Tag({ value }) {
  const tone = ['Received', 'Verified', 'Approved', 'Active', 'Ready', 'Completed'].includes(value) ? 'good'
    : ['Missing', 'Rejected', 'Overdue'].includes(value) ? 'bad'
      : ['Uploaded', 'Scheduled', 'Draft', 'Normal'].includes(value) ? 'info' : 'warn'
  return <span className="finance-tag" data-tone={tone}>{value}</span>
}
function Callout({ title, children, warning }) {
  return <div className="finance-callout" data-warning={warning || undefined}><Icon name={warning ? 'warning' : 'activity'} /><div><strong>{titleCase(title)}</strong><p>{children}</p></div></div>
}
function Summary({ rows }) {
  return <dl className="finance-summary">{rows.map(([label, value]) => <div key={label}><dt>{titleCase(label)}</dt><dd>{value}</dd></div>)}</dl>
}
function Usage({ rows }) {
  return <ul className="finance-usage">{rows.map(([label, percent, detail, tone]) => <li key={label}>
    <div><span>{titleCase(label)}</span><strong>{detail}</strong></div>
    <progress aria-label={label} value={percent} max="100" data-tone={tone} />
  </li>)}</ul>
}
function Trend({ incomeOnly = false, compact = false }) {
  return <Panel title={incomeOnly ? 'Income Trend' : 'Income versus Expense'} note="Monthly performance · RWF millions"
    action={compact && <a href={link('reports', 'profit-and-loss')}>P&amp;L Report ↗</a>}>
    {!compact && <div className="finance-legend"><span>Income</span>{!incomeOnly && <span>Expenses</span>}</div>}
    <ul className="finance-trend">{monthly.map(([month, income, expense]) => <li key={month}>
      <div><span title={month + ' income · RWF ' + income + 'M'} style={{ height: income / 3 + '%' }} />
        {!incomeOnly && <span title={month + ' expenses · RWF ' + expense + 'M'} style={{ height: expense / 3 + '%' }} />}</div><small>{month}</small>
    </li>)}</ul>
  </Panel>
}

function Register({ view, data, tab, setTab, filtered, filters, setFilters, query, setQuery, show, onAction }) {
  const incoming = view === 'payments' && tab === 1
  const reallocations = view === 'budgets' && tab === 2
  const rowView = incoming ? 'income' : reallocations ? 'approvals' : view
  const config = registers[rowView]
  const [page, setPage] = useState(0)
  const size = view === 'income' || view === 'expenses' || view === 'budgets' ? 5 : 6
  const current = Math.min(page, Math.max(0, Math.ceil(filtered.length / size) - 1))
  const rows = filtered.slice(current * size, (current + 1) * size)
  const counts = registers[view].tabs.map(([, match], index) => {
    if (view === 'payments' && index === 1) return data.income.filter(match).length
    if (view === 'budgets' && index === 2) return data.approvals.filter(({ category }) => category === 'Budget').length
    return data[view].filter(match).length
  })
  return <Panel title={registers[view].title} note={(view === 'budgets' ? 'Amounts in RWF millions' : 'Amounts in RWF') + ' · Sample records'}>
    <div className="actions finance-tabs" aria-label="Register view">{registers[view].tabs.map(([label], index) =>
      <button type="button" className="text-button" aria-pressed={tab === index} key={label} onClick={() => { setPage(0); setTab(index) }}>
        {titleCase(label)}{view !== 'budgets' || index === 2 ? ' (' + counts[index] + ')' : ''}
      </button>)}</div>
    <div className="admin-filters finance-filters">
      <Search label={config.search} value={query} onChange={(value) => { setPage(0); setQuery(value) }} />
      {config.filters.map(([key, label, format]) => <Select key={key} label={label} empty={'All ' + label.toLowerCase()}
        values={[...new Set((reallocations ? data.approvals.filter((row) => row.category === 'Budget') : data[rowView]).map((item) => item[key]).filter(Boolean))]}
        value={filters[key] || ''} formatOption={format} onChange={(value) => { setPage(0); setFilters({ ...filters, [key]: value }) }} />)}
    </div>
    <Table label={registers[view].title} headers={[...config.fields.map(([, label]) => label), 'Actions']} rows={rows.map((row) => [row.id, [
      ...config.fields.map(([key, , format], index) => index === 0
        ? <button className="text-button" type="button" onClick={() => show(rowView, row.id)}>{row[key]}</button>
        : ['status', 'evidence', 'priority'].includes(key) ? <Tag value={row[key]} /> : format ? format(row[key]) : row[key]),
      rowView === 'approvals' ? <WorkspaceActions id={'finance-' + row.id} label={row.id}>
        <button type="button" onClick={() => show(rowView, row.id)}>Review</button>
        {row.assigned && pending(row) && <>
          {row.evidence === 'Verified' && <button type="button" onClick={() => onAction('approve', row)}>Approve</button>}
          <button type="button" onClick={() => onAction('changes', row)}>Request Changes</button>
          <button type="button" onClick={() => onAction('reject', row)}>Reject</button>
        </>}
      </WorkspaceActions> : <div className="actions finance-row-actions">
        <button type="button" className="text-button" onClick={() => show(rowView, row.id)}><Icon name="eye" />{['expenses', 'receipts'].includes(rowView) ? 'Review' : 'View'}</button>
      </div>,
    ]])} />
    <div className="admin-pagination"><small>Showing {rows.length ? current * size + 1 : 0}–{current * size + rows.length} of {filtered.length} records</small>
      <div className="actions"><AdminButton disabled={!current} onClick={() => setPage(current - 1)}>Previous</AdminButton><span>{current + 1}</span>
        <AdminButton disabled={(current + 1) * size >= filtered.length} onClick={() => setPage(current + 1)}>Next</AdminButton></div>
    </div>
  </Panel>
}

const forms = {
  income: ['Record income', [['name', 'Customer'], ['date', 'Date', 'date'], ['category', 'Source', ['Product sales', 'Rental income', 'Service income']], ['account', 'Account', ['Bank · Equity', 'Bank · BK']], ['method', 'Method', ['Bank transfer', 'Cash']], ['amount', 'Amount (RWF)', 'number']]],
  expenses: ['New expense', [['name', 'Payee'], ['description', 'Description'], ['date', 'Expense date', 'date'], ['category', 'Category'], ['department', 'Department', departments], ['amount', 'Amount (RWF)', 'number']]],
  payments: ['New payment', [['name', 'Beneficiary'], ['reference', 'Invoice reference'], ['date', 'Due date', 'date'], ['scheduled', 'Scheduled date', 'date'], ['account', 'Account', ['Bank · Equity', 'Bank · BK']], ['method', 'Method', ['Bank transfer', 'Reimbursement']], ['amount', 'Amount (RWF)', 'number']]],
  budgets: ['Create budget', [['name', 'Department', departments], ['owner', 'Owner'], ['amount', 'Allocation (RWF)', 'number']]],
  receipts: ['Upload receipt', [['reference', 'Linked record'], ['file', 'Receipt file', 'file']]],
  reallocate: ['Reallocate budget', [['source', 'Source department', departments], ['destination', 'Destination department', departments], ['amount', 'Amount (RWF)', 'number'], ['reason', 'Reason']]],
  approve: ['Approve request', []],
  changes: ['Request changes', [['reason', 'Reason']]],
  reject: ['Reject request', [['reason', 'Reason']]],
}

function Editor({ mode, row, linkedRecords, close, save }) {
  const [error, setError] = useState('')
  const [title, fields] = forms[mode]
  return <AdminActionForm id="finance-dialog-title" title={title} description={row ? row.id + ' · ' + row.name : 'Finance Team · Sample workspace'}
    label={mode === 'receipts' ? 'Attach Receipt' : mode === 'approve' ? 'Confirm Approval' : mode === 'reallocate' ? 'Submit Request' : 'Save'}
    onClose={close} onSubmit={(event) => {
      event.preventDefault()
      const values = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))
      setError(save(values) || '')
    }}>
    <div className="user-field-pair sales-customer-fields">{fields.map(([key, label, type = 'text']) => {
      const choices = mode === 'receipts' && key === 'reference' ? linkedRecords.map(({ id }) => id) : type
      return <label className="setting-field" key={key}>{titleCase(label)} *
        {Array.isArray(choices) ? <select name={key} defaultValue={row?.reference || ''} required><option value="">Select {label.toLowerCase()}</option>
          {choices.map((value) => <option key={value}>{value}</option>)}</select>
          : <input name={key} type={type} required min={type === 'number' ? 1 : undefined}
            accept={type === 'file' ? 'application/pdf,image/jpeg,image/png' : undefined} defaultValue={type === 'date' ? snapshotDate : undefined} />}
      </label>
    })}</div>
    {mode === 'receipts' && <p className="records-caption">Files are available for review during this session.</p>}
    {mode === 'approve' && <p>{rwf(row.amount)} · Verified evidence · Submitted by {row.owner}</p>}
    {error && <p className="user-form-error" role="alert">{error}</p>}
  </AdminActionForm>
}

function reportContent(name, data, ledger, department) {
  if (name === 'General ledger') return [ledgerHeaders, ledger.filter((row) => row[5] !== 'Pending').map((row) => row.slice(0, 6))]
  if (name === 'Budget versus actuals') return [['Department', 'Allocation (RWF)', 'Actual (RWF)', 'Committed (RWF)', 'Available (RWF)'],
    data.budgets.filter((row) => row.period === period && (!department || row.name === department)).map((row) => [row.name, row.amount, row.actual, row.committed, available(row)])]
  const lines = name === 'Profit & loss' ? profit
    : name === 'Balance sheet' ? [['Cash & bank', 'RWF 318.7M'], ['Trade receivables', 'RWF 47.8M'], ['Payables due', 'RWF 38.2M']]
      : name === 'Cash flow statement' ? [['Opening cash & bank', 'RWF 294.5M'], ['Net movement', 'RWF 24.2M'], ['Closing cash & bank', 'RWF 318.7M']] : aging
  return [['Line item', 'September snapshot'], lines]
}

function Reports({ viewReport, exportReport, type, setType, department, setDepartment, format, setFormat }) {
  const times = ['16:20', '16:15', '15:50', '15:30', '17:10', '16:30']
  return <div className="finance-grid finance-two">
    <Panel title="Financial Report Catalog" note="Choose a report to preview or download.">
      <Table label="Financial report catalog" headers={['Report', 'Period', 'Last run', 'Status', 'Action']} rows={reportNames.map((name, index) => [name, [
        titleCase(name), period, (index === 4 ? '29 Sep' : '30 Sep') + ' · ' + times[index], <Tag value="Ready" />,
        <button className="text-button" type="button" onClick={() => viewReport(name)}><Icon name="eye" />Open</button>,
      ]])} />
    </Panel>
    <Panel title="Quick Report Parameters" note="Generate a report from the sample records.">
      <form className="finance-report-form" onSubmit={(event) => { event.preventDefault(); viewReport(type, department, format) }}>
        <label className="setting-field">Report Type<select value={type} onChange={(event) => { setType(event.target.value); setDepartment('') }}>
          {reportNames.map((name) => <option key={name} value={name}>{titleCase(name)}</option>)}</select></label>
        <label className="setting-field">Reporting Period<input value={period} readOnly /></label>
        {type === 'Budget versus actuals' && <Select label="Department" visible empty="All departments" values={departments} value={department} onChange={setDepartment} />}
        <label className="setting-field">Format<select value={format} onChange={(event) => setFormat(event.target.value)}><option>PDF</option><option>CSV</option></select></label>
        <div className="actions"><AdminButton icon="download" onClick={() => exportReport(type, department)}>Export CSV</AdminButton>
          <button type="submit" className="button primary">Generate Report</button></div>
      </form>
    </Panel>
  </div>
}

export default function FinanceWorkspace() {
  const [route, setRoute] = useState(getRoute)
  const [segment, selectedId] = route.split('/')
  const view = Object.hasOwn(financeSections, segment) || segment === 'settings' ? segment : 'overview'
  const [title, description] = financeSections[view] || ['Profile & settings', 'Manage your Finance Team profile.']
  const [data, setData] = useState(financeRecords)
  const [profile, setProfile] = useState({ firstName: 'Diane', lastName: 'Uwase' })
  const [modal, setModal] = useState(null)
  const [tab, setTab] = useState(0)
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({})
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [reportType, setReportType] = useState(reportNames[0])
  const [department, setDepartment] = useState('')
  const [reportFormat, setReportFormat] = useState('PDF')
  const [files, setFiles] = useState({})
  const dialog = useRef(null)
  const searchInput = useRef(null)
  const sequence = useRef(0)

  useEffect(() => {
    function navigate() {
      setRoute(getRoute())
      setTab(0)
      setQuery('')
      setFilters({})
      setSearch('')
      window.scrollTo(0, 0)
    }
    function shortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !dialog.current.open) {
        event.preventDefault()
        searchInput.current.focus()
      }
    }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('keydown', shortcut)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('keydown', shortcut)
    }
  }, [])
  useEffect(() => {
    if (view === 'reports' && selectedId === 'general-ledger') {
      setReportType('General ledger')
      setModal({ kind: 'ledger' })
      return
    }
    if (view === 'reports' && selectedId === 'profit-and-loss') {
      setReportType('Profit & loss')
      setModal({ kind: 'report', name: 'Profit & loss', department: '' })
      return
    }
    const row = financeRecords[view]?.find(({ id }) => id === selectedId)
    if (row && !dialog.current.open) setModal({ kind: 'detail', section: view, row })
  }, [view, selectedId])
  useEffect(() => { document.title = titleCase(title) + ' | T-Kay Investment Ltd' }, [title])
  useEffect(() => { if (modal && !dialog.current.open) dialog.current.showModal() }, [modal])

  const ledger = [
    ...['income', 'expenses', 'payments'].flatMap((key) => data[key].filter(({ local }) => local).map((row) =>
      [row.id, row.date, row.description || row.name, row.account || row.department, key === 'income' ? row.amount : -row.amount,
        ['Received', 'Completed', 'Approved'].includes(row.status) ? row.status : 'Pending', key, row.id])),
    ...ledgerSample,
  ]
  const person = profile.firstName + ' ' + profile.lastName
  const linkedRecords = [...data.income, ...data.expenses, ...data.payments]
  const searchable = Object.entries(data).flatMap(([section, records]) => records.map((row) => ({ section, row })))
  const searchTerm = search.trim().toLowerCase()
  const results = searchTerm ? searchable.filter(({ row }) => Object.values(row).join(' ').toLowerCase().includes(searchTerm)).slice(0, 8) : []
  const rowView = view === 'payments' && tab === 1 ? 'income' : view === 'budgets' && tab === 2 ? 'approvals' : view
  const register = registers[rowView]
  const displayRows = (data[rowView] || []).map((row) => rowView === 'budgets'
    ? { ...row, variance: row.amount - row.actual, available: available(row), utilization: usePercent(row) + '%' }
    : rowView === 'receipts' ? { ...row, recordType: { INC: 'Income', PAY: 'Payment', EXP: 'Expense' }[row.reference.split('-')[0]] } : row)
  const filtered = register ? displayRows.filter((row) => registers[view].tabs[tab]?.[1](row) &&
    (view !== 'budgets' || tab !== 2 || row.category === 'Budget') &&
    Object.entries(filters).every(([key, value]) => !value || row[key] === value) &&
    Object.values(row).join(' ').toLowerCase().includes(query.trim().toLowerCase())) : []
  const openRequests = data.approvals.filter(pending)
  const budgetRows = data.budgets.filter((row) => row.period === period)
  const missing = data.receipts.filter(({ status }) => status === 'Missing').length
  const verified = data.receipts.filter(({ status }) => status === 'Verified').length
  const uploaded = data.receipts.filter(({ status }) => status !== 'Missing').length
  const rejected = data.receipts.filter(({ status }) => status === 'Rejected').length
  const queue = openRequests.slice(0, 3)

  function open(kind, row) { setModal({ kind, row }) }
  function show(section, id) {
    if (section !== view || selectedId !== id) window.location.hash = section + '/' + id
    setModal({ kind: 'detail', section, row: data[section].find((row) => row.id === id) })
  }
  function switchTab(index) { setTab(index); setFilters({}); setQuery('') }
  function save(values) {
    const { kind, row } = modal
    if (Object.values(values).some((value) => value === '')) return 'Complete all required fields.'
    const amount = Number(values.amount)
    if ('amount' in values && (!Number.isSafeInteger(amount) || amount <= 0)) return 'Enter a positive whole amount in RWF.'
    const id = (kind === 'reallocate' ? 'BR' : { income: 'INC', expenses: 'EXP', payments: 'PAY', budgets: 'BUD', receipts: 'DOC' }[kind]) + '-LOCAL-' + (sequence.current + 1)
    let group = kind
    let entry
    if (kind === 'income') entry = { ...values, amount, status: 'Received' }
    if (kind === 'expenses') entry = { ...values, amount, status: 'Awaiting receipt', evidence: 'Missing' }
    if (kind === 'payments') entry = { ...values, amount, status: amount > 5000000 ? 'Finance lead' : 'Pending' }
    if (kind === 'budgets') {
      if (data.budgets.some((budget) => budget.name === values.name && budget.period === 'Q4 2026')) return 'A Q4 draft already exists for this department.'
      entry = { ...values, amount, actual: 0, committed: 0, period: 'Q4 2026', status: 'Draft' }
    }
    if (kind === 'reallocate') {
      if (values.source === values.destination) return 'Choose two different departments.'
      const source = budgetRows.find(({ name }) => name === values.source)
      if (amount > available(source)) return 'Amount exceeds the source budget’s available balance.'
      group = 'approvals'
      entry = { name: values.source + ' → ' + values.destination, category: 'Budget', owner: person, amount, date: snapshotDate,
        priority: 'Normal', status: 'Finance lead', evidence: 'Verified', reason: values.reason }
    }
    if (kind === 'receipts') {
      const linked = linkedRecords.find(({ id }) => id === values.reference)
      const file = values.file
      if (!linked || !file.size || !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) return 'Select a linked record and attach a PDF, JPG or PNG file.'
      const existing = data.receipts.find((receipt) => receipt.reference === linked.id)
      if (existing?.status === 'Verified') return 'This record already has verified evidence.'
      entry = { id: existing?.id || id, name: file.name, reference: linked.id, owner: person, date: snapshotDate,
        category: { 'application/pdf': 'PDF', 'image/jpeg': 'JPG', 'image/png': 'PNG' }[file.type], amount: linked.amount, status: 'Uploaded' }
      setFiles((current) => ({ ...current, [entry.id]: file }))
      updateEvidence(entry)
    }
    if (['approve', 'changes', 'reject'].includes(kind)) {
      const request = data.approvals.find(({ id }) => id === row.id)
      if (!request?.assigned || !pending(request) || request.owner === person || (kind === 'approve' && request.evidence !== 'Verified')) return 'This request is unavailable for this action.'
      const status = { approve: 'Approved', changes: 'Changes requested', reject: 'Rejected' }[kind]
      setData((current) => ({ ...current,
        approvals: current.approvals.map((item) => item.id === row.id ? { ...item, status, reason: values.reason } : item),
        expenses: current.expenses.map((item) => item.id === row.id ? { ...item, status } : item),
      }))
    }
    if (entry && kind !== 'receipts') {
      setData((current) => ({
        ...current, [group]: [{ id, ...entry, local: true }, ...current[group]],
        ...(kind === 'expenses' && { receipts: [{ id: 'DOC-' + id, name: 'No receipt attached', reference: id, owner: person, date: '', category: '', amount, status: 'Missing' }, ...current.receipts] }),
        ...(['expenses', 'payments'].includes(kind) && { approvals: [{
          id, name: entry.description || entry.name, category: kind === 'expenses' ? 'Expense' : 'Payment',
          amount, owner: person, date: entry.date, priority: 'Normal', status: entry.status, evidence: 'Missing',
        }, ...current.approvals] }),
      }))
    }
    sequence.current++
    setNotice(forms[kind][0] + ' · saved for this session.')
    dialog.current.close()
  }
  function updateEvidence(entry) {
    setData((current) => ({
      ...current,
      receipts: current.receipts.some(({ id }) => id === entry.id) ? current.receipts.map((item) => item.id === entry.id ? entry : item) : [entry, ...current.receipts],
      expenses: current.expenses.map((item) => item.id === entry.reference ? { ...item, evidence: entry.status, status: item.status === 'Awaiting receipt' && entry.status === 'Verified' ? 'Finance review' : item.status } : item),
      approvals: current.approvals.map((item) => item.id === entry.reference && pending(item) ? { ...item, evidence: entry.status, status: item.status === 'Awaiting receipt' && entry.status === 'Verified' ? 'Finance review' : item.status } : item),
    }))
  }
  function exportRegister() {
    downloadCsv(view + '.csv', register.fields.map(([, label]) => label), filtered.map((row) => register.fields.map(([key]) => row[key])))
  }
  function exportReport(name, selectedDepartment) {
    const [headers, rows] = reportContent(name, data, ledger, selectedDepartment)
    downloadCsv(name + '.csv', headers, rows)
  }
  const viewReport = (name, selectedDepartment, format = 'PDF') => {
    if (format === 'CSV') exportReport(name, selectedDepartment)
    else setModal({ kind: 'report', name, department: selectedDepartment })
  }
  const overviewMetrics = [
    ['Cash & bank', 'RWF 318.7M', '+RWF 24.2M MTD', 'bank', 'good'], ['Income', 'RWF 286.4M', '+12.6% vs Aug', 'trendingUp', 'good'],
    ['Expenses', 'RWF 173.8M', '61% of budget', 'trendingDown', 'neutral'], ['Receivables', 'RWF 47.8M', 'RWF 7.7M overdue', 'receivables', 'warn'],
    ['Payables due', 'RWF 38.2M', '9 payments', 'calendar', 'warn'],
  ]
  const metricSets = {
    overview: overviewMetrics,
    income: [['September income', 'RWF 286.4M', '12.6% above August'], ['Receivables', 'RWF 47.8M', '18 outstanding invoices'],
      ['Overdue receivables', 'RWF 7.7M', '4 invoices need follow-up'], ['Receipts recorded', '124', 'September snapshot']],
    expenses: [['September expenses', 'RWF 173.8M', '61% of operating budget'], ['Awaiting approval', data.expenses.filter(pending).length, 'Sample expenses'],
      ['Missing receipts', data.expenses.filter(needsReceipt).length, 'Evidence required before posting'], ['Budget remaining', 'RWF 111.1M', 'Before commitments']],
    payments: [['Payables due', 'RWF 38.2M', '9 payments due this week'], ['Receivables', 'RWF 47.8M', 'RWF 7.7M overdue'],
      ['Awaiting approval', 'RWF 18.4M', 'Supplier batch · 4 payments'], ['Scheduled outgoing', 'RWF 12.6M', '3 bank transfers · 02 October']],
    budgets: [['Total allocation', 'RWF 284.9M', 'September operating plan'], ['Actual expenditure', 'RWF 173.8M', '61% of allocation utilized'],
      ['Committed', 'RWF 19.4M', 'Approved orders'], ['Available balance', 'RWF 91.7M', 'After actuals and commitments']],
    receipts: [['Uploaded', uploaded + ' / ' + data.receipts.length, 'Sample evidence'], ['Verified', verified, 'Ready for review or posting'], ['Missing', missing, 'Assigned to record owners'], ['Rejected / unclear', rejected, 'Replacement evidence required']],
    approvals: [['Assigned to Finance', openRequests.length + ' requests', rwf(openRequests.reduce((total, row) => total + row.amount, 0)) + ' requested'],
      ['Due at September close', openRequests.filter((row) => row.date <= snapshotDate).length + ' requests', 'Review before 17:00 CAT'],
      ['Awaiting CFO', openRequests.filter((row) => row.status === 'CFO approval').length + ' batch', '4 payments · RWF 18.4M'],
      ['Evidence ready', openRequests.filter((row) => row.evidence === 'Verified').length + ' / ' + openRequests.length, 'Open requests']],
    reports: [['Income', 'RWF 286.4M', '12.6% above August'], ['Expenses', 'RWF 173.8M', '61% of September budget'],
      ['Operating surplus', 'RWF 112.6M', 'Income less operating expenses'], ['Operating margin', '39.3%', 'September 2026 · Provisional']],
  }
  const creationIcon = view === 'receipts' ? 'upload' : 'userAdd'
  const navCounts = { expenses: data.expenses.filter(pending).length, receipts: missing, approvals: openRequests.length }
  const navLabels = { overview: 'Overview', receipts: 'Receipts', approvals: 'Approvals' }
  const ledgerTable = (rows, compact = false) => <Table label="Transactions" headers={ledgerHeaders} rows={rows.map(([id, date, name, account, amount, status, section, ref]) => [id, [
    <button className="text-button" type="button" onClick={() => show(section, ref)}>{id}</button>, dateLabel(date), name, account,
    (amount < 0 ? '− ' : '+ ') + (compact ? 'RWF ' + millions(Math.abs(amount)) : rwf(Math.abs(amount))), <Tag value={status} />,
  ]])} />
  const budgetUsage = (committed) => budgetRows.slice(0, 4).map((row) => [row.name, usePercent(row, committed),
    usePercent(row, committed) + '% · RWF ' + millions(row.actual + (committed ? row.committed : 0)),
    usePercent(row, committed) >= 80 ? 'warn' : undefined])
  const evidenceUsage = [
    ['Receipts attached', 95, '186 / 195'], ['Verified', 89, '174 / 195'], ['Awaiting upload', 5, '9 documents', 'warn'], ['Rejected / unclear', 2, '3 documents', 'bad'],
  ]

  return <main className="admin-layout sales-layout finance-layout" data-finance-overview={view === 'overview' || undefined}>
    <aside className="admin-sidebar sales-sidebar">
      <Brand href={link('overview')} name="T-Kay Integrated" subtitle="Business Platform · AUCA" />
      <div className="finance-workspace-label"><small>Current workspace</small><strong>Finance Team</strong></div>
      <nav className="admin-nav" aria-label="Finance workspace">
        {Object.entries(financeSections).map(([key, [label, , icon]]) => <a href={link(key)} key={key} aria-current={key === view ? 'page' : undefined}>
          <Icon name={icon} />{titleCase(navLabels[key] || label)}{navCounts[key] > 0 && <strong>{navCounts[key]}</strong>}
        </a>)}
      </nav>
      <div className="admin-sidebar-end"><a className="workspace-profile-link" href={link('settings')}>Profile &amp; Settings</a><WorkspaceLogout />
        <div className="admin-support"><strong>Need assistance?</strong><p>Contact the ERP support desk for help.</p></div></div>
    </aside>
    <div className="sales-main">
      <header className="sales-header admin-top finance-header">
        <div className="store-workspace-search" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setSearch('') }}
          onKeyDown={(event) => { if (event.key === 'Escape') { setSearch(''); searchInput.current.focus() } }}>
          <label className="admin-search"><Icon name="search" /><input ref={searchInput} type="search" aria-label="Search finance records"
            placeholder="Search records, documents, people…" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd aria-hidden="true">⌘ K</kbd></label>
          {searchTerm && <div className="card store-search-results">
            {results.length ? results.map(({ section, row }) => <a key={section + row.id} href={link(section, row.id)}
              onClick={() => { setSearch(''); show(section, row.id) }}><strong>{row.name}</strong><small>{row.id} · {navLabels[section] || financeSections[section][0]}</small></a>)
              : <p role="status">No matching finance records.</p>}
          </div>}
        </div>
        <div className="actions"><span className="button secondary finance-period"><Icon name="calendar" />{period}<Icon name="chevronDown" /></span>
          <AdminButton icon="bell" className="button secondary finance-notifications" aria-label="Notifications" aria-haspopup="dialog" onClick={() => open('notifications')} />
          <a className="finance-profile" href={link('settings')}><span className="finance-avatar">{profile.firstName[0]}{profile.lastName[0]}</span>
            <span>{person}<small>T-Kay Investment Ltd</small></span><Icon name="chevronDown" /></a>
        </div>
      </header>
      <div className="admin-content sales-content finance-content">
        <div className="admin-heading finance-heading"><div><h1>{titleCase(title)}</h1><p>{description}</p></div>
          <div className="actions">
            {view === 'overview' && Object.entries(overviewShortcuts).map(([section, [label, icon]]) =>
              <a key={section} className={'button ' + (section === 'expenses' ? 'primary' : 'secondary')} href={link(section)}>
                <Icon name={icon} />{titleCase(label)}
              </a>)}
            {['income', 'expenses', 'payments', 'receipts'].includes(view) && <AdminButton icon="download" onClick={exportRegister}>{view === 'receipts' ? 'Export Register' : 'Export'}</AdminButton>}
            {view === 'budgets' && <AdminButton icon="arrow" onClick={() => open('reallocate')}>Reallocate</AdminButton>}
            {view === 'approvals' && <AdminButton icon="logs" onClick={() => switchTab(2)}>Approval History</AdminButton>}
            {forms[view] && <AdminButton primary icon={creationIcon} onClick={() => open(view)}>{titleCase(forms[view][0])}</AdminButton>}
            {view === 'reports' && <>
              <AdminButton icon="logs" onClick={() => open('ledger')}>Open General Ledger</AdminButton>
              <AdminButton primary icon="reporting" onClick={() => viewReport(reportType, department, reportFormat)}>Generate Report</AdminButton>
            </>}
          </div>
        </div>
        {notice && <p className="settings-notice" role="status">{notice}</p>}
        {metricSets[view] && <div className="finance-metrics" data-overview={view === 'overview' || undefined}>
          {metricSets[view].map(([label, value, note, icon, tone]) => <article className="card finance-metric" key={label}>
            <div><h2>{titleCase(label)}</h2>{icon && <span><Icon name={icon} /></span>}</div><p>{value}</p><small className={tone ? 'finance-tag' : undefined} data-tone={tone}>{note}</small>
          </article>)}
        </div>}
        {view === 'overview' && <>
          <div className="finance-grid finance-three"><Trend compact />
            <Panel title="Budget Usage" note="September operating plan" action={<a href={link('budgets')}>Manage Budgets ↗</a>}><Usage rows={budgetUsage(false)} /></Panel>
            <Panel title="Approval Queue" note="Payments and expenses requiring action"><ul className="finance-approval-queue">{queue.map((row) => {
              const labels = {
                'PAY-B260930': ['Supplier batch · RWF 18.4M', '4 payments · CFO approval'],
                'EXP-260918': ['Travel expense · RWF 684K', 'Supporting receipt verified'],
                'BR-260930': ['Budget reallocation', 'Sales → Operations · RWF 3.2M'],
              }
              const [label, detail] = labels[row.id] || [row.name, rwf(row.amount) + ' · ' + row.status]
              const expense = row.category === 'Expense'
              return <li key={row.id}><a className="finance-callout" data-queue-tone={expense ? 'info' : 'warn'} href={link('approvals', row.id)}>
                <Icon name={expense ? 'help' : 'clock'} /><div><strong>{titleCase(label)}</strong><p>{detail}</p></div>
              </a></li>
            })}</ul></Panel>
          </div>
          <div className="finance-grid finance-overview-bottom">
            <Panel title="Recent Transactions" note="Posted and pending financial activity" action={<a href={link('reports', 'general-ledger')}>Open General Ledger ↗</a>}>
              {ledgerTable(ledger.slice(0, 4), true)}<div className="finance-foot"><span>Financial records · September close readiness</span><strong>94% reconciled</strong></div>
            </Panel>
            <Panel title="Receipt & Document Status" note="Evidence quality for current records" action={<a href={link('receipts')}>Document Register ↗</a>}>
              <Usage rows={evidenceUsage} /><p className="records-caption">September close is scheduled for 05 October. All unreconciled records are assigned.</p>
            </Panel>
          </div>
        </>}
        {view === 'income' && <div className="finance-grid finance-two"><Trend incomeOnly /><Panel title="Receivables Aging" note="Outstanding customer balances">
          <Summary rows={aging} /><Callout title="Follow-up Required" warning>Akagera Retail · INV-260891 · RWF 2.5M</Callout>
        </Panel></div>}
        {view === 'expenses' && <div className="finance-grid finance-two">
          <Panel title="Spend by Category" note="Actuals against September allocation"><Usage rows={budgetUsage(false).slice(0, 3)} /></Panel>
          <Panel title="Review Priorities"><Callout title="Travel Expense · RWF 684K">EXP-260918 · {data.expenses.find(({ id }) => id === 'EXP-260918').status}</Callout>
            <Summary rows={[[ 'Budget threshold alerts', budgetRows.filter((row) => usePercent(row) >= 80).length + ' departments'],
              ['Open sample expenses', data.expenses.filter(pending).length]]} /></Panel>
        </div>}
        {view === 'payments' && <Callout title="Supplier Batch Is Awaiting CFO Approval" warning>PAY-B260930 · 4 payments · RWF 18.4M. Kivu Industrial payment remains pending until the batch is approved.</Callout>}
        {view === 'budgets' && <div className="finance-grid finance-two">
          <Panel title="Department Utilization" note="Actuals and commitments as a share of allocation"><Usage rows={budgetUsage(true).slice(0, 3)} /></Panel>
          <Panel title="Pending Reallocation"><Callout title="Sales → Operations · RWF 3.2M" warning>BR-260930 · Submitted by Diane Uwase · Awaiting Finance lead review.</Callout>
            <Summary rows={[[ 'Source available', 'RWF 5.2M'], ['Destination available', 'RWF 18.6M']]} /></Panel>
        </div>}
        {view === 'receipts' && <Callout title="September Close Evidence Check" warning>Resolve missing and rejected evidence before 05 October. Verify documents before posting or releasing payment.</Callout>}
        {view === 'approvals' && <Callout title="Prioritize Close-Period Requests">Review evidence and follow the assigned authorization chain. The supplier batch is awaiting CFO authorization.</Callout>}
        {register && <Register key={view} view={view} data={{ ...data, ...(view === 'receipts' && { receipts: displayRows }) }} tab={tab} setTab={switchTab}
          filtered={filtered} filters={filters} setFilters={setFilters} query={query} setQuery={setQuery} show={show} onAction={open} />}
        {view === 'payments' && <div className="finance-grid finance-equal">
          <Panel title="Upcoming Collection"><Summary rows={[[ 'Customer', 'Nyungwe Supplies · INV-260915'], ['Amount / due date', 'RWF 4.76M / 08 October'], ['Collection account', 'BK Bank · 1020']]} /></Panel>
          <Panel title="Payment Controls"><Summary rows={[[ 'Bank cutoff', '15:00 CAT'], ['Dual authorization', 'Required above RWF 5M'], ['Cash & bank available', 'RWF 318.7M']]} /></Panel>
        </div>}
        {view === 'receipts' && <div className="finance-grid finance-equal">
          <Panel title="Verification Checklist"><Summary rows={[[ 'Identity', 'Verify issuer and tax ID'], ['Financial match', 'Verify date, amount and currency'], ['Document integrity', 'Check for duplicate or altered receipts']]} /></Panel>
          <Panel title="Outstanding Evidence Owners"><Summary rows={data.receipts.filter(({ status }) => status === 'Missing').map((row) => [row.reference, row.owner])} /></Panel>
        </div>}
        {view === 'approvals' && <div className="finance-grid finance-equal">
          <Panel title="Approval Policy"><Summary rows={[[ 'Expenses below RWF 1M', 'Department → Finance → Finance lead'], ['Payments above RWF 5M', 'Finance lead → CFO'], ['Cross-department reallocation', 'Owners → Finance lead → CFO']]} /></Panel>
          <Panel title="Your Review Responsibilities"><Summary rows={[[ 'Evidence', 'Confirm receipts and invoice match'], ['Coding', 'Check account, department and budget'], ['Authority', 'Escalate requests beyond your approval limit']]} /></Panel>
        </div>}
        {view === 'reports' && <>
          <div className="finance-grid finance-two"><Trend /><Panel title="September P&amp;L Overview"><Summary rows={profit.slice(0, 4)} />
            <Callout title="Provisional Figures">September close is scheduled for 05 October.</Callout></Panel></div>
          <Reports viewReport={viewReport} exportReport={exportReport} type={reportType} setType={setReportType} department={department} setDepartment={setDepartment} format={reportFormat} setFormat={setReportFormat} />
        </>}
        {view === 'settings' && <AccountSettings identity={identity} profile={profile} onSave={setProfile} />}
      </div>
    </div>
    <dialog ref={dialog} className="admin-action-dialog sales-quotation-dialog finance-dialog" data-report={modal?.kind === 'report' || undefined} aria-labelledby="finance-dialog-title" onClose={() => {
      setModal(null)
      if (['general-ledger', 'profit-and-loss'].includes(selectedId)) window.history.replaceState(null, '', link(view))
      setRoute(getRoute())
    }}>
      {modal && (forms[modal.kind] ? <Editor key={modal.kind} mode={modal.kind} row={modal.row} linkedRecords={linkedRecords} close={() => dialog.current.close()} save={save} />
        : <FinanceDialog modal={modal} data={data} ledger={ledger} table={ledgerTable} close={() => dialog.current.close()}
          show={show} open={open} exportReport={exportReport} updateEvidence={updateEvidence} files={files} />)}
    </dialog>
  </main>
}

function FinanceDialog({ modal, data, ledger, table, close, show, open, exportReport, updateEvidence, files }) {
  const { kind, row, section, name, department } = modal
  const title = kind === 'notifications' ? 'Notifications' : kind === 'ledger' ? 'General ledger' : name || row.name
  const report = kind === 'report' ? reportContent(name, data, ledger, department) : null
  const fieldList = kind === 'detail' ? registers[section].fields.filter(([key]) => row[key] !== undefined) : []
  function downloadEvidence(file) {
    const url = URL.createObjectURL(file)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = file.name
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <div className="finance-dialog-content">
    <header className="user-editor-header"><div><h2 id="finance-dialog-title">{titleCase(title)}</h2><p>{row?.id || period}</p></div><AdminButton aria-label="Close dialog" onClick={close}>✕</AdminButton></header>
    <div className="user-editor-body">
      {kind === 'detail' && <><EventDetails labels={fieldList.map(([, label]) => label)}
        values={fieldList.map(([key, , format]) => format ? format(row[key]) : row[key] || '—')} />
        {row.reason && <p>{row.reason}</p>}
        {section === 'approvals' && pending(row) && !row.assigned && <p className="records-caption">This request is assigned to {row.status === 'CFO approval' ? 'the CFO' : 'the Finance lead'}.</p>}
        {section === 'receipts' && <div className="actions">
          {files[row.id] && <AdminButton icon="download" onClick={() => downloadEvidence(files[row.id])}>Download Attachment</AdminButton>}
          {row.status === 'Uploaded' && <>
            <AdminButton primary onClick={() => { updateEvidence({ ...row, status: 'Verified' }); close() }}>Verify Receipt</AdminButton>
            <AdminButton onClick={() => { updateEvidence({ ...row, status: 'Rejected' }); close() }}>Reject Receipt</AdminButton>
          </>}
          {['Missing', 'Rejected'].includes(row.status) && <AdminButton icon="upload" onClick={() => open('receipts', row)}>Attach Receipt</AdminButton>}
        </div>}
      </>}
      {kind === 'ledger' && <>{table(ledger)}<AdminButton icon="download" onClick={() => exportReport('General ledger')}>Export Posted Entries</AdminButton></>}
      {report && <><Table label={name} headers={report[0]} rows={report[1].map((values, index) => [index, values])} />
        <div className="actions finance-report-actions"><AdminButton icon="download" onClick={() => exportReport(name, department)}>Export CSV</AdminButton>
          <AdminButton primary onClick={() => window.print()}>Print / Save PDF</AdminButton></div></>}
      {kind === 'notifications' && <ul className="sales-followups">{data.approvals.filter(pending).map((request) => <li key={request.id}>
        <button type="button" className="text-button" onClick={() => show('approvals', request.id)}>{request.name}</button><p>{request.status} · {rwf(request.amount)}</p>
      </li>)}</ul>}
    </div>
  </div>
}
