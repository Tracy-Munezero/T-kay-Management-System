import { titleCase } from '../utils/titleCase.js'
import { Fragment, useEffect, useRef, useState } from 'react'
import AccountSettings from '../components/AccountSettings.jsx'
import AdminActionForm from '../components/AdminActionForm.jsx'
import { AdminButton, WorkspaceLogout } from '../components/AdminShell.jsx'
import Icon from '../components/Icon.jsx'
import { Brand, storeUrl } from '../components/PageHeader.jsx'
import WorkspaceActions from '../components/WorkspaceActions.jsx'
import { downloadCsv } from '../utils/downloadCsv.js'
import { EventDetails, Search, Select, Table } from './AdminRecordsPages.jsx'
import { manager, movementTypes, storeCounts, storeDispatches, storeLocations, storeMovements, storeProducts, storeReceipts } from './storeData.js'
import '../styles/sales.css'

const sections = [
  ['overview', 'Overview', 'grid', 'Review warehouse workload and stock health.'],
  ['inventory', 'Products & Inventory', 'inventory', 'Maintain product records and track physical, reserved and available quantities.'],
  ['movements', 'Stock movements', 'analytics', 'Review receipts, issues, transfers and stock adjustments in the movement journal.'],
  ['fulfillment', 'Receiving & dispatch', 'sales', 'Verify actual quantities received and dispatch picked stock.'],
  ['warehouses', 'Warehouses', 'inventory', 'Monitor storage capacity, zones and manager assignments.'],
  ['counts', 'Cycle counts & adjustments', 'logs', 'Schedule counts, investigate variances and submit adjustments for approval.'],
]
const identity = { role: 'Store Manager', department: 'Warehouse Operations', workspace: 'Kigali Main', email: 'claudine.uwase@example.com' }
const number = (value) => new Intl.NumberFormat('en').format(value)
const date = (value) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Kigali', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
const link = (section, id) => storeUrl + '#' + section + (id ? '/' + id : '')
const routeFromHash = () => window.location.hash.slice(1) || 'overview'
const sum = (lines, key) => lines.reduce((total, line) => total + line[key], 0)
const signed = (value) => value > 0 ? '+' + value : String(value)
const stockStatus = (item) => item.available <= 0 ? 'Out of stock' : item.available < item.reorder ? 'Low stock' : 'In stock'
const receiptStatus = (item) => sum(item.lines, 'received') === sum(item.lines, 'ordered') ? 'Received' : sum(item.lines, 'received') > 0 ? 'Partially received' : item.late ? 'Late' : 'Sent'
const dispatchStatus = (item) => sum(item.lines, 'dispatched') === sum(item.lines, 'ordered') ? 'Dispatched' : sum(item.lines, 'dispatched') > 0 ? 'Partially dispatched' : sum(item.lines, 'picked') === sum(item.lines, 'ordered') ? 'Ready to dispatch' : sum(item.lines, 'picked') > 0 ? 'Picking' : 'Confirmed'

function Panel({ title, note, children }) {
  return <section className="card sales-panel"><h2>{titleCase(title)}</h2>{note && <p className="records-caption">{note}</p>}{children}</section>
}

function WarehouseDetails({ warehouse, products, receipts, dispatches, movements, onOpen }) {
  const { name, capacity, occupied, zones } = warehouse
  const stock = products.filter((item) => item.warehouse === name)
  const receiving = receipts.filter((item) => item.warehouse === name && receiptStatus(item) !== 'Received')
  const shipping = dispatches.filter((item) => item.warehouse === name && dispatchStatus(item) !== 'Dispatched')
  const recent = movements.filter((item) => item.source === name || item.destination === name)
  const references = [...new Set(recent.map(({ reference }) => reference))].slice(0, 3)
  const percent = Math.round(100 * occupied / capacity)
  const stockChange = sum(stock, 'onHand') - sum(storeProducts.filter((item) => item.warehouse === name), 'onHand')
  const metrics = [
    ['Stock value', (warehouse.value / 1000000) + 'M RWF', number(warehouse.units + stockChange) + ' units on hand · October valuation'],
    ['Occupancy', percent + '%', occupied + ' / ' + capacity + ' pallet positions'],
    ['Open receiving tasks', receiving.length, receiving[0] ? receiving[0].id + ' · ' + date(receiving[0].date) : 'No open receipts'],
    ['Dispatch tasks', shipping.length, 'Open sales orders'],
  ]
  const tasks = [
    ...receiving.map((item) => [item, 'Receive', sum(item.lines, 'ordered') - sum(item.lines, 'received'), receiptStatus(item)]),
    ...shipping.flatMap((item) => {
      const pendingPick = sum(item.lines, 'ordered') - sum(item.lines, 'picked')
      return [
        ...(pendingPick ? [[item, 'Pick', pendingPick, dispatchStatus(item)]] : []),
        [item, 'Dispatch', sum(item.lines, 'ordered') - sum(item.lines, 'dispatched'), dispatchStatus(item)],
      ]
    }),
  ]
  const locationDetails = [
    ['Address', warehouse.address || warehouse.location],
    ['Manager', warehouse.manager],
    ...(warehouse.contact ? [['Contact', warehouse.contact], ['Working hours', warehouse.hours]] : []),
    ['Locations', zones.length + ' zones · ' + zones.reduce((total, zone) => total + zone[3], 0) + ' bins' + (warehouse.docks ? ' · ' + warehouse.docks + ' receiving docks' : '')],
  ]

  return <>
    <div className="admin-metrics">{metrics.map(([label, value, note]) => <div className="card admin-metric" key={label}>
      <div>{titleCase(label)}</div><strong>{value}</strong><small>{note}</small>
    </div>)}</div>
    <div className="sales-dashboard-grid store-warehouse-grid">
      <div>
        <Panel title="Locations, Bins & Item Stock"><Table label="Stock by bin"
          headers={['Zone / bin', 'Product / SKU', 'On hand', 'Reserved', 'Available', 'Capacity']}
          rows={stock.map((item) => {
            const zoneId = item.bin.split('-')[0]
            const zone = zones.find(([label]) => label.startsWith('Zone ' + zoneId + ' ·'))
            const utilization = warehouse.binOccupancy?.[item.bin] ?? (zone ? Math.round(100 * zone[1] / zone[2]) : null)
            return [item.id, [zoneId + ' · ' + item.bin, <a className="sales-record-link" href={link('inventory', item.id)}>{item.sku} · {item.product}</a>,
            item.onHand + ' ' + item.unit, item.reserved, item.available, utilization == null ? '—' : utilization + '%']]
          })} /></Panel>
        <Panel title="Receiving & Dispatch Tasks"><Table label="Warehouse tasks"
          headers={['Task / reference', 'Quantity', 'Scheduled', 'Assigned to', 'Status']}
          rows={tasks.map(([item, task, quantity, status]) => [task + item.id, [
            <a className="sales-record-link" href={link('fulfillment', item.id)}>{titleCase(task)} · {item.id}</a>,
            number(quantity) + ' units', date(item.date) + (item.time ? ' · ' + item.time : ''), item.assignee || '—', status,
          ]])} /></Panel>
      </div>
      <div>
        <Panel title="Location Details"><EventDetails labels={locationDetails.map(([label]) => label)} values={locationDetails.map(([, value]) => value)} /></Panel>
        <Panel title="Recent Movement History">
          {references.length ? <ul className="sales-followups">{references.map((reference) => {
            const entries = recent.filter((item) => item.reference === reference)
            const [first] = entries
            return <li key={reference}>
              <a className="text-button" href={link('movements', first.id)}>● {reference} · {first.status}</a>
              <p>{date(first.date)} · {first.time} · {entries.map((item) => signed(item.quantity) + ' ' + item.sku).join(' + ')}
                {first.type === 'Transfer' && ' · ' + first.source + ' → ' + first.destination}</p>
            </li>
          })}</ul> : <p className="records-caption">No movements recorded for this warehouse.</p>}
        </Panel>
        <Panel title="Capacity Health">
          <div className="store-occupancy"><div className="sales-target"><span>Pallet positions occupied</span><strong>{percent}%</strong></div>
            <progress aria-label="Pallet positions occupied" value={occupied} max={capacity} />
            <p className="records-caption">{capacity - occupied} pallet positions available</p>
          </div>
        </Panel>
      </div>
    </div>
    <div className="actions">
      <AdminButton primary disabled={!receiving.length} onClick={() => onOpen('receive', receiving[0])}>Record Receipt</AdminButton>
      <a className="button secondary" href={link('fulfillment', 'dispatches')}>Open Dispatch Queue</a>
      <AdminButton onClick={() => onOpen('schedule')}>Schedule Count</AdminButton>
    </div>
  </>
}

