import { titleCase } from '../utils/titleCase.js'
import { useEffect, useRef, useState } from 'react'
import AccountSettings from '../components/AccountSettings.jsx'
import { AdminButton, WorkspaceLogout } from '../components/AdminShell.jsx'
import { Brand, executiveUrl } from '../components/PageHeader.jsx'
import Icon from '../components/Icon.jsx'
import { downloadCsv } from '../utils/downloadCsv.js'
import { Search, Table } from './AdminRecordsPages.jsx'
import { cash, dashboards, forecast, health, insights, kpis, orders, purchaseStates, reorder, reports, risks, sampleSchedules, slowStock, statement } from './executiveData.js'
import '../styles/sales.css'
import '../styles/executive.css'

const sections = [
  ['overview', 'Executive overview', 'grid'], ['sales', 'Sales analytics', 'chart'], ['procurement', 'Procurement', 'sales'],
  ['inventory', 'Inventory', 'inventory'], ['finance', 'Financial performance', 'wallet'], ['scorecard', 'KPI scorecard', 'activity'],
  ['reports', 'Reports center', 'reporting'], ['schedule', 'Schedule report', 'calendar'],
]
const link = (view, item) => executiveUrl + '#' + view + (item ? '/' + encodeURIComponent(item) : '')
const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']
const weeks = ['W1', 'W3', 'W5', 'W7', 'W9', 'W12']
const colors = ['#245ee9', '#1384a0', '#7055c5', '#16815d', '#b5791f']
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
const availability = [['Chicago DC', 91], ['Reno DC', 84], ['Atlanta DC', 79], ['Rotterdam DC', 76], ['Singapore DC', 88]]
const ordersHeader = ['PO', 'Supplier', 'Category', 'Value', 'Need-by', 'Status']
const forecastHeader = ['Month', 'Commit · RWF Millions', 'Upside · RWF Millions', 'Target · RWF Millions']
const stockHeader = ['SKU', 'Description', 'Value', 'Age']
const statementHeader = ['Line item', 'Sep Actual · RWF Millions', 'Sep Budget · RWF Millions', 'Variance · RWF Millions', 'YTD Actual · RWF Millions', 'YTD Budget · RWF Millions']
const reportHeader = ['Report', 'Business area', 'Owner', 'Report type']
const executiveIdentity = { role: 'VP, Operations', department: 'Operations', workspace: 'Management / Executive', email: 'maya.chen@aperture.com' }

function Panel({ title, note, action, children }) {
  return <section className="card executive-panel">
    <header><div><h2>{titleCase(title)}</h2>{note && <p>{note}</p>}</div>{action}</header>
    <div className="executive-panel-body">{children}</div>
  </section>
}

function Filter({ label, options, value, onChange }) {
  return <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
    {options.map((option) => <option key={option} value={option}>{titleCase(option)}</option>)}
  </select>
}

function Pill({ children, tone = 'blue' }) {
  return <span className="executive-pill" data-tone={tone}>● {children}</span>
}

function statusTone(status) {
  if (['High', 'At risk', 'Failed'].includes(status)) return 'red'
  if (['Watch', 'Review', 'Medium'].includes(status)) return 'amber'
  if (['On track', 'Resolved', 'Opportunity', 'Active'].includes(status)) return 'green'
  return 'gray'
}

function DataTable({ label, headers, rows }) {
  return <Table label={label} headers={headers} rows={rows.map((row, index) => [index, row])} />
}

function Chart({ values, labels = months, target, comparison }) {
  const line = (series) => {
    const points = series.map((value, index) => [100 * index / (series.length - 1), 100 - value])
    return 'polygon(' + [...points, ...points.slice().reverse().map(([x, y]) => [x, y + 2])]
      .map(([x, y]) => x + '% ' + y + '%').join(', ') + ')'
  }
  return <div className="executive-trend" role="img" aria-label={labels.map((label, index) => label + ' ' + values[index]).join(', ') + (target ? '. Target ' + target : '') + (comparison ? '. Comparison ' + comparison.join(', ') : '')}>
    <div className="executive-trend-plot">
      {target && <span className="executive-target" style={{ top: (100 - target) + '%' }} />}
      <span className="executive-line" style={{ clipPath: line(values) }} />
      {comparison && <span className="executive-line executive-comparison" style={{ clipPath: line(comparison) }} />}
    </div>
    <div className="executive-axis">{labels.map((label) => <span key={label}>{label}</span>)}</div>
  </div>
}

function Bars({ rows, summary }) {
  return <>
    <ul className="executive-bars">{rows.map(([name, value], index) => <li key={name}>
      <div style={{ height: value + '%', background: colors[index] }}><span>{value}</span></div><small>{name}</small>
    </li>)}</ul>
    {summary && <p className="executive-chart-note">{summary}</p>}
  </>
}

