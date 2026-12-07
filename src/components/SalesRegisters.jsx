import { titleCase } from '../utils/titleCase.js'
import { useState } from 'react'
import { AdminButton } from './AdminShell.jsx'
import { salesUrl } from './PageHeader.jsx'
import { Search, Select, Table, EventDetails } from '../pages/AdminRecordsPages.jsx'
import { downloadCsv } from '../utils/downloadCsv.js'
import { inventorySample } from '../pages/salesData.js'

const orderStatuses = ['Draft', 'Awaiting approval', 'Confirmed', 'Picking', 'Dispatched', 'Delivered', 'Cancelled']
const invoiceStatuses = ['Draft', 'Issued', 'Partially paid', 'Paid', 'Overdue', 'Void']
const choices = (items, key) => [...new Set(items.map((item) => item[key]).filter(Boolean))].sort()
const currency = (amount) => new Intl.NumberFormat('en').format(amount)
const date = (value) => value ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value)) : '—'

export function InventoryStockPanels({ item }) {
  const cement = item.sku === 'CEM-042'
  return (
    <div className="sales-overview-bottom">
      <section className="card sales-panel">
        <h2>Stock Availability · {item.sku}</h2>
        <EventDetails labels={['Product', 'Warehouse', 'Availability', 'Reserved for']} values={[
          item.product, cement ? item.warehouse + ' · WH-RW-KGL · Bin A-01' : item.warehouse,
          item.onHand + ' on hand − ' + item.reserved + ' reserved = ' + item.available + ' available',
          cement ? <a className="sales-record-link" href={salesUrl + '#orders/SO-RW-0264'}>SO-RW-0264 · Kigali Builders Ltd · 100 Bags</a> : '—',
        ]} />
      </section>
      <section className="card sales-panel">
        <h2>Incoming Stock &amp; Promise Date</h2>
        <EventDetails labels={['Open purchase order', 'Remaining receipt', 'Available in snapshot', 'Record updated']} values={[
          cement ? 'PO-RW-0186 · Rwanda Steel Ltd' : '—',
          cement ? '120 bags · ETA 26 Oct 2026' : '—',
          item.available + ' ' + item.unit, '25 Oct 2026 · 08:42 CAT',
        ]} />
      </section>
    </div>
  )
}

export function InventoryAvailabilityPage({ item }) {
  const stockMetrics = [
    ['Available to promise', item.available, 'On hand minus reserved'],
    ['On hand', item.onHand, 'Recorded warehouse stock'],
    ['Reserved', item.reserved, 'Allocated to orders'],
    ['Reorder threshold', item.reorder, 'Warehouse replenishment level'],
  ]
  return (
    <>
      <div className="admin-heading sales-intro">
        <div><p>{item.sku} · {item.category} · {item.warehouse}</p><a className="text-button" href={salesUrl + '#inventory'}>Back to Inventory Availability</a></div>
        <strong className="sales-order-status" data-stock-status={item.status}>{item.status}</strong>
      </div>
      <div className="admin-metrics">
        {stockMetrics.map(([label, amount, note]) => (
          <div className="card admin-metric" key={label}><div>{titleCase(label)}</div><strong>{currency(amount)} {item.unit}</strong><small>{note}</small></div>
        ))}
      </div>
      <section className="card sales-panel sales-stock-breakdown">
        <h2>Warehouse Stock Breakdown</h2>
        {item.onHand > 0 ? (
          <>
            <progress value={item.available} max={item.onHand} aria-label="Available share of on-hand stock" />
            <div className="sales-target"><span>{currency(item.available)} {item.unit} available</span><span>{currency(item.reserved)} {item.unit} reserved</span></div>
          </>
        ) : <p className="records-caption">No units on hand at {item.warehouse}.</p>}
      </section>
      <InventoryStockPanels item={item} />
      <div className="sales-information"><strong>Read-only · Sales stock visibility</strong><p>Store Managers handle stock updates and confirm allocations before delivery.</p></div>
    </>
  )
}