function StoreSearch({ entries, route }) {
  const [term, setTerm] = useState('')
  const root = useRef(null)
  const input = useRef(null)
  const normalized = term.trim().toLowerCase()
  const matches = normalized ? entries.filter(({ label, context }) => (label + ' ' + context).toLowerCase().includes(normalized)).slice(0, 8) : []

  useEffect(() => { setTerm('') }, [route])
  useEffect(() => {
    function shortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        event.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  return <div className="store-workspace-search" ref={root} onBlur={(event) => {
    if (!root.current.contains(event.relatedTarget)) setTerm('')
  }} onKeyDown={(event) => {
    if (event.key === 'Escape') { setTerm(''); input.current.focus() }
  }}>
    <label className="admin-search">
      <Icon name="search" />
      <input type="search" ref={input} aria-label="Search workspace" aria-controls={normalized ? 'store-search-results' : undefined}
        placeholder="Search workspace…" value={term} onChange={(event) => setTerm(event.target.value)} />
      <kbd aria-hidden="true">⌘ K</kbd>
    </label>
    {normalized && <div className="card store-search-results" id="store-search-results">
      {matches.length ? matches.map(({ label, context, url }) => <a key={url} href={url} onClick={() => setTerm('')}><strong>{label}</strong><small>{context}</small></a>)
        : <p className="records-caption" role="status">No workspace results.</p>}
    </div>}
  </div>
}

function Occupancy({ warehouse, zones }) {
  const entries = zones ? warehouse.zones : [[warehouse.name, warehouse.occupied, warehouse.capacity, null]]
  return entries.map(([name, occupied, capacity, bins]) => <div key={name} className="store-occupancy">
    <div className="sales-target"><span>{name}</span><strong>{Math.round(occupied / capacity * 100)}%</strong></div>
    <progress value={occupied} max={capacity} aria-label={name + ' pallet occupancy'} />
    <p className="records-caption">{bins != null ? bins + ' bins · ' : ''}{occupied} of {capacity} pallet positions{!zones && ' · ' + warehouse.manager}</p>
  </div>)
}

function MovementChart() {
  const points = [[140, 95], [180, 120], [130, 90], [205, 145], [160, 110], [245, 175], [180, 125]]
  return <Panel title="Stock Movement · Last 7 Days" note="Units · Receipts / issues">
    <ol className="sales-chart store-chart" aria-label="Daily receipts and issues, 19 to 25 October">
      {points.map(([receipt, issue], index) => <li key={index} aria-label={(19 + index) + ' October: ' + receipt + ' receipts, ' + issue + ' issues'}>
        <span className="store-chart-bar" style={{ height: receipt / 2.8 + '%' }} title={receipt + ' received'} />
        <span className="store-chart-bar store-chart-issue" style={{ height: issue / 2.8 + '%' }} title={issue + ' issued'} />
        <small>{19 + index} Oct</small>
      </li>)}
    </ol>
    <p className="records-caption">Receipts 1,240 units · Issues 860 units · Net change +380</p>
  </Panel>
}

function ProductPanels({ item, onUpdate }) {
  const location = storeLocations.find(({ name }) => name === item.warehouse)
  return <div className="sales-overview-bottom">
    <Panel title={'Product record · ' + item.sku}>
      <EventDetails labels={['Product', 'Base unit', 'Barcode', 'Warehouse / bin', 'Stock']} values={[
        item.product, item.unit, item.barcode || '—', item.warehouse + ' · ' + item.bin,
        item.onHand + ' on hand · ' + item.reserved + ' reserved · ' + item.available + ' available',
      ]} />
    </Panel>
    <Panel title="Update Inventory Record">
      <form key={item.id + item.reorder + item.bin} className="store-form" onSubmit={(event) => {
        event.preventDefault()
        onUpdate(item.id, Object.fromEntries(new FormData(event.currentTarget)))
      }}>
        <div className="user-field-pair sales-customer-fields">
          <label className="setting-field">Reorder Point *<input name="reorder" type="number" min="0" step="1" required defaultValue={item.reorder} /></label>
          <label className="setting-field">Default Bin *<select name="bin" defaultValue={item.bin} required>{location.bins.map((bin) => <option key={bin}>{bin}</option>)}</select></label>
        </div>
        <div className="actions"><AdminButton primary type="submit">Update Record</AdminButton><a className="button" href={link('movements', item.sku)}>View Stock Ledger</a></div>
      </form>
      <p className="sales-information">Record a stock movement to change physical quantities.</p>
    </Panel>
  </div>
}

function MovementEditor({ products, draft, movementId, actor, onClose, onSave, onDraft }) {
  const [type, setType] = useState(draft?.type || 'Transfer')
  const [productId, setProductId] = useState(draft?.productId || products[0].id)
  const item = products.find(({ id }) => id === productId) || products[0]
  const [quantity, setQuantity] = useState(draft?.quantity ?? '')
  const [destination, setDestination] = useState(draft?.destination || storeLocations.find(({ name }) => name !== item.warehouse).name)
  const [error, setError] = useState('')
  const outbound = type === 'Transfer' || type === 'Issue'
  const hasSource = type !== 'Receipt'
  const showDestination = type === 'Transfer' || type === 'Receipt'
  const transferDestination = storeLocations.find(({ name }) => name === destination && name !== item.warehouse)
    || storeLocations.find(({ name }) => name !== item.warehouse)
  const destinationWarehouse = type === 'Receipt' ? storeLocations.find(({ name }) => name === item.warehouse) : transferDestination
  const stockFits = Number(quantity) > 0 && Number(quantity) <= item.available
  const warehouseField = (label) => <label className="setting-field">{label} Warehouse *
    <select value={item.id} onChange={(event) => setProductId(event.target.value)}>
      {products.filter(({ sku }) => sku === item.sku).map(({ id, warehouse }) => <option key={id} value={id}>{warehouse} · {storeLocations.find(({ name }) => name === warehouse).id}</option>)}
    </select>
  </label>

  return <AdminActionForm id="store-dialog-title" title="Record Stock Movement" description={movementId + ' · Store Manager · ' + actor}
    label={'Submit ' + type.toLowerCase()} note="* Required fields" onClose={onClose} onDraft={(form) => onDraft({ ...Object.fromEntries(new FormData(form)) })}
    onSubmit={(event) => {
      event.preventDefault()
      const fields = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, value.trim()]))
      setError(onSave(fields) ?? '')
    }}>
    <input type="hidden" name="type" value={type} />
    <div className="card actions sales-tabs" role="group" aria-label="Movement type">
      {['Transfer', 'Receipt', 'Issue', 'Adjustment'].map((name) => <button className="text-button" key={name} type="button" aria-pressed={type === name}
        onClick={() => { setType(name); setError('') }}>{titleCase(name)}</button>)}
    </div>
    <div className="user-field-pair sales-customer-fields store-movement-fields">
      <label className="setting-field">Product / SKU *<select name="productId" value={item.id} onChange={(event) => setProductId(event.target.value)}>
        {products.map(({ id, sku, product }) => <option key={id} value={id}>{sku} · {product}</option>)}
      </select></label>
      <label className="setting-field">{type === 'Adjustment' ? 'Quantity change' : 'Quantity'} · {item.unit} *
        <input name="quantity" type="number" min={type === 'Adjustment' ? -item.available : 1} max={outbound ? item.available : undefined}
          step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} required />
        {outbound && <small>Positive quantity. Maximum available is {item.available}.</small>}
      </label>
      {hasSource && <>{warehouseField('Source')}<label className="setting-field">Source Bin *
        <select name="sourceBin" key={item.id} defaultValue={item.bin}>
          <option>{item.bin}</option>
        </select>
      </label></>}
      {showDestination && <>{type === 'Receipt' ? warehouseField('Destination') : <label className="setting-field">Destination Warehouse *
        <select name="destination" value={destinationWarehouse.name} required onChange={(event) => setDestination(event.target.value)}>
          <option value="" disabled>Select a Warehouse</option>
          {storeLocations.filter(({ name }) => name !== item.warehouse).map(({ id, name }) => <option key={id} value={name}>{name} · {id}</option>)}
        </select>
      </label>}
        <label className="setting-field">Destination Bin *
          <select key={type + destinationWarehouse.name} name="destinationBin" defaultValue={draft?.destinationBin || (type === 'Receipt' ? item.bin : destinationWarehouse.bins[0])} required>
            {destinationWarehouse.bins.map((bin) => <option key={bin}>{bin}</option>)}
          </select>
          {type === 'Transfer' && <small>Choose a different destination warehouse.</small>}
        </label>
      </>}
    </div>
    {outbound && <div className={quantity && !stockFits ? 'procurement-delivery-note' : 'sales-information'} aria-live="polite">
      <strong>{stockFits ? 'Stock validation · ' + quantity + ' ≤ ' + item.available + ' available' : 'Stock validation · ' + item.available + ' available'}</strong>
      <p>Source has {item.onHand} on hand and {item.reserved} reserved. {stockFits && 'Projected availability after ' + type.toLowerCase() + ': ' + (item.available - Number(quantity)) + ' ' + item.unit + '.'}</p>
    </div>}
    <div className="user-field-pair sales-customer-fields store-movement-fields">
      <label className="setting-field">{type === 'Adjustment' ? 'Count reference' : 'Reference'} *<input name="reference" defaultValue={draft?.reference} required /></label>
      <label className="setting-field">Movement Date *<input name="timestamp" type="datetime-local" defaultValue={draft?.timestamp || today() + 'T' + new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kigali', hour: '2-digit', minute: '2-digit' }).format(new Date())} required /><small>Central Africa Time</small></label>
    </div>
    <label className="setting-field store-movement-reason">Reason *<input name="reason" defaultValue={draft?.reason} required /><small>A reason and reference are required for the audit trail.</small></label>
    <div className="procurement-delivery-note"><strong>Fields adapt to movement type</strong><p>Transfers use a source and destination. Receipts use a destination. Issues use a source. Adjustments require a count reference and approval before posting.</p></div>
    {error && <p className="user-form-error" role="alert">{error}</p>}
  </AdminActionForm>
}