function ProgressList({ items }) {
  return <ul className="executive-progress">{items.map(([label, value, detail], index) => <li key={label}>
    <div><span>{label}</span><strong>{detail || value + '%'}</strong></div>
    <progress aria-label={label} value={value} max="100" style={{ accentColor: colors[index % colors.length] }} />
  </li>)}</ul>
}

function Summary({ rows }) {
  return <dl className="executive-summary">{rows.map(([label, value]) => <div key={label}><dt>{titleCase(label)}</dt><dd>{value}</dd></div>)}</dl>
}

function AlertList({ rows }) {
  return <ul className="executive-alerts">{rows.map(([status, title, note]) => <li key={title}>
    <Pill tone={statusTone(status)}>{status}</Pill><div><strong>{titleCase(title)}</strong><p>{note}</p></div>
  </li>)}</ul>
}

function Export({ onClick, label = 'Export' }) {
  return <AdminButton icon="download" onClick={onClick}>{label}</AdminButton>
}

function Dashboard({ view, openAlerts }) {
  const dashboard = dashboards[view]
  const [alternate, setAlternate] = useState(false)
  const [scope, setScope] = useState('')
  const [secondary, setSecondary] = useState('')
  const [trendTitle, trendNote, series, values, target] = dashboard.trend
  const [barTitle, barNote, barRows, summary] = dashboard.bars
  const showBars = view === 'overview' || view === 'sales' ? barRows.filter(([label]) => !scope || label === scope) : barRows
  const selectedOrders = orders.filter((row) => (!scope || row[2] === scope) && (!secondary || row[1] === secondary))
  const matchingCapacity = availability.filter(([label]) => !scope || label === scope)
  const inventoryCategories = barRows.filter(([label]) => !secondary || label === secondary)
  const channels = [['Direct enterprise', 44, '6.6M RWF · 44%'], ['Partner channel', 28, '4.2M RWF · 28%'], ['Digital commerce', 18, '2.7M RWF · 18%'], ['Services', 10, '1.5M RWF · 10%']]
  const customers = [['Helios Systems', '1.42M RWF', '+14%'], ['Meridian Retail', '1.08M RWF', '+9%'], ['Atlas Mobility', '0.94M RWF', '+22%'], ['Nova Health', '0.81M RWF', '−3%'], ['Crestline Group', '0.74M RWF', '+11%']]
  const exportDashboard = () => downloadCsv(view + '.csv', ['Metric', 'Value', 'Change', 'Context'], dashboard.metrics.map((row) => row.slice(0, 4)))
  const reportLink = (label, view, item) => <a href={link(view, item)}>{titleCase(label)}</a>
  const shortAction = (label, alternateLabel) => <button type="button" className="text-button" onClick={() => setAlternate(!alternate)}>{titleCase(alternate ? alternateLabel : label)}</button>
  return <>
    <Heading title={dashboard.title} context={dashboard.context} description={dashboard.description}>
      <span className="executive-period">{dashboard.period}</span>
      {['overview', 'sales'].includes(view) && <Filter label={view === 'overview' ? 'Business Unit' : 'Region'} options={[view === 'overview' ? 'All business units' : 'All regions', ...barRows.map(([label]) => label)]}
        value={scope || (view === 'overview' ? 'All business units' : 'All regions')} onChange={(value) => setScope(value.startsWith('All') ? '' : value)} />}
      {view === 'sales' && <Filter label="Channel" options={['All channels', ...channels.map(([label]) => label)]} value={secondary || 'All channels'} onChange={(value) => setSecondary(value === 'All channels' ? '' : value)} />}
      {view === 'procurement' && <>
        <Filter label="Category" options={['All categories', ...orders.map((row) => row[2])]} value={scope || 'All categories'} onChange={(value) => setScope(value === 'All categories' ? '' : value)} />
        <Filter label="Supplier" options={['All suppliers', ...orders.map((row) => row[1])]} value={secondary || 'All suppliers'} onChange={(value) => setSecondary(value === 'All suppliers' ? '' : value)} />
      </>}
      {view === 'inventory' && <>
        <Filter label="Location" options={['All locations', ...availability.map(([label]) => label)]} value={scope || 'All locations'} onChange={(value) => setScope(value === 'All locations' ? '' : value)} />
        <Filter label="Category" options={['All categories', ...barRows.map(([label]) => label)]} value={secondary || 'All categories'} onChange={(value) => setSecondary(value === 'All categories' ? '' : value)} />
      </>}
      {view === 'finance' && <span className="executive-period">Consolidated · RWF</span>}
      <Export onClick={exportDashboard} />
    </Heading>
    <div className="executive-metrics" style={{ '--metric-count': view === 'overview' ? 4 : dashboard.metrics.length }}>
      {dashboard.metrics.map(([label, value, change, note, tone]) => <article className="card executive-metric" key={label}>
        <div><h2>{titleCase(label)}</h2><strong data-tone={tone || 'green'}>{change}</strong></div><p>{value}</p><small>{note}</small>
      </article>)}
    </div>
    <div className="executive-panels executive-primary-panels">
      <Panel title={trendTitle} note={trendNote} action={view === 'overview' ? reportLink('View forecast', 'sales', 'forecast')
        : view === 'sales' ? shortAction('Monthly view', 'Weekly view') : view === 'procurement' ? shortAction('Compare prior year', 'Hide prior year')
          : view === 'inventory' ? shortAction('Show turns', 'Show value') : shortAction('Quarterly view', 'Monthly view')}>
        <div className="actions"><Pill>{alternate && view === 'inventory' ? 'Turns' : series}</Pill>
          {target && <Pill tone="amber">{view === 'procurement' ? 'Budget' : 'Target'}</Pill>}
          {view === 'finance' && <Pill tone="green">EBITDA</Pill>}
          {alternate && view === 'procurement' && <Pill tone="green">Prior year</Pill>}</div>
        <Chart values={alternate && view === 'inventory' ? [15, 28, 36, 56, 68, 82]
          : alternate && view === 'finance' ? [36, 78] : alternate && view === 'sales' ? [30, 54, 85] : values}
          target={target} comparison={view === 'finance' ? (alternate ? [10, 28] : [10, 14, 17, 24, 28, 36]) : alternate && view === 'procurement' ? [18, 30, 22, 38, 44, 61] : undefined}
          labels={view === 'sales' ? (alternate ? ['Jul', 'Aug', 'Sep'] : weeks) : view === 'finance' && alternate ? ['Q2', 'Q3'] : months} />
      </Panel>
      {view === 'finance' && <Panel title="Actual vs Budget" note="September result · RWF Millions">
        <ProgressList items={[[ 'Revenue', 84, '5.7 RWF / 5.5 RWF'], ['Gross profit', 37, '2.5 RWF / 2.3 RWF'], ['Operating expense', 24, '1.6 RWF / 1.7 RWF'], ['EBITDA', 16, '1.1 RWF / 0.9 RWF']]} />
      </Panel>}
      <Panel title={barTitle} note={barNote}><Bars rows={view === 'inventory' ? inventoryCategories : showBars} summary={scope || secondary ? '' : summary} /></Panel>
      {view === 'overview' && <Panel title="Cash-Flow Snapshot" note="September · RWF Millions"><Summary rows={cash} /></Panel>}
      {view === 'sales' && <Panel title="Pipeline Funnel" note="Weighted coverage · 3.2×">
        <ul className="executive-funnel">{[['Qualified pipeline', 31.8, 100], ['Proposal', 18.4, 88], ['Negotiation', 10.2, 76], ['Commit', 7.4, 62], ['Closed won', 5.8, 48]].map(([label, value, width]) => <li key={label}>
          <strong style={{ width: width + '%' }}>{value}M RWF</strong><small>{label}</small></li>)}</ul>
      </Panel>}
      {view === 'inventory' && <Panel title="Location Capacity" note="Utilization by distribution center"><ProgressList items={matchingCapacity} /></Panel>}
      {view === 'procurement' && <Panel title="Supplier Performance Matrix" note="Quality score × delivery score">
        <div className="executive-matrix" aria-label="Supplier performance">
          {[['B', 'Benchmark supplier', 38, 29], ['V', 'Vela Logistics', 91, 32], ['S', 'Solara Systems', 81, 51], ['N', 'Nexus Components', 58, 66]].map(([initial, label, left, top], index) =>
            <span key={initial} title={label} aria-label={label} style={{ left: left + '%', top: top + '%', background: colors[4 - index] }}>{initial}</span>)}
        </div><div className="executive-axis"><span>Lower performance</span><span>Strategic partners</span></div>
      </Panel>}
    </div>
    {view === 'overview' && <div className="executive-panels executive-secondary-panels">
      <Panel title="Inventory Health" note="Value by health classification"><ProgressList items={health} /></Panel>
      <Panel title="Procurement Status" note="Open purchase orders by state"><DataTable label="Procurement status" headers={['Status', 'POs', 'Value', 'SLA']} rows={purchaseStates} /></Panel>
      <Panel title="Recent Alerts & Insights" note="Prioritized by business impact" action={<button className="text-button" onClick={() => openAlerts('Executive alerts', insights)}>View Alerts</button>}><AlertList rows={insights} /></Panel>
    </div>}
    {view === 'sales' && <div className="executive-panels executive-secondary-panels">
      <Panel title="Channel & Category Mix" note="Share of recognized revenue"><ProgressList items={channels.filter(([label]) => !secondary || label === secondary)} /></Panel>
      <Panel title="Top Customers" note="Quarter-to-date revenue"><DataTable label="Top customers" headers={['Customer', 'Revenue', 'Growth']} rows={customers} /></Panel>
      <div id="executive-forecast"><Panel title="Forecast by Month" note="Manager commit and upside · RWF Millions" action={<button type="button" className="text-button" onClick={() => downloadCsv('forecast.csv', forecastHeader, forecast)}>Export Forecast</button>}>
        <DataTable label="Forecast by month" headers={forecastHeader} rows={forecast} /><p className="executive-callout">Q4 commit is 0.6M RWF below target.</p>
      </Panel></div>
    </div>}
    {view === 'procurement' && <div className="executive-panels executive-wide-left">
      <Panel title="Purchase-Order Status" note="Most recent high-value open orders" action={<button type="button" className="text-button" onClick={() => downloadCsv('open-purchase-orders.csv', ordersHeader, selectedOrders)}>Export Orders</button>}>
        <DataTable label="Open purchase orders" headers={ordersHeader} rows={selectedOrders} />
      </Panel>
      <Panel title="Risk & Exceptions" note="Supplier and purchase-order exceptions" action={<button type="button" className="text-button" onClick={() => openAlerts('Risk & exceptions', risks)}>Open Work Queue</button>}><AlertList rows={risks} /></Panel>
    </div>}
    {view === 'inventory' && <div className="executive-panels executive-secondary-panels">
      <Panel title="Aging Analysis" note="Inventory value by age bucket"><Summary rows={[[ '0–30 days · 48.9%', '7.24M RWF'], ['31–60 days · 25.1%', '3.72M RWF'], ['61–90 days · 12.6%', '1.86M RWF'], ['91–180 days · 8.0%', '1.18M RWF'], ['180+ days · 5.4%', '0.80M RWF']]} /></Panel>
      <Panel title="Reorder Alerts" note="Items projected below safety stock" action={<button type="button" className="text-button" onClick={() => openAlerts('Reorder alerts', reorder)}>Review Alerts</button>}><AlertList rows={reorder} /></Panel>
      <Panel title="Slow-Moving Items" note="Highest working-capital opportunity" action={<button type="button" className="text-button" onClick={() => downloadCsv('slow-moving-items.csv', stockHeader, slowStock)}>Export List</button>}><DataTable label="Slow-moving items" headers={stockHeader} rows={slowStock} /></Panel>
    </div>}
    {view === 'finance' && <div className="executive-panels executive-wide-right">
      <Panel title="Cash-Flow Summary" note="Year-to-date cash movement"><Summary rows={[[ 'Beginning cash', '18.6M RWF'], ...cash.slice(0, 3), ['FX and other', '0.0M RWF'], cash[4]]} /></Panel>
      <Panel title="Financial Statement" note="Consolidated P&L · RWF Millions" action={<button type="button" className="text-button" onClick={() => downloadCsv('financial-statement.csv', statementHeader, statement)}>Export Statement</button>}>
        <DataTable label="Financial statement" headers={statementHeader} rows={statement} />
      </Panel>
    </div>}
  </>
}