export function SalesRegisters({ view, query, setQuery, orders, invoices, customers, orderActions, invoiceActions, selectedInventorySku }) {
  const [status, setStatus] = useState('')
  const [filters, setFilters] = useState({})
  const [page, setPage] = useState(1)
  const isInventory = view === 'inventory'
  const isOrders = view === 'orders'
  const items = isInventory ? inventorySample : isOrders ? orders : invoices
  const customerName = (id) => customers.find((item) => item.id === id)?.name ?? '—'
  const selected = inventorySample.find((item) => item.sku === selectedInventorySku) ?? inventorySample[0]

  const config = isInventory ? [
    ['warehouse', 'Warehouse', 'All warehouses'], ['category', 'Category', 'All categories'], ['status', 'Stock status', 'Stock status'],
  ] : isOrders ? [
    ['warehouse', 'Warehouse', 'All warehouses'], ['date', 'Order date', 'Order date'],
  ] : [
    ['issued', 'Issue date', 'Issue date'], ['due', 'Due date', 'Due date'], ['customerId', 'Customer', 'All customers'],
  ]
  const headers = isInventory ? ['SKU / product', 'Warehouse', 'Category', 'On hand', 'Reserved', 'Available', 'Reorder at', 'Indicator']
    : isOrders ? ['Order', 'Customer', 'Order date', 'Total · RWF', 'Order status', 'Fulfillment', 'Payment']
      : ['Invoice / order', 'Customer', 'Issued / due', 'Total · RWF', 'Balance · RWF', 'Status']
  const cells = (item) => isInventory ? [item.sku + ' · ' + item.product, item.warehouse, item.category, item.onHand, item.reserved, item.available, item.reorder, item.status]
    : isOrders ? [item.id, customerName(item.customerId), date(item.date), currency(item.amount), item.status, item.fulfillment, item.payment]
      : [item.id + ' · ' + item.orderId, customerName(item.customerId), date(item.issued) + ' / ' + date(item.due), currency(item.amount), currency(item.balance), item.status]
  const filtered = items.filter((item) => (!status || item.status === status)
    && Object.entries(filters).every(([key, value]) => !value || item[key] === value)
    && [...cells(item), item.quotationId].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const pageCount = Math.max(1, Math.ceil(filtered.length / 25))
  const currentPage = Math.min(page, pageCount)
  const shown = filtered.slice((currentPage - 1) * 25, currentPage * 25)
  const metrics = isInventory ? [['Available products', '1,256', 'Across Rwanda warehouses'], ['Low-stock SKUs', '22', 'Check ETA with Procurement'], ['Out of stock', '6', '3 affect customer demand'], ['Selected SKU available', selected.available + ' ' + selected.unit, selected.sku + ' · ' + selected.warehouse]]
    : isOrders ? [['Open orders', '18', '23,800,000 RWF committed'], ['Awaiting approval', '3', 'Sales manager review required'], ['Ready to dispatch', '4', 'Warehouse picking in progress'], ['Delivered this month', '24', '96% on-time delivery']]
      : [['Outstanding', '8.6M RWF', '6 open customer invoices'], ['Overdue', '2.95M RWF', '1 invoice · 3 days late'], ['Due in 7 days', '3.66M RWF', 'Kigali Builders · 31 Oct'], ['Paid this month', '34.2M RWF', '18 invoices · Posted by Finance']]

  return (
    <>
      {isInventory && <div className="sales-information"><strong>Read-only · Sales stock visibility</strong><p>View quantities and warehouse availability. Store Managers handle stock updates.</p></div>}
      <div className="admin-metrics">{metrics.map(([label, value, note]) => <div className="card admin-metric" key={label}><div>{titleCase(label)}</div><strong>{value}</strong><small>{note}</small></div>)}</div>
      {!isInventory && <div className="card actions sales-tabs" aria-label="Filter by status">{['', ...(isOrders ? orderStatuses : invoiceStatuses)].map((value) =>
        <button className="user-name" type="button" key={value} aria-pressed={status === value} onClick={() => { setStatus(value); setPage(1) }}>{titleCase(value || 'All')} ({value ? items.filter((item) => item.status === value).length : items.length})</button>)}</div>}
      <div className="admin-filters sales-filters">
        <Search label={isInventory ? 'Search product or SKU' : isOrders ? 'Search order, customer or quotation' : 'Search invoice, customer or order'} value={query} onChange={(value) => { setQuery(value); setPage(1) }} />
        {config.map(([key, label, empty]) => <Select key={key} label={label} empty={empty} values={choices(items, key)} value={filters[key] ?? ''} onChange={(value) => { setFilters((current) => ({ ...current, [key]: value })); setPage(1) }} formatOption={key === 'customerId' ? customerName : ['issued', 'due', 'date'].includes(key) ? date : undefined} />)}
        <AdminButton icon="download" onClick={() => downloadCsv('t-kay-' + view + '.csv', headers, filtered.map(cells))}>Export</AdminButton>
      </div>
      <div className="card sales-panel sales-directory">
        <Table label={isInventory ? 'Inventory availability' : isOrders ? 'Sales orders' : 'Invoices'} headers={isInventory ? headers : [...headers, 'Actions']} rows={shown.map((item) => [item.id ?? item.sku, [
          <a data-row-details className="sales-record-link" href={salesUrl + '#' + view + '/' + (item.id ?? item.sku)}>{cells(item)[0]}</a>,
          ...cells(item).slice(1, isInventory ? -1 : undefined),
          ...(isInventory ? [<span data-stock-status={item.status}>{item.status}</span>] : []),
          ...(isInventory ? [] : [isOrders ? orderActions(item) : invoiceActions(item)]),
        ]])} />
        <div className="admin-pagination"><small>Showing {shown.length} of {filtered.length} records · 25 per page</small><div className="actions">
          <AdminButton disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</AdminButton><small>{currentPage}</small><AdminButton disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next</AdminButton>
        </div></div>
      </div>
      {isInventory ? <InventoryStockPanels item={selected} /> : <div className="sales-information"><strong>{isOrders ? 'Sales, Warehouse and Finance responsibilities' : 'Payments are managed by Finance'}</strong><p>{isOrders ? 'Sales submits orders for approval. Store Managers pick and dispatch confirmed orders. Finance records payments.' : 'Sales can issue invoices, prepare reminders and print copies. Finance updates payment amounts and balances.'}</p></div>}
    </>
  )
}