function ReceiptEditor({ receipts, initialId, drafts, receiptReference, stockAt, onClose, onSave, onDraft }) {
  const openOrders = receipts.filter((order) => receiptStatus(order) !== 'Received')
  const [receiptId, setReceiptId] = useState(openOrders.find(({ id }) => id === initialId)?.id || openOrders.find(({ id }) => drafts[id])?.id || openOrders[0]?.id || '')
  const order = openOrders.find(({ id }) => id === receiptId)
  const draft = drafts[receiptId]
  const [quantities, setQuantities] = useState(() => order?.lines.map((_, index) => draft?.['line' + index] ?? '') || [])
  const [error, setError] = useState('')
  const warehouse = storeLocations.find(({ name }) => name === order?.warehouse)
  const lines = order?.lines.map((line, index) => {
    const stock = stockAt(line.sku, order.warehouse)
    const remaining = line.ordered - line.received
    const quantity = Number(quantities[index])
    const unit = { 'STL-012': 'pcs', 'ELC-025': 'rolls' }[line.sku] || stock?.unit || 'units'
    return { ...line, stock, remaining, quantity, unit }
  }) || []
  const valid = lines.every(({ quantity, remaining }) => Number.isSafeInteger(quantity) && quantity >= 0 && quantity <= remaining)
  const incoming = lines.filter(({ quantity }) => quantity > 0)
  const partial = lines.some(({ quantity, remaining }) => quantity < remaining)
  const percentage = order ? Math.round(100 * (sum(lines, 'received') + sum(lines, 'quantity')) / sum(lines, 'ordered')) : 0

  return <AdminActionForm id="store-dialog-title" title="Receive Purchase Order"
    description={order ? [order.id, order.supplier, receiptStatus(order) === 'Partially received' ? 'Partial delivery' : receiptStatus(order), order.warehouse].join(' · ') : 'Receiving & dispatch'}
    label="Confirm Receipt" note="* Required fields" onClose={onClose}
    onDraft={order ? (form) => onDraft(Object.fromEntries(new FormData(form))) : undefined}
    onSubmit={(event) => {
      event.preventDefault()
      const fields = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, value.trim()]))
      setError(onSave(fields) ?? '')
    }}>
    <div key={receiptId} className="store-receipt-fields">
      <div className="store-receipt-heading store-movement-fields">
        <label className="setting-field">PO Reference *<select name="receiptId" value={receiptId} required onChange={(event) => {
          const id = event.target.value
          setReceiptId(id)
          setQuantities(openOrders.find((order) => order.id === id).lines.map((_, index) => drafts[id]?.['line' + index] ?? ''))
          setError('')
        }}>
          {!order && <option value="">No Open Purchase Orders</option>}
          {openOrders.map(({ id }) => <option key={id}>{id}</option>)}
        </select></label>
        {order && <>
          <label className="setting-field">Receipt Date *<input name="timestamp" type="datetime-local" defaultValue={draft?.timestamp || today() + 'T' + new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kigali', hour: '2-digit', minute: '2-digit' }).format(new Date())} required /><small>Central Africa Time</small></label>
          <label className="setting-field">Supplier Delivery Note *<input name="deliveryNote" defaultValue={draft?.deliveryNote} required /></label>
        </>}
      </div>
      {order && <>
        {order.lastReceipt && <div className="sales-information"><strong>Previously received · {order.lastReceipt.reference}</strong>
          <p>Last receipt on {date(order.lastReceipt.date)}. Enter only quantities arriving in this shipment.</p>
        </div>}
        <div className="card store-receipt-table"><Table label="Purchase order items" headers={['Item / SKU', 'Ordered', 'Previously received', 'Remaining']}
          rows={lines.map(({ sku, stock, ordered, received, remaining, unit }) => [sku, [sku + (stock ? ' · ' + stock.product : ''), ordered + ' ' + unit, received + ' ' + unit, remaining + ' ' + unit]])} /></div>
        <div className="user-field-pair sales-customer-fields store-movement-fields">
          {lines.map(({ sku, stock, remaining, unit }, index) => <Fragment key={sku}>
            <label className="setting-field">Now Received · {sku} *
              <input name={'line' + index} type="number" min="0" max={remaining} step="1" value={quantities[index]}
                onChange={(event) => setQuantities((current) => current.map((value, position) => position === index ? event.target.value : value))} />
              <small>0–{remaining} {unit} allowed.</small>
            </label>
            <label className="setting-field">Destination Bin · {sku} *
              <select name={'bin' + index} defaultValue={draft?.['bin' + index] || stock?.bin} required>
                {warehouse.bins.map((bin) => <option key={bin} value={bin}>{warehouse.name} · {bin}</option>)}
              </select>
            </label>
          </Fragment>)}
        </div>
        <label className="setting-field store-movement-reason">Discrepancy note<input name="reason" defaultValue={draft?.reason} required={valid && incoming.length > 0 && partial} />
          <small>Required for short, damaged or excess deliveries. Partial receipts keep remaining quantities open.</small>
        </label>
        <div className="sales-information" aria-live="polite"><strong>Receipt preview · {receiptReference}</strong>
          <p>{!valid ? 'Enter quantities within the remaining amounts.' : !incoming.length ? 'Enter quantities to preview inventory changes.'
            : order.id + ' becomes ' + (partial ? 'Partially received' : 'Received') + ' (' + percentage + '%). ' + incoming.map(({ stock, sku, quantity, unit }) =>
              'Adds ' + quantity + ' ' + unit + ' of ' + sku + (stock ? ' (' + (stock.onHand + quantity) + ' on hand / ' + (stock.available + quantity) + ' available)' : '')).join('. ') + '.'}</p>
        </div>
      </>}
      {error && <p className="user-form-error" role="alert">{error}</p>}
    </div>
  </AdminActionForm>
}