function Heading({ title, context, description, children }) {
  return <div className="executive-heading"><div>{context && <small>{titleCase(context)}</small>}<h1>{titleCase(title)}</h1><p>{description}</p></div><div className="actions executive-tools">{children}</div></div>
}

function Scorecard() {
  const [category, setCategory] = useState('Company')
  const [query, setQuery] = useState('')
  const [owner, setOwner] = useState('All owners')
  const [selected, setSelected] = useState('Inventory turns')
  const [showTrend, setShowTrend] = useState(true)
  const filtered = kpis.filter(([name, group, , , , , person]) => (category === 'Company' || category === group) &&
    (owner === 'All owners' || owner === person) && (name + ' ' + group).toLowerCase().includes(query.trim().toLowerCase()))
  const current = filtered.find(([name]) => name === selected) || filtered[0]
  const headers = ['KPI', 'Current', 'Target', 'Variance', 'Status', 'Owner', ...(showTrend ? ['Trend'] : [])]
  return <>
    <Heading title="KPI Scorecard" context="Performance / KPI governance" description="Track strategic outcomes, owners, and performance against target.">
      <Search label="Search KPIs" value={query} onChange={setQuery} />
      <Filter label="Owner" options={['All owners', ...new Set(kpis.map((row) => row[6]))]} value={owner} onChange={setOwner} />
      <Export onClick={() => downloadCsv('kpi-scorecard.csv', headers, filtered.map(([name, , ...values]) => [name, ...values.slice(0, showTrend ? 6 : 5)]))} />
    </Heading>
    <div className="executive-score-tools">
      <div className="executive-tabs actions" aria-label="KPI category">
        {['Company', 'Financial', 'Customer', 'Operations', 'People'].map((name) => <button type="button" key={name} aria-pressed={name === category} onClick={() => setCategory(name)}>{titleCase(name)}</button>)}
      </div>
      <div className="actions">{['On track', 'At risk', 'Watch'].map((status) => <Pill key={status} tone={statusTone(status)}>{filtered.filter((row) => row[5] === status).length} {status.toLowerCase()}</Pill>)}</div>
    </div>
    <div className="executive-panels executive-wide-left">
      <Panel title={category + ' scorecard'} note={'September 2026 · ' + filtered.length + ' KPIs'} action={<button type="button" className="text-button" onClick={() => setShowTrend(!showTrend)}>{showTrend ? 'Hide Trend Column' : 'Show Trend Column'}</button>}>
        <Table label="KPI scorecard" headers={headers} rows={filtered.map(([name, group, value, target, variance, status, person, trend]) => [name, [
          <button type="button" data-row-details className="text-button executive-record" aria-pressed={current?.[0] === name} onClick={() => setSelected(name)}>{titleCase(name)}<small>{group}</small></button>,
          value, target, variance, <Pill tone={statusTone(status)}>{status}</Pill>, person, ...(showTrend ? [trend] : []),
        ], current?.[0] === name])} />
      </Panel>
      {current && <Panel title={current[0]} note={current[1] + ' · Owned by ' + current[6]}>
        <div className="executive-current" data-tone={statusTone(current[5])}><small>Current</small><strong>{current[2]}</strong><Pill tone={statusTone(current[5])}>{current[5]}</Pill><p>Target {current[3]} · Variance {current[4]}</p></div>
        {current[0] === 'Inventory turns' && <>
          <h3>Historical Trend</h3><Chart values={[90, 79, 66, 53, 40, 28]} target={36} />
          <h3>Contributing Factors</h3><Summary rows={[[ 'Excess finished goods', '−0.18×'], ['Lower September COGS', '−0.09×'], ['Raw material reduction', '+0.07×']]} />
          <p className="executive-callout executive-neutral"><strong>Definition</strong><br />Annualized cost of goods sold divided by average inventory value.</p>
        </>}
      </Panel>}
    </div>
  </>
}