function StoreEditor({ editor, products, onClose, onSave }) {
  const { kind, item } = editor
  const [error, setError] = useState('')
  const productOptions = products.map(({ id, sku, product, warehouse }) => <option value={id} key={id}>{sku} · {product} · {warehouse}</option>)
  const lineKey = kind === 'pick' ? 'picked' : kind === 'dispatch' ? 'dispatched' : 'received'
  const lines = item?.lines
  return <AdminActionForm id="store-dialog-title" title={editor.title} description="Store Manager · Warehouse operations"
    label={editor.label} note="* Required fields" onClose={onClose} onSubmit={(event) => {
      event.preventDefault()
      const fields = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))
      setError(onSave(fields) ?? '')
    }}>
    {kind === 'schedule' && <div className="user-field-pair sales-customer-fields">
      <label className="setting-field">Stock Record *<select name="productId" required defaultValue=""><option value="" disabled>Select a Product and Warehouse</option>{productOptions}</select></label>
      <label className="setting-field">Count Date *<input name="date" type="date" min={today()} required /></label>
      <label className="setting-field">Assigned User *<select name="actor"><option>{manager}</option><option>Olivier Niyigena</option><option>Jean Paul Niyonzima</option></select></label>
    </div>}
    {lines && <div className="user-field-pair sales-customer-fields">
      {lines.map((line, index) => {
        const max = kind === 'pick' ? line.ordered - line.picked : kind === 'dispatch' ? line.picked - line.dispatched : line.ordered - line.received
        return <label className="setting-field" key={line.sku}>{line.sku} · {kind === 'pick' ? 'Pick now' : kind === 'dispatch' ? 'Dispatch now' : 'Receive now'}
          <input name={'line' + index} type="number" min="0" max={max} step="1" defaultValue="0" required />
          <small>{line[lineKey]} recorded · {max} remaining for this action</small>
        </label>
      })}
    </div>}
    {lines && kind !== 'pick' && <label className="setting-field">Notes / Discrepancy Reason<input name="reason" placeholder="Required for a partial receipt or dispatch" /></label>}
    {error && <p className="user-form-error" role="alert">{error}</p>}
  </AdminActionForm>
}

function CountDetail({ item, product, onSave }) {
  const [counted, setCounted] = useState(item.counted ?? '')
  const editable = ['Scheduled', 'Draft'].includes(item.status)
  return <div className="sales-dashboard-grid">
    <div><Panel title={item.adjustment ?? item.id} note={item.id + ' · ' + product.sku + ' · ' + product.bin}>
      <form className="store-form" onSubmit={(event) => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        onSave(item, { counted: Number(counted), reason: fields.get('reason').trim(), evidence: fields.get('evidence') },
          event.nativeEvent.submitter?.value === 'submit')
      }}>
        <div className="sales-invoice-dates sales-customer-fields">
          <label className="setting-field">Expected Quantity<input readOnly value={item.expected + ' ' + product.unit} /></label>
          <label className="setting-field">Counted Quantity<input type="number" min="0" step="1" required readOnly={!editable} value={counted} onChange={(event) => setCounted(event.target.value)} /></label>
          <label className="setting-field">Variance<input readOnly value={counted === '' ? '—' : signed(Number(counted) - item.expected) + ' ' + product.unit} /></label>
        </div>
        <label className="setting-field">Variance Reason<input name="reason" required={counted !== '' && Number(counted) !== item.expected} readOnly={!editable} defaultValue={item.reason} /></label>
        {editable && <label className="setting-field">Attach Evidence<input name="evidence" type="file" accept="image/*,.pdf" /></label>}
        {item.evidence && <small>Evidence · {item.evidence.name}</small>}
        {editable && <div className="actions"><AdminButton type="submit">Save Draft</AdminButton><AdminButton type="submit" primary value="submit">Submit for Approval</AdminButton></div>}
      </form>
    </Panel></div>
    <div><Panel title="Approval History"><EventDetails labels={['Assigned to', 'Count date', 'Current state', 'Review']} values={[item.actor, date(item.date), item.status, item.status === 'Approved' ? 'Posted adjustment' : 'Operations review']} /></Panel>
      <p className="sales-information">Only approved adjustments change available stock.</p></div>
  </div>
}

export default function StoreWorkspace() {
  const [route, setRoute] = useState(routeFromHash)
  const [segment, id, actionMode] = route.split('/')
  const [view, title, , description] = segment === 'settings' ? ['settings', 'Account settings'] : sections.find(([key]) => key === segment) ?? sections[0]
  const [profile, setProfile] = useState({ firstName: 'Claudine', lastName: 'Uwase' })
  const [products, setProducts] = useState(storeProducts)
  const [movements, setMovements] = useState(storeMovements)
  const [receipts, setReceipts] = useState(storeReceipts)
  const [dispatches, setDispatches] = useState(storeDispatches)
  const [counts, setCounts] = useState(storeCounts)
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({})
  const [tab, setTab] = useState(() => route === 'fulfillment/dispatches' ? 'dispatches' : '')
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState('')
  const [editor, setEditor] = useState(null)
  const [receiptDrafts, setReceiptDrafts] = useState({})
  const [movementDraft, setMovementDraft] = useState(null)
  const dialog = useRef(null)
  const notificationsDialog = useRef(null)
  const counters = useRef({ movement: 419, count: 41, adjustment: 45, receipt: 95 })
  const productFor = (productId) => products.find((item) => item.id === productId)
  const stockAt = (sku, warehouse) => products.find((item) => item.sku === sku && item.warehouse === warehouse)
  const productDetail = view === 'inventory' && productFor(id)
  const movementDetail = view === 'movements' && movements.find((item) => item.id === id)
  const warehouseDetail = view === 'warehouses' && storeLocations.find((item) => item.id === id)
  const countDetail = view === 'counts' && counts.find((item) => item.id === id)
  const receiptDetail = view === 'fulfillment' && receipts.find((item) => item.id === id)
  const dispatchDetail = view === 'fulfillment' && dispatches.find((item) => item.id === id)
  const detail = productDetail || movementDetail || warehouseDetail || countDetail || receiptDetail || dispatchDetail
  const heading = productDetail?.product || (warehouseDetail && warehouseDetail.name + ' warehouse') || detail?.id || (view === 'overview' ? 'Store Manager dashboard' : title)

  useEffect(() => {
    function navigate() {
      const nextRoute = routeFromHash()
      setRoute(nextRoute)
      setQuery(''); setFilters({}); setTab(nextRoute === 'fulfillment/dispatches' ? 'dispatches' : ''); setPage(1); setNotice('')
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => { document.title = titleCase(heading) + ' | T-Kay Investment Ltd' }, [heading])
  useEffect(() => { if (editor && !dialog.current.open) dialog.current.showModal() }, [editor])
  useEffect(() => {
    if (productDetail && actionMode === 'update') document.querySelector('.store-form input[name="reorder"]')?.focus()
  }, [productDetail, actionMode])

  function open(kind, item) {
    const titles = { movement: 'Record stock movement', schedule: 'Schedule cycle count', receive: 'Receive purchase order', pick: 'Record picked quantities', dispatch: 'Record dispatch' }
    const labels = { movement: 'Save movement', schedule: 'Schedule count', receive: 'Post receipt', pick: 'Save pick', dispatch: 'Post dispatch' }
    setEditor({ kind, item, title: titles[kind], label: labels[kind] })
  }
  function addMovements(entries) {
    const now = new Date()
    const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kigali', hour: '2-digit', minute: '2-digit' }).format(now)
    const recorded = entries.map((entry) => ({
      id: 'MOV-RW-' + String(counters.current.movement++).padStart(4, '0'), date: today(), time, actor: profile.firstName + ' ' + profile.lastName, ...entry,
    }))
    setMovements((current) => [...recorded, ...current])
  }
  function applyStock(changes) {
    setProducts((current) => current.map((item) => {
      const change = changes.find((entry) => entry.id === item.id)
      if (!change) return item
      const onHand = item.onHand + change.quantity
      const reserved = item.reserved - (change.reserved ?? 0)
      return { ...item, onHand, reserved, available: onHand - reserved }
    }))
  }
  function saveMovement(fields) {
    const item = productFor(fields.productId)
    const quantity = Number(fields.quantity)
    if (!item || !Number.isSafeInteger(quantity) || quantity === 0 || !fields.reason || !fields.reference) return 'Enter a valid quantity, reference and reason.'
    if (fields.type === 'Transfer' && (!fields.destination || fields.destination === item.warehouse)) return 'Choose a different destination warehouse.'
    if (fields.type !== 'Adjustment' && quantity < 1) return 'Enter a positive quantity.'
    if (fields.type === 'Adjustment' && !counts.some(({ id, productId }) => id === fields.reference && productId === item.id)) return 'Enter a cycle count reference for this stock record.'
    const [date, time] = fields.timestamp.split('T')
    const pending = ['Transfer', 'Adjustment'].includes(fields.type)
    if ((fields.type === 'Issue' || fields.type === 'Transfer') && quantity > item.available) return 'The quantity exceeds available stock.'
    if (fields.type === 'Adjustment' && quantity < -item.available) return 'The adjustment would reduce stock below reserved quantities.'
    const delta = fields.type === 'Issue' ? -quantity : quantity
    if (!pending) applyStock([{ id: item.id, quantity: delta }])
    addMovements([{
      sku: item.sku, type: fields.type, quantity: delta, date, time, sourceBin: fields.sourceBin, destinationBin: fields.destinationBin, status: pending ? 'Pending approval' : 'Posted',
      reference: fields.reference, reason: fields.reason, source: fields.type === 'Receipt' ? 'Supplier' : item.warehouse,
      destination: fields.destination || (fields.type === 'Receipt' ? item.warehouse : fields.type === 'Issue' ? 'Dispatch' : 'Adjustment'),
    }])
    setMovementDraft(null)
    setNotice(pending ? 'Movement submitted for approval. Stock changes when it is posted.' : 'Stock movement posted.')
  }
  function saveFulfillment(fields, kind, item) {
    const order = kind === 'receive' ? receipts.find(({ id }) => id === fields.receiptId) : dispatches.find(({ id }) => id === item?.id)
    if (!order) return 'Select an open order.'
    const receiving = kind === 'receive'
    const [receiptDate, receiptTime] = (fields.timestamp || '').split('T')
    const warehouse = storeLocations.find(({ name }) => name === order.warehouse)
    if (receiving && (!receiptDate || !receiptTime || !fields.deliveryNote || order.lines.some((_, index) => !warehouse?.bins.includes(fields['bin' + index])))) {
      return 'Enter the receipt date, supplier delivery note and destination bins.'
    }
    const key = kind === 'receive' ? 'received' : kind === 'dispatch' ? 'dispatched' : 'picked'
    const quantities = order.lines.map((line, index) => Number(fields['line' + index] ?? 0))
    const limits = order.lines.map((line) => (kind === 'dispatch' ? line.picked : line.ordered) - line[key])
    if (!quantities.some((quantity) => quantity > 0) || quantities.some((quantity, index) => !Number.isSafeInteger(quantity) || quantity < 0 || quantity > limits[index])) return 'Enter a valid quantity within the remaining units.'
    if (kind !== 'pick' && quantities.some((quantity, index) => quantity < order.lines[index].ordered - order.lines[index][key]) && !fields.reason) return 'Enter a reason for the partial receipt or dispatch.'
    const affected = order.lines.map((line, index) => ({ line, index, quantity: quantities[index], stock: stockAt(line.sku, order.warehouse) })).filter(({ quantity }) => quantity)
    if (kind !== 'pick' && affected.some(({ stock, quantity }) => !stock || (kind === 'dispatch' && quantity > stock.onHand))) return 'Verify the warehouse stock records before posting.'
    const lines = order.lines.map((line, index) => ({ ...line, [key]: line[key] + quantities[index] }))
    const update = kind === 'receive' ? setReceipts : setDispatches
    const reference = receiving ? 'GRN-RW-' + String(counters.current.receipt++).padStart(4, '0') : order.id
    const lastReceipt = receiving ? { reference, date: receiptDate } : undefined
    update((current) => current.map((row) => row.id === order.id ? { ...row, lines, reason: fields.reason || row.reason, ...(receiving && { lastReceipt }) } : row))
    if (kind !== 'pick') {
      applyStock(affected.map(({ stock, quantity }) => ({
        id: stock.id, quantity: receiving ? quantity : -quantity, reserved: receiving ? 0 : Math.min(stock.reserved, quantity),
      })))
      addMovements(affected.map(({ line, index, quantity }) => ({
        sku: line.sku, quantity: receiving ? quantity : -quantity, type: receiving ? 'Receipt' : 'Issue', reference,
        source: receiving ? order.supplier : order.warehouse, destination: receiving ? order.warehouse : order.customer,
        reason: fields.reason || order.id, status: 'Posted',
        ...(receiving && { date: receiptDate, time: receiptTime, deliveryNote: fields.deliveryNote, destinationBin: fields['bin' + index] }),
      })))
    }
    if (receiving) setReceiptDrafts(({ [order.id]: saved, ...remaining }) => remaining)
    setNotice(kind === 'receive' ? 'Receipt posted to inventory.' : kind === 'dispatch' ? 'Dispatch posted to inventory.' : 'Picked quantities updated.')
  }
  function saveEditor(fields) {
    const { kind, item } = editor
    let error
    if (kind === 'movement') error = saveMovement(fields)
    else if (kind === 'schedule') {
      const product = productFor(fields.productId)
      if (!product || !fields.date || fields.date < today()) return 'Choose a product and a valid count date.'
      const entry = { ...fields, id: 'CC-RW-' + String(counters.current.count++).padStart(4, '0'), expected: product.onHand, status: 'Scheduled' }
      setCounts((current) => [entry, ...current])
      setNotice('Cycle count scheduled.')
    } else error = saveFulfillment(fields, kind, item)
    if (error) return error
    dialog.current.close()
  }
  function updateProduct(id, fields) {
    const reorder = Number(fields.reorder)
    const product = productFor(id)
    if (!Number.isSafeInteger(reorder) || reorder < 0 || !storeLocations.find(({ name }) => name === product.warehouse)?.bins.includes(fields.bin)) return
    setProducts((current) => current.map((item) => item.id === id ? { ...item, reorder, bin: fields.bin } : item))
    setNotice('Inventory record updated.')
  }
  function saveCount(item, fields, submit) {
    if (!['Scheduled', 'Draft'].includes(item.status) || !Number.isSafeInteger(fields.counted) || fields.counted < 0) return
    if (fields.counted !== item.expected && !fields.reason) return setNotice('Enter a reason for the variance.')
    const adjustment = item.adjustment ?? (fields.counted !== item.expected ? 'ADJ-RW-' + String(counters.current.adjustment++).padStart(4, '0') : undefined)
    const status = submit ? fields.counted === item.expected ? 'Completed' : 'Submitted' : 'Draft'
    setCounts((current) => current.map((row) => row.id === item.id ? {
      ...row, counted: fields.counted, reason: fields.reason, evidence: fields.evidence?.size ? fields.evidence : row.evidence,
      adjustment, status,
    } : row))
    setNotice(status === 'Submitted' ? 'Adjustment submitted for Operations review.' : status === 'Completed' ? 'Count completed with no variance.' : 'Count saved as draft.')
  }

  const inventoryCells = (item) => [item.sku + ' · ' + item.product, item.warehouse, item.category, item.onHand, item.reserved, item.available, item.reorder, stockStatus(item)]
  const movementCells = (item) => [item.id + ' · ' + date(item.date) + ' · ' + item.time, item.type + ' · ' + item.sku, item.reference, item.source + ' → ' + item.destination, signed(item.quantity), item.actor + ' · ' + item.reason, item.status]
  const warehouseCells = (item) => [item.name + ' · ' + item.id, item.location, item.manager, item.occupied + ' / ' + item.capacity + ' · ' + Math.round(item.occupied / item.capacity * 100) + '%', number(item.units), number(item.value), item.tasks + ' open']
  const countCells = (item) => {
    const product = productFor(item.productId)
    return [item.adjustment ? item.id + ' · ' + item.adjustment : item.id, product.sku + ' · ' + product.bin, item.expected + ' ' + product.unit,
    item.counted == null ? '—' : item.counted + ' ' + product.unit, item.counted == null ? '—' : signed(item.counted - item.expected) + ' ' + product.unit, item.actor, item.status]
  }
  const receiptCells = (item) => [item.id + ' · ' + item.supplier, sum(item.lines, 'ordered'), sum(item.lines, 'received'), sum(item.lines, 'ordered') - sum(item.lines, 'received'), date(item.date) + (item.time ? ' · ' + item.time : ''), receiptStatus(item)]
  const dispatchCells = (item) => [item.id + ' · ' + item.customer, sum(item.lines, 'ordered'), sum(item.lines, 'picked') + ' / ' + sum(item.lines, 'ordered'), sum(item.lines, 'dispatched'), date(item.date), dispatchStatus(item)]
  const registers = {
    inventory: { items: products, cells: inventoryCells, headers: ['SKU / product', 'Warehouse', 'Category', 'On hand', 'Reserved', 'Available', 'Reorder at', 'Indicator'], filters: ['warehouse', 'category', 'status'], search: 'Search product, SKU or barcode' },
    movements: { items: movements, cells: movementCells, headers: ['Movement / timestamp', 'Type / product', 'Reference', 'Source → destination', 'Quantity', 'Actor / reason', 'Approval'], filters: ['warehouse', 'date', 'status'], search: 'Search SKU, movement or reference', tabs: movementTypes, tabField: 'type' },
    warehouses: { items: storeLocations, cells: warehouseCells, headers: ['Warehouse / code', 'Location', 'Manager', 'Capacity', 'Stock units', 'Value · RWF', 'Tasks'], filters: ['location'], search: 'Search warehouse, zone or manager' },
    counts: { items: counts, cells: countCells, headers: ['Count / adjustment', 'Product / bin', 'Expected', 'Counted', 'Variance', 'Responsible user', 'State'], filters: ['warehouse', 'actor', 'date'], search: 'Search count, SKU or adjustment', tabs: ['Scheduled', 'Draft', 'Submitted', 'Approved', 'Completed'], tabField: 'status' },
    receipts: { items: receipts, cells: receiptCells, headers: ['PO / supplier', 'Ordered', 'Previously received', 'Remaining', 'Expected', 'Status'], filters: ['warehouse', 'date'], search: 'Search PO, order or shipment' },
    dispatches: { items: dispatches, cells: dispatchCells, headers: ['Sales order / customer', 'Ordered', 'Picked', 'Dispatched', 'Delivery', 'Status'], filters: ['warehouse', 'date'], search: 'Search PO, order or shipment' },
  }
  const register = registers[view === 'fulfillment' ? tab || 'receipts' : view]
  const valuesFor = (item, key) => view === 'counts' && key === 'warehouse' ? [productFor(item.productId).warehouse]
    : view === 'inventory' && key === 'status' ? [stockStatus(item)]
      : view === 'movements' && key === 'warehouse' ? [item.source, item.destination].filter((name) => storeLocations.some((location) => location.name === name))
        : [item[key]]
  const rows = register?.items.filter((item) =>
    (!register.tabField || !tab || item[register.tabField] === tab)
    && (!id || view !== 'movements' || movementDetail || item.sku === id)
    && Object.entries(filters).every(([key, value]) => !value || valuesFor(item, key).includes(value))
    && [...register.cells(item), item.barcode, item.zones?.map(([name]) => name).join(' ')].join(' ').toLowerCase().includes(query.trim().toLowerCase())) ?? []
  const pages = Math.max(1, Math.ceil(rows.length / 25))
  const currentPage = Math.min(page, pages)
  const visibleRows = rows.slice((currentPage - 1) * 25, currentPage * 25)
  const [selectedWarehouse] = storeLocations
  const stockDelta = sum(products, 'onHand') - sum(storeProducts, 'onHand')
  const alertDelta = products.filter((item) => stockStatus(item) !== 'In stock').length - storeProducts.filter((item) => stockStatus(item) !== 'In stock').length
  const modules = {
    overview: [['Stock valuation', '128.4M RWF', 'October snapshot · Kigali Main and Huye Depot'], ['Units on hand', number(18640 + stockDelta), '1,284 active SKUs'], ['Low-stock SKUs', 22 + alertDelta, 'Includes out-of-stock products'], ['Pending warehouse tasks', '17', 'October snapshot · receipts, transfers and dispatches']],
    inventory: [['Active SKUs', '1,284', 'Across 6 product categories'], ['Units on hand', number(18640 + stockDelta), 'Across both warehouses'], ['Reserved units', number(2180 + sum(products, 'reserved') - sum(storeProducts, 'reserved')), 'Confirmed sales demand'], ['Reorder alerts', 22 + alertDelta, 'Review available stock']],
    movements: [['Receipts on 25 Oct', '240 units', 'October snapshot'], ['Issues on 25 Oct', '160 units', 'October snapshot'], ['Transfers pending', movements.filter(({ type, status }) => type === 'Transfer' && status === 'Pending approval').length, 'Awaiting approval'], ['Adjustments submitted', counts.filter(({ status }) => status === 'Submitted').length, 'Operations review']],
    fulfillment: [['Pending receipts', receipts.filter((item) => receiptStatus(item) !== 'Received').length, 'Purchase receipt queue'], ['Partial receipts', receipts.filter((item) => receiptStatus(item) === 'Partially received').length, 'Remaining quantities open'], ['Dispatch queue', dispatches.filter((item) => dispatchStatus(item) !== 'Dispatched').length, 'Confirmed and picking'], ['Late receipts', receipts.filter(({ late }) => late).length, 'Review revised ETAs']],
    warehouses: [['Managed locations', '2', 'Kigali Main and Huye Depot'], ['Total capacity', '300 pallets', '218 occupied · 73% utilization'], ['Units on hand', number(18640 + stockDelta), 'Across both warehouses'], ['Open tasks', '17', 'October snapshot']],
    counts: [['Scheduled counts', counts.filter(({ status }) => status === 'Scheduled').length, 'In this preview'], ['Open variances', counts.filter(({ status, adjustment }) => status === 'Draft' && adjustment).length, 'Awaiting submission'], ['Submitted adjustments', counts.filter(({ status }) => status === 'Submitted').length, 'Operations review'], ['Count accuracy', '99.2%', 'October snapshot']],
  }
  const movementPreview = movementDetail || movements.find(({ id }) => id === 'MOV-RW-0415') || movements[0]
  const selectedCount = countDetail || counts.find(({ status }) => status === 'Draft') || counts[0]
  const receiptMenu = (item) => <WorkspaceActions id={item.id} label={item.id}>
    <a href={link('fulfillment', item.id)}>View</a>
    {receiptStatus(item) !== 'Received' && <button type="button" onClick={() => open('receive', item)}>Record Receipt</button>}
  </WorkspaceActions>
  const dispatchMenu = (item) => <WorkspaceActions id={item.id} label={item.id}>
    <a href={link('fulfillment', item.id)}>View</a>
    {item.lines.some((line) => line.picked < line.ordered) && <button type="button" onClick={() => open('pick', item)}>Update Pick</button>}
    {item.lines.some((line) => line.dispatched < line.picked) && <button type="button" onClick={() => open('dispatch', item)}>Record Dispatch</button>}
  </WorkspaceActions>
  const action = view === 'fulfillment' ? ['receive', 'Receive purchase order'] : view === 'counts' ? ['schedule', 'Schedule cycle count']
    : view === 'movements' ? ['movement', 'Record stock movement'] : null
  const hasActions = ['inventory', 'counts', 'fulfillment'].includes(view)
  const filterNames = { warehouse: 'Warehouse', location: 'Location', status: 'Status', category: 'Category', date: 'Date', actor: 'Assigned user' }
  const filterPlaceholders = { warehouse: 'All warehouses', location: 'All locations', status: 'All statuses', category: 'All categories', date: 'All dates', actor: 'Assigned user' }
  const fulfillmentItem = receiptDetail || dispatchDetail
  const searchEntries = [
    ...sections.map(([key, label]) => ({ label, context: 'Workspace tab', url: link(key) })),
    { label: 'Profile & Settings', context: profile.firstName + ' ' + profile.lastName, url: link('settings') },
    ...products.map((item) => ({ label: item.sku + ' · ' + item.product, context: [item.warehouse, item.barcode].filter(Boolean).join(' · '), url: link('inventory', item.id) })),
    ...movements.map((item) => ({ label: item.id, context: item.type + ' · ' + item.sku + ' · ' + item.reference, url: link('movements', item.id) })),
    ...storeLocations.map((item) => ({ label: item.name + ' · ' + item.id, context: item.manager + ' · ' + item.location, url: link('warehouses', item.id) })),
    ...receipts.map((item) => ({ label: item.id, context: item.supplier, url: link('fulfillment', item.id) })),
    ...dispatches.map((item) => ({ label: item.id, context: item.customer, url: link('fulfillment', item.id) })),
    ...counts.map((item) => ({ label: item.id, context: [productFor(item.productId).sku, item.adjustment, item.actor].filter(Boolean).join(' · '), url: link('counts', item.id) })),
  ]
  const notifications = [
    ...products.filter((item) => stockStatus(item) !== 'In stock').map((item) => ({
      label: item.sku + ' · ' + stockStatus(item), context: item.warehouse + ' · ' + item.available + ' available', url: link('inventory', item.id),
    })),
    ...receipts.filter((item) => item.late && receiptStatus(item) !== 'Received').map((item) => ({
      label: item.id + ' · Late receipt', context: item.supplier + ' · Revised ETA ' + date(item.date), url: link('fulfillment', item.id),
    })),
    ...counts.filter((item) => item.status === 'Submitted').map((item) => ({
      label: (item.adjustment ?? item.id) + ' · Awaiting review', context: item.actor, url: link('counts', item.id),
    })),
  ]

  return <main className="admin-layout sales-layout">
    <aside className="admin-sidebar sales-sidebar">
      <Brand href={import.meta.env.BASE_URL} name="T-Kay Integrated" subtitle="Business Platform · AUCA" />
      <div className="admin-workspace-label"><small>Current workspace</small><strong>Store Manager</strong></div>
      <nav className="admin-nav" aria-label="Store Manager workspace"><small>Workspace</small>
        {sections.map(([key, label, icon]) => <a key={key} href={link(key)} aria-current={view === key ? 'page' : undefined}><Icon name={icon} />{titleCase(label)}</a>)}
      </nav>
      <div className="admin-sidebar-end"><a className="workspace-profile-link" href={link('settings')} aria-current={view === 'settings' ? 'page' : undefined}>Profile &amp; Settings</a><WorkspaceLogout />
        <div className="admin-support"><strong>Need assistance?</strong><p>Contact the ERP support desk for help.</p></div>
      </div>
    </aside>
    <div className="sales-main">
      <header className="sales-header admin-top"><div><small>Store Manager / {titleCase(title)}</small><h1>{titleCase(heading)}</h1></div>
        <div className="actions"><StoreSearch entries={searchEntries} route={route} />
          <AdminButton icon="bell" aria-label={'Notifications · ' + notifications.length + ' alerts'} title="Notifications" aria-haspopup="dialog"
            onClick={() => notificationsDialog.current.showModal()} />
          <a className="sales-identity" href={link('settings')}><strong>{profile.firstName} {profile.lastName}</strong><small>Kigali warehouse manager</small></a></div>
      </header>
      <div className="admin-content sales-content">
        {view === 'settings' && <AccountSettings identity={identity} profile={profile} onSave={setProfile} />}
        {view !== 'settings' && <div className="admin-heading sales-intro">
          <div>{warehouseDetail ? <><p>{warehouseDetail.id} · {warehouseDetail.location} · Manager {warehouseDetail.manager}</p>
            <a className="text-button" href={link('warehouses')}>Back to Warehouses</a></> : detail ? <a className="text-button" href={link(view)}>Back to {titleCase(title)}</a> : <><p>{description}</p><small>T-Kay Investment Ltd · Rwanda · Sample snapshot, 25 Oct 2026 · Currency RWF</small></>}</div>
          {(view === 'inventory' || warehouseDetail) && <a className="button primary" href={link('movements')}><Icon name="userAdd" />Record Movement</a>}
          {action && <AdminButton primary icon="userAdd" onClick={() => open(action[0])}>{titleCase(action[1])}</AdminButton>}
        </div>}
        {notice && <p className="settings-notice sales-notice" role="status">{notice}</p>}
        {!detail && modules[view] && <div className="admin-metrics">{modules[view].map(([name, value, note]) => <div className="card admin-metric" key={name}><div>{titleCase(name)}</div><strong>{value}</strong><small>{note}</small></div>)}</div>}
        {view === 'overview' && <>
          <div className="sales-dashboard-grid">
            <div><MovementChart /><Panel title="Dispatch Queue"><Table label="Dispatch queue" headers={['Order', 'Customer', 'Delivery', 'Pick status']}
              rows={dispatches.map((item) => [item.id, [<a className="sales-record-link" href={link('fulfillment', item.id)}>{item.id}</a>, item.customer, date(item.date), dispatchStatus(item)]])} /></Panel></div>
            <div>
              <Panel title="Warehouse Occupancy">{storeLocations.map((warehouse) => <Occupancy key={warehouse.id} warehouse={warehouse} />)}</Panel>
              <Panel title="Discrepancies & Low Stock"><ul className="sales-stock">
                {counts.filter(({ status, adjustment }) => status === 'Draft' && adjustment).map((item) => <li className="procurement-delivery-note" key={item.id}><a className="sales-record-link" href={link('counts', item.id)}><strong>{item.adjustment} · {signed(item.counted - item.expected)} variance</strong></a><p>{item.reason}</p></li>)}
                {products.filter((item) => stockStatus(item) !== 'In stock').map((item) => <li className="procurement-delivery-note" key={item.id}><a className="sales-record-link" href={link('inventory', item.id)}><strong>{item.sku} · {item.available} available</strong></a><p>{stockStatus(item)} · Reorder at {item.reorder}</p></li>)}
              </ul></Panel>
              <Panel title="Cycle-Count Tasks"><ul className="sales-followups">{counts.filter(({ status }) => ['Draft', 'Scheduled'].includes(status)).map((item) => <li key={item.id}>
                <a className="text-button" href={link('counts', item.id)}>{item.id} · {productFor(item.productId).category}</a><p>{date(item.date)} · Bin {productFor(item.productId).bin} · {item.actor}</p>
              </li>)}</ul></Panel>
            </div>
          </div>
          {receipts.some((item) => receiptStatus(item) !== 'Received') && <div className="sales-information"><strong>Expected purchase receipts</strong><p><a className="sales-record-link" href={link('fulfillment')}>Review the Receiving Queue</a> and post only the quantities physically received.</p></div>}
        </>}
        {register && !detail && <>
          {(register.tabs || view === 'fulfillment') && <div className="card actions sales-tabs" aria-label="Filter records">
            {(view === 'fulfillment' ? [['receipts', 'Purchase receipts', receipts.length], ['dispatches', 'Sales dispatches', dispatches.length]]
              : [['', 'All records', register.items.length], ...register.tabs.map((value) => [value, value, register.items.filter((item) => item[register.tabField] === value).length])])
              .map(([value, label, count]) => <button type="button" className="user-name" key={value} aria-pressed={(tab || (view === 'fulfillment' ? 'receipts' : '')) === value}
                onClick={() => { setTab(value); setFilters({}); setPage(1) }}>{titleCase(label)} ({count})</button>)}
          </div>}
          <div className="admin-filters sales-filters">
            <Search label={register.search} value={query} onChange={(value) => { setQuery(value); setPage(1) }} />
            {register.filters.map((key) => <Select key={key} label={filterNames[key]} empty={filterPlaceholders[key]}
              values={[...new Set(register.items.flatMap((item) => valuesFor(item, key)))].sort()} formatOption={key === 'date' ? date : undefined} value={filters[key] ?? ''}
              onChange={(value) => { setFilters((current) => ({ ...current, [key]: value })); setPage(1) }} />)}
            <AdminButton icon="download" onClick={() => downloadCsv('t-kay-store-' + view + '.csv', register.headers, rows.map(register.cells))}>Export</AdminButton>
          </div>
          <div className="card sales-panel sales-directory">
            {view === 'fulfillment' && <h2 className="store-register-title">{tab === 'dispatches' ? 'Sales Dispatch Queue' : 'Purchase Receipt Queue'}</h2>}
            <Table label={title} headers={hasActions ? [...register.headers, 'Actions'] : register.headers} rows={visibleRows.map((item) => {
              const [label, ...cells] = register.cells(item)
              if (view === 'inventory') cells[cells.length - 1] = <span data-stock-status={stockStatus(item)}>{stockStatus(item)}</span>
              return [item.id, [<a className="sales-record-link" href={link(view, item.id)}>{titleCase(label)}</a>, ...cells,
              ...(view === 'inventory' ? [<WorkspaceActions id={item.id} label={item.sku}><a href={link(view, item.id)}>View</a><a href={link(view, item.id) + '/update'}>Update Record</a></WorkspaceActions>]
                : view === 'counts' ? [<WorkspaceActions id={item.id} label={item.id}><a href={link(view, item.id)}>{['Scheduled', 'Draft'].includes(item.status) ? 'Open Count' : 'View History'}</a></WorkspaceActions>]
                  : view === 'fulfillment' ? [tab === 'dispatches' ? dispatchMenu(item) : receiptMenu(item)] : []),
              ]]
            })} />
            <div className="admin-pagination"><small>Showing {visibleRows.length} of {rows.length} records · 25 per page</small><div className="actions">
              <AdminButton disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</AdminButton><small>{currentPage}</small><AdminButton disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>Next</AdminButton>
            </div></div>
          </div>
        </>}
        {view === 'inventory' && <ProductPanels item={productDetail || products[0]} onUpdate={updateProduct} />}
        {view === 'movements' && <>
          <div className="sales-information"><strong>Only posted movements change inventory</strong><p>Submitted transfers and adjustments await approval. Correct a posted movement with a reversing entry and reason.</p></div>
          <Panel title={'Stock movement · ' + movementPreview.id}><EventDetails labels={[...register.headers, ...(movementPreview.deliveryNote ? ['Supplier delivery note', 'Destination bin'] : [])]}
            values={[...movementCells(movementPreview), ...(movementPreview.deliveryNote ? [movementPreview.deliveryNote, movementPreview.destinationBin] : [])]} /></Panel>
        </>}
        {warehouseDetail && <WarehouseDetails warehouse={warehouseDetail} products={products} receipts={receipts} dispatches={dispatches} movements={movements} onOpen={open} />}
        {view === 'warehouses' && !warehouseDetail && <>
          <div className="sales-overview-bottom">{storeLocations.map((warehouse) => <Panel key={warehouse.id} title={warehouse.name + ' · zones & capacity'}><Occupancy warehouse={warehouse} zones /></Panel>)}</div>
          <p className="sales-information"><strong>Manager assignment & access</strong><br />Administration manages warehouse creation and permissions. {selectedWarehouse.manager} coordinates stock across sites.</p>
        </>}
        {view === 'counts' && <CountDetail key={selectedCount.id + selectedCount.status} item={selectedCount} product={productFor(selectedCount.productId)} onSave={saveCount} />}
        {fulfillmentItem && <div className="sales-overview-bottom">
          <Panel title={receiptDetail ? 'Purchase Receipt' : 'Sales Dispatch'} note={fulfillmentItem.warehouse}>
            <Table label="Order quantities" headers={receiptDetail ? ['SKU', 'Ordered', 'Received', 'Remaining'] : ['SKU', 'Ordered', 'Picked', 'Dispatched']}
              rows={fulfillmentItem.lines.map((line) => [line.sku, receiptDetail ? [line.sku, line.ordered, line.received, line.ordered - line.received] : [line.sku, line.ordered, line.picked, line.dispatched]])} />
            <div className="actions procurement-order-fields">{receiptDetail
              ? receiptStatus(receiptDetail) !== 'Received' && <AdminButton primary onClick={() => open('receive', receiptDetail)}>Record Receipt</AdminButton>
              : <>{dispatchDetail.lines.some((line) => line.picked < line.ordered) && <AdminButton onClick={() => open('pick', dispatchDetail)}>Update Pick</AdminButton>}
                {dispatchDetail.lines.some((line) => line.dispatched < line.picked) && <AdminButton primary onClick={() => open('dispatch', dispatchDetail)}>Record Dispatch</AdminButton>}</>}</div>
          </Panel>
          <Panel title="Warehouse Coordination"><EventDetails labels={['Account', 'Expected', 'Warehouse', 'State', 'Notes']}
            values={[fulfillmentItem.customer ?? fulfillmentItem.supplier, date(fulfillmentItem.date), fulfillmentItem.warehouse, receiptDetail ? receiptStatus(receiptDetail) : dispatchStatus(dispatchDetail), fulfillmentItem.reason || '—']} /></Panel>
        </div>}
        {view === 'fulfillment' && !fulfillmentItem && <p className="procurement-delivery-note"><strong>Discrepancies require a note</strong><br />Record actual quantities. Unreceived quantities stay open, and only picked stock can be dispatched.</p>}
        <footer className="sales-footer"><small>T-Kay Investment Ltd × AUCA · Integrated Business Management Platform</small><small>Sample update · 08:42 CAT</small></footer>
      </div>
    </div>
    <dialog ref={dialog} className={'admin-action-dialog ' + (['movement', 'receive'].includes(editor?.kind) ? 'store-movement-dialog' : 'sales-quotation-dialog')} aria-labelledby="store-dialog-title" onClose={() => setEditor(null)}>
      {editor?.kind === 'movement' ? <MovementEditor products={products} draft={movementDraft}
        movementId={'MOV-RW-' + String(counters.current.movement).padStart(4, '0')} actor={profile.firstName + ' ' + profile.lastName}
        onClose={() => dialog.current.close()} onSave={saveEditor} onDraft={(fields) => {
          setMovementDraft(fields)
          setNotice('Movement draft saved for this session.')
          dialog.current.close()
        }} /> : editor?.kind === 'receive' ? <ReceiptEditor receipts={warehouseDetail ? receipts.filter((item) => item.warehouse === warehouseDetail.name) : receipts} initialId={editor.item?.id} drafts={receiptDrafts}
          receiptReference={'GRN-RW-' + String(counters.current.receipt).padStart(4, '0')} stockAt={stockAt}
          onClose={() => dialog.current.close()} onSave={saveEditor} onDraft={(fields) => {
            setReceiptDrafts((current) => ({ ...current, [fields.receiptId]: fields }))
            setNotice('Receipt draft saved for this session.')
            dialog.current.close()
          }} /> : editor && <StoreEditor editor={editor} products={warehouseDetail ? products.filter((item) => item.warehouse === warehouseDetail.name) : products} onClose={() => dialog.current.close()} onSave={saveEditor} />}
    </dialog>
    <dialog ref={notificationsDialog} className="admin-action-dialog compact" aria-labelledby="store-notifications-title">
      <header className="user-editor-header"><h2 id="store-notifications-title">Notifications</h2>
        <AdminButton aria-label="Close notifications" onClick={() => notificationsDialog.current.close()}>✕</AdminButton>
      </header>
      <div className="user-editor-body">
        {notifications.length ? <ul className="sales-followups store-notifications">
          {notifications.map(({ label, context, url }) => <li key={url}>
            <a className="text-button" href={url} onClick={() => notificationsDialog.current.close()}>{titleCase(label)}</a><p>{context}</p>
          </li>)}
        </ul> : <p className="records-caption">No current warehouse alerts.</p>}
      </div>
    </dialog>
  </main>
}