function ReportCenter({ schedules, saved, setSaved }) {
  const [query, setQuery] = useState('')
  const [area, setArea] = useState('All business areas')
  const [type, setType] = useState('All report types')
  const [catalogPage, setCatalogPage] = useState(1)
  const [onlySaved, setOnlySaved] = useState(false)
  const filtered = reports.filter(([name, group, owner, kind]) => (area === 'All business areas' || area === group) &&
    (type === 'All report types' || type === kind) && [name, owner, group].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const pageSize = 4
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const page = Math.min(catalogPage, pageCount)
  const reportStart = (page - 1) * pageSize
  const visibleReports = filtered.slice(reportStart, reportStart + pageSize)
  const exportReport = (report) => downloadCsv(report[0] + ' - Dashboard Summary.csv', ['Metric', 'Value', 'Change', 'Context'], dashboards[report[4]].metrics.map((row) => row.slice(0, 4)))
  const exportCatalog = () => downloadCsv('report-catalog.csv', reportHeader, filtered.map((row) => row.slice(0, 4)))
  const reportRows = (onlySaved ? filtered.filter(([name]) => saved.includes(name)) : filtered.filter((row) => !row[5]))
  return <>
    <Heading title="Reports Center" context="Reports / Catalog" description="Find, export, and configure reports across business functions.">
      <a className="button primary" href={link('schedule')}><Icon name="calendar" />New Schedule</a><Export onClick={exportCatalog} />
    </Heading>
    <div className="executive-score-tools"><Search label="Search by report name, owner, or business area" value={query} onChange={(value) => { setQuery(value); setCatalogPage(1) }} />
      <div className="actions executive-tools">
        <Filter label="Business Area" options={['All business areas', ...new Set(reports.map((row) => row[1]))]} value={area} onChange={(value) => { setArea(value); setCatalogPage(1) }} />
        <Filter label="Report Type" options={['All report types', ...new Set(reports.map((row) => row[3]))]} value={type} onChange={(value) => { setType(value); setCatalogPage(1) }} />
      </div>
    </div>
    <div className="executive-score-tools"><h2>Report Catalog</h2><span>{filtered.length ? `Showing ${reportStart + 1}–${reportStart + visibleReports.length} of ${filtered.length} reports` : '0 reports'}</span></div>
    {!filtered.length && <p role="status">No reports match these filters.</p>}
    <div className="executive-panels executive-catalog">
      {visibleReports.map((report) => {
        const [name, group, , kind, view, description] = report
        const icon = sections.find(([key]) => key === view)[2]
        return <article className="card executive-report" key={name}>
          <div className="executive-score-tools"><span className="executive-report-icon"><Icon name={icon} /></span><Pill>{group}</Pill></div>
          <h3>{titleCase(name)}</h3><p>{description || kind}</p>
          <div className="actions executive-report-actions"><a href={link(view)}><Icon name="eye" />Open Dashboard</a><button className="text-button" onClick={() => exportReport(report)}><Icon name="download" />Export Summary</button>
            <button className="text-button" aria-pressed={saved.includes(name)} onClick={() => setSaved((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])}><Icon name={saved.includes(name) ? 'saved' : 'save'} />{saved.includes(name) ? 'Saved' : 'Save'}</button>
          </div>
        </article>
      })}
    </div>
    {pageCount > 1 && <div className="admin-pagination">
      <span>Page {page} of {pageCount}</span>
      <div className="actions">
        <AdminButton disabled={page === 1} onClick={() => setCatalogPage(page - 1)}>Previous</AdminButton>
        <AdminButton disabled={page === pageCount} onClick={() => setCatalogPage(page + 1)}>Next</AdminButton>
      </div>
    </div>}
    <div className="executive-panels executive-wide-left">
      <Panel title="Recent & Saved Reports" note="Open the dashboard, export its summary, or schedule a report">
        <div className="executive-tabs actions"><button type="button" aria-pressed={!onlySaved} onClick={() => setOnlySaved(false)}>Recent</button>
          <button type="button" aria-pressed={onlySaved} onClick={() => setOnlySaved(true)}>Saved · {saved.length}</button></div>
        <DataTable label="Recent and saved reports" headers={['Report', 'Business area', 'Owner', 'Actions']} rows={reportRows.map((report) => [
          <a data-row-details className="sales-record-link" aria-label={'Open dashboard for ' + report[0]} href={link(report[4])}>{titleCase(report[0])}</a>, report[1], report[2], <div className="actions executive-report-actions"><button className="text-button" onClick={() => exportReport(report)}><Icon name="download" />Export Summary</button><a href={link('schedule', report[0])}><Icon name="calendar" />Schedule</a></div>,
        ])} />
      </Panel>
      <Panel title="Scheduled Reports" note={schedules.filter(({ status }) => status === 'Active').length + ' active in the sample'} action={<a href={link('schedule')}>New Schedule</a>}>
        <ul className="executive-schedule-list">{schedules.map((schedule, index) => <li key={schedule.name + index}>
          <div className="executive-score-tools"><strong>{schedule.name}</strong><Pill tone={statusTone(schedule.status)}>{schedule.status}</Pill></div>
          <p>{[schedule.frequency, schedule.day, schedule.time, schedule.timezone].filter(Boolean).join(' · ')}</p><small>{schedule.format}</small>
        </li>)}</ul>
      </Panel>
    </div>
  </>
}

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function firstDelivery({ timezone, frequency, day, time }) {
  const localParts = new Intl.DateTimeFormat('sv-SE', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date())
  const [date, localTime] = localParts.split(' ')
  const candidate = new Date(date + 'T00:00:00Z')
  for (let offset = 0; offset <= 31; offset++) {
    const weekday = candidate.getUTCDay()
    const matches = frequency === 'Daily' || (frequency === 'Weekdays' && weekday >= 1 && weekday <= 5)
      || (frequency === 'Weekly' && days[weekday] === day) || (frequency === 'Monthly' && candidate.getUTCDate() === Number(day))
    if (matches && (offset || time > localTime)) return dateFormat.format(candidate)
    candidate.setUTCDate(candidate.getUTCDate() + 1)
  }
  return 'Choose a delivery time'
}

function Schedule({ initialReport, onSave, owner }) {
  const [form, setForm] = useState({
    name: initialReport || 'Monday executive performance brief', report: initialReport || 'Executive performance pack',
    unit: 'Consolidated enterprise', period: 'Previous completed week', filters: 'Region: All · Currency: RWF',
    recipients: '', format: 'PDF', frequency: 'Weekly', day: 'Monday', time: '07:00', timezone: 'America/New_York', message: '',
  })
  const recipients = form.recipients.split(',').map((value) => value.trim()).filter(Boolean)
  const ready = !!form.name.trim() && recipients.length > 0 && !!form.time
  const first = form.time ? firstDelivery(form) : 'Choose a delivery time'
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const field = (name, label, options, type = 'text') => <label className="setting-field">{label}
    {options ? <Filter label={label} options={options} value={form[name]} onChange={(value) => update(name, value)} />
      : <input type={type} value={form[name]} onChange={(event) => update(name, event.target.value)} required={label.endsWith('*')} />}
  </label>
  return <>
    <Heading title="Schedule Report" context="Reports / Schedule report" description="Configure a recurring report delivery and review its settings.">
      <Export label="Export settings" onClick={() => downloadCsv('schedule-settings.csv', ['Setting', 'Value'], Object.entries(form))} />
    </Heading>
    <form className="executive-panels executive-wide-left executive-schedule-form" onSubmit={(event) => {
      event.preventDefault()
      if (ready) onSave({ ...form, first, status: 'Saved locally' })
    }}>
      <div className="executive-stack">
        <Panel title="Report Details" note="Choose the report and organizational scope.">
          <div className="executive-fields">{field('name', 'Report name *')}{field('report', 'Report type *', reports.map(([name]) => name))}</div>
          <div className="executive-fields">{field('unit', 'Business unit *', ['Consolidated enterprise', ...dashboards.overview.bars[2].map(([name]) => name)])}
            {field('period', 'Reporting period *', ['Previous completed week', 'Previous month', 'Quarter to date', 'Year to date'])}
            {field('filters', 'Additional filters', ['Region: All · Currency: RWF', 'Region: NA · Currency: RWF', 'Region: EMEA · Currency: RWF', 'Region: APAC · Currency: RWF'])}
          </div>
        </Panel>
        <Panel title="Recipients & Format" note="Choose who receives the report and its file format.">
          <label className="setting-field">Recipients *<input type="email" multiple required placeholder="Work email addresses, separated by commas" value={form.recipients} onChange={(event) => update('recipients', event.target.value)} /></label>
          <fieldset className="executive-format"><legend>File Format *</legend><div className="actions">
            {['PDF', 'Excel (.xlsx)', 'PDF + Excel'].map((format) => <label className="button secondary" key={format}><input type="radio" name="format" checked={form.format === format} onChange={() => update('format', format)} />{format}</label>)}
          </div></fieldset>
        </Panel>
        <Panel title="Delivery Schedule" note="Set the cadence in the recipient team's time zone.">
          <div className="executive-fields">
            <label className="setting-field">Delivery Frequency *<Filter label="Delivery Frequency" options={['Weekly', 'Daily', 'Weekdays', 'Monthly']} value={form.frequency} onChange={(frequency) => setForm({ ...form, frequency, day: frequency === 'Weekly' ? 'Monday' : frequency === 'Monthly' ? '1' : '' })} /></label>
            {form.frequency === 'Weekly' && field('day', 'Day *', days)}
            {form.frequency === 'Monthly' && field('day', 'Day of month *', Array.from({ length: 28 }, (_, i) => String(i + 1)))}
            {field('time', 'Time *', null, 'time')}
            {field('timezone', 'Time zone *', ['America/New_York', 'Africa/Kigali', 'Europe/London', 'UTC'])}
          </div>
          <p className="executive-callout executive-blue">First delivery preview · <strong>{first} at {form.time} · {form.timezone}</strong></p>
        </Panel>
        <Panel title="Message" note="Optional note for report recipients."><label className="setting-field">Message to Recipients
          <textarea rows="3" value={form.message} onChange={(event) => update('message', event.target.value)} /></label></Panel>
      </div>
      <div className="executive-stack">
        <Panel title="Schedule Summary" note="Review before saving">
          <div className="executive-current" data-tone="gray"><small>{titleCase(form.report)}</small><h3>{form.name || 'Untitled Report'}</h3><p>{form.unit} · {form.period}</p></div>
          <Summary rows={[[ 'Delivery', [form.frequency, form.day, form.time].filter(Boolean).join(' · ')], ['Recipients', recipients.length],
            ['First run', first], ['Owner', owner], ['File format', form.format]]} />
          <p className="executive-callout executive-blue">{ready ? 'Ready to save' : 'Complete the required fields'}</p>
        </Panel>
        <p className="executive-callout"><strong>Local schedule</strong><br />This workspace saves configurations in this browser. Email delivery requires a scheduling service.</p>
        <div className="actions"><a className="button secondary" href={link('reports')}>Cancel</a><button type="submit" className="button primary"><Icon name="calendar" />Schedule Report</button></div>
      </div>
    </form>
  </>
}

function readLocal(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return Array.isArray(value) ? value : fallback
  } catch {
    return fallback
  }
}

export default function ExecutiveWorkspace() {
  const [route, setRoute] = useState(() => window.location.hash.slice(1) || 'overview')
  const [segment, item] = route.split('/')
  const view = [...sections.map(([id]) => id), 'settings'].includes(segment) ? segment : 'overview'
  const [profile, setProfile] = useState({ firstName: 'Maya', lastName: 'Chen' })
  const [schedules, setSchedules] = useState(() => readLocal('tkay-executive-schedules', sampleSchedules))
  const [saved, setSaved] = useState(() => readLocal('tkay-executive-saved-reports', []))
  const [notice, setNotice] = useState('')
  const [alertPanel, setAlertPanel] = useState({ title: 'Executive Alerts', rows: insights })
  const alerts = useRef(null)
  const owner = profile.firstName + ' ' + profile.lastName

  useEffect(() => {
    const navigate = () => setRoute(window.location.hash.slice(1) || 'overview')
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    document.title = titleCase(dashboards[view]?.title || sections.find(([key]) => key === view)?.[1] || 'Profile & settings') + ' | T-Kay Investment Ltd'
    if (view === 'sales' && item === 'forecast') document.getElementById('executive-forecast')?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [view, item])
  useEffect(() => {
    try {
      localStorage.setItem('tkay-executive-saved-reports', JSON.stringify(saved))
    } catch {
      setNotice('Saved reports are available for this session.')
    }
  }, [saved])

  function openAlerts(title, rows) {
    setAlertPanel({ title, rows })
    alerts.current.showModal()
  }

  function saveSchedule(schedule) {
    const next = [...schedules, schedule]
    try {
      localStorage.setItem('tkay-executive-schedules', JSON.stringify(next))
    } catch {
      setNotice('This browser could not save the schedule.')
      return
    }
    setSchedules(next)
    setNotice('Report schedule saved in this browser.')
    window.location.hash = 'reports'
  }

  return <main className="admin-layout sales-layout executive-layout" data-view={view}>
    <aside className="admin-sidebar sales-sidebar executive-sidebar">
      <Brand href={link('overview')} />
      <div className="admin-workspace-label"><small>Current workspace</small><strong>Management team</strong></div>
      <nav className="admin-nav" aria-label="Management workspace"><small>Workspace</small>
        {sections.map(([id, title, icon]) => <a key={id} href={link(id)} aria-current={view === id ? 'page' : undefined}><Icon name={icon} />{titleCase(title)}</a>)}
      </nav>
      <div className="admin-sidebar-end">
        <a className="workspace-profile-link" href={link('settings')} aria-current={view === 'settings' ? 'page' : undefined}>Profile &amp; Settings</a>
        <WorkspaceLogout />
        <div className="admin-support"><strong>Need assistance?</strong><p>Contact the ERP support desk for help.</p></div>
      </div>
    </aside>
    <div className="sales-main">
      <header className="sales-header admin-top executive-header"><div className="actions"><strong>T-Kay Investment Ltd</strong><Pill tone="green">Sample Data · RWF</Pill></div>
        <div className="actions"><span className="executive-snapshot"><small>Reporting snapshot</small><strong>September 2026</strong></span>
          <AdminButton icon="bell" aria-label="Notifications" aria-haspopup="dialog" onClick={() => openAlerts('Executive alerts', insights)} />
          <a className="executive-profile" href={link('settings')}><span className="executive-avatar">{profile.firstName[0]}{profile.lastName[0]}</span><span>{owner}<small>VP, Operations</small></span></a>
        </div>
      </header>
      <div className="admin-content executive-content">
        {notice && ['reports', 'schedule'].includes(view) && <p className="settings-notice" role="status">{notice}</p>}
        {dashboards[view] && <Dashboard key={view} view={view} openAlerts={openAlerts} />}
        {view === 'scorecard' && <Scorecard />}
        {view === 'reports' && <ReportCenter schedules={schedules} saved={saved} setSaved={setSaved} />}
        {view === 'schedule' && <Schedule key={route} initialReport={reports.find(([name]) => encodeURIComponent(name) === item)?.[0]} onSave={saveSchedule} owner={owner} />}
        {view === 'settings' && <><Heading title="Profile & Settings" /><AccountSettings identity={executiveIdentity} profile={profile} onSave={setProfile} /></>}
      </div>
    </div>
    <dialog ref={alerts} className="admin-action-dialog compact" aria-labelledby="executive-alert-title">
      <header className="user-editor-header"><h2 id="executive-alert-title">{titleCase(alertPanel.title)}</h2><AdminButton onClick={() => alerts.current.close()} aria-label="Close alerts">✕</AdminButton></header>
      <div className="user-editor-body"><AlertList rows={alertPanel.rows} /></div>
    </dialog>
  </main>
}
