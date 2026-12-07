import { titleCase } from '../utils/titleCase.js'
import { useEffect, useRef, useState } from 'react'
import AccountSettings from '../components/AccountSettings.jsx'
import AdminActionForm from '../components/AdminActionForm.jsx'
import { AdminButton, WorkspaceLogout, WorkspaceSearch } from '../components/AdminShell.jsx'
import Icon from '../components/Icon.jsx'
import { Brand, procurementUrl } from '../components/PageHeader.jsx'
import WorkspaceActions from '../components/WorkspaceActions.jsx'
import { downloadCsv } from '../utils/downloadCsv.js'
import { EventDetails, Search, Select, Table } from './AdminRecordsPages.jsx'
import { approvalsSample, buyer, deliveriesSample, purchaseOrdersSample, suppliersSample } from './procurementData.js'
import { inventorySample } from './salesData.js'
import '../styles/sales.css'

const sections = [
  ['overview', 'Purchase overview', 'grid', 'Track spending, approvals and supplier delivery commitments.'],
  ['suppliers', 'Suppliers', 'customers', 'Maintain supplier contacts, trading terms and delivery performance.'],
  ['orders', 'Purchase orders', 'reporting', 'Create purchase commitments and track approvals and receipts.'],
  ['deliveries', 'Delivery tracking', 'analytics', 'Follow supplier ETAs and coordinate receiving with Store Managers.'],
  ['approvals', 'Workflows & approvals', 'activity', 'Track submitted requests, approval stages and decisions.'],
]
const orderStatuses = ['Draft', 'Pending approval', 'Approved', 'Sent', 'Partially received', 'Received', 'Cancelled']
const warehouseOptions = ['Kigali Main', 'Huye Depot']
const paymentTerms = ['Net 7', 'Net 14', 'Net 30']
const identity = { role: 'Procurement officer', department: 'Procurement', workspace: 'Procurement Team', email: 'eric.mugisha@example.com' }
const money = (value) => new Intl.NumberFormat('en').format(value)
const date = (value) => value ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value)) : '—'
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Kigali', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
const unique = (values) => [...new Set(values.filter(Boolean))].sort()
const href = (section, id) => procurementUrl + '#' + section + (id ? '/' + id : '')
const readRoute = () => window.location.hash.slice(1) || 'overview'

function Panel({ title, note, children }) {
  return <section className="card sales-panel"><h2>{titleCase(title)}</h2>{note && <p className="records-caption">{note}</p>}{children}</section>
}

function StatusTabs({ options, selected, counts, onSelect }) {
  return <div className="card actions sales-tabs" aria-label="Filter by status">
    {options.map((option) => <button key={option} type="button" className="user-name" aria-pressed={selected === option}
      onClick={() => onSelect(option)}>{titleCase(option)} ({counts(option)})</button>)}
  </div>
}

function ActivityList({ events }) {
  return <ol className="sales-followups procurement-activity">
    {events.map(([label, note]) => <li key={label}><strong>{label}</strong>{note && <p>{note}</p>}</li>)}
  </ol>
}

function PurchaseOrderDetail({ order, supplier, shipment, requests, onEdit, onSubmit, onWithdraw, onSend, onAmend }) {
  const pending = requests.find(({ status }) => status === 'Pending')
  const subtotal = order.lines?.reduce((sum, item) => sum + item.ordered * item.unitCost, 0)
  const receiving = ['Sent', 'Partially received', 'Received'].includes(order.status)
  const history = order.history ?? [
    ['Draft created', date(order.created) + ' · ' + order.buyer],
    ...requests.map((request) => [request.stage, date(request.submitted) + ' · ' + request.assignee]),
    ...(order.status === 'Draft' || requests.some(({ stage }) => stage === order.status) ? [] : [[order.status, order.received ? order.received + '% received' : '']]),
  ]
  return (
    <section className="procurement-order-detail">
      <div className="actions procurement-order-controls">
        <strong className="sales-order-status" data-po-status={order.status}>{order.status}</strong>
        {shipment && <a className="button primary" href={href('deliveries', shipment.id)}>Track Receipt</a>}
        <AdminButton onClick={() => window.print()}>Print / Save PO as PDF</AdminButton>
        {order.status === 'Draft' && <><AdminButton onClick={onEdit}>Edit Purchase Order</AdminButton><AdminButton primary onClick={onSubmit}>Submit for Approval</AdminButton></>}
        {pending && <AdminButton onClick={() => onWithdraw(pending)}>Withdraw Request</AdminButton>}
        {order.status === 'Approved' && <AdminButton primary onClick={onSend}>Mark as Sent</AdminButton>}
        {['Approved', 'Sent', 'Partially received'].includes(order.status) &&
          <AdminButton onClick={onAmend} disabled={Boolean(order.amendmentRequested)}>{order.amendmentRequested ? 'Amendment Requested' : 'Request Amendment'}</AdminButton>}
      </div>
      <div className="sales-dashboard-grid">
        <div>
          <Panel title="Supplier & Delivery Destination">
            <EventDetails labels={['Supplier', 'Supplier contact', 'Payment terms', 'Destination', 'Expected delivery', 'Supplier reference']}
              values={[
                supplier ? <a className="sales-record-link" href={href('suppliers', supplier.id)}>{supplier.name} · {supplier.id}</a> : '—',
                [supplier?.contact, supplier?.email || order.supplierEmail || supplier?.phone].filter(Boolean).join(' · ') || '—',
                supplier?.terms ? supplier.terms + ' · RWF' : '—',
                order.warehouse + (shipment ? ' · Receiving dock ' + shipment.dock : ''), date(order.expected), order.supplierReference ?? '—',
              ]} />
          </Panel>
          <Panel title="Ordered vs Received" note="Quantities and costs in RWF">
            {order.lines?.length ? <Table label="Ordered and received quantities" headers={['Item / SKU', 'Ordered', 'Received', 'Remaining', 'Unit cost', 'Line total']}
              rows={order.lines.map((line) => [line.sku, [
                line.sku + ' · ' + line.product, line.ordered, line.received, line.ordered - line.received,
                money(line.unitCost), money(line.ordered * line.unitCost),
              ]])} /> : <>
                <progress max="100" value={order.received} aria-label="Received percentage" />
                <p className="records-caption">{order.received}% received · Line quantities are unavailable for this order.</p>
              </>}
            <div className="sales-quote-totals"><EventDetails labels={subtotal == null ? ['Total'] : ['Subtotal', 'VAT · ' + order.taxRate + '%', 'Total']}
              values={(subtotal == null ? [order.amount] : [subtotal, order.amount - subtotal, order.amount]).map((value) => money(value) + ' RWF')} /></div>
          </Panel>
          <Panel title="Documents & Supplier Communication">
            <Table label="Purchase order documents" headers={['Document / reference', 'Action']} rows={[
              [order.id, [order.id + ' · Purchase order', <AdminButton onClick={() => window.print()}>Print / Save as PDF</AdminButton>]],
              ...(order.supplierReference ? [['reference', [order.supplierReference, 'Supplier quotation reference']]] : []),
              ...(shipment && order.received > 0 ? [[shipment.id, [shipment.id === 'SHP-RW-0058' ? 'GRN-RW-0094 · Goods receipt' : shipment.id,
                <a className="sales-record-link" href={href('deliveries', shipment.id)}>View Receipt Tracking</a>]]] : []),
            ]} />
          </Panel>
        </div>
        <div>
          <Panel title="Status & Approval Chain">
            <ActivityList events={[...history, ...(order.amendmentRequested ? [['Amendment requested', date(order.amendmentRequested)]] : [])]} />
          </Panel>
          <div className="sales-information"><strong>Receiving is managed by Store Managers</strong><p>Track shipment progress and expected delivery here.</p></div>
          {receiving && order.received < 100 && shipment && <div className="procurement-delivery-note">
            <strong>Remaining delivery</strong><p>{date(shipment.eta)}{shipment.time && ' · ' + shipment.time + ' CAT'}</p>
            {order.lines && <p>{order.lines.map((line) => (line.ordered - line.received) + ' × ' + line.product).join(' · ')}</p>}
          </div>}
        </div>
      </div>
    </section>
  )
}

function PurchaseOrderForm({ suppliers, order, backTo, onSave }) {
  const nextLine = useRef(order?.lines?.length ?? 1)
  const [lines, setLines] = useState(() => order?.lines?.map((line, id) => ({ ...line, id })) ?? [{ id: 0, sku: '', ordered: '', unitCost: '' }])
  const [taxRate, setTaxRate] = useState(order?.taxRate ?? 18)
  const [error, setError] = useState('')
  const subtotal = lines.reduce((sum, line) => sum + Number(line.ordered) * Number(line.unitCost), 0)
  const tax = Math.round(subtotal * taxRate / 100)
  const total = subtotal + tax

  function setLine(id, key, value) {
    setLines((current) => current.map((line) => line.id === id ? { ...line, [key]: value } : line))
  }

  function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    if (!Number.isSafeInteger(total) || total <= 0) return setError('Enter line items with a valid total greater than zero.')
    if (new Set(lines.map(({ sku }) => sku)).size !== lines.length) return setError('Use one line per SKU and combine quantities for the same product.')
    const orderLines = lines.map(({ sku, ordered, unitCost }) => ({
      sku, product: inventorySample.find((item) => item.sku === sku)?.product ?? sku,
      ordered: Number(ordered), received: 0, unitCost: Number(unitCost),
    }))
    setError(onSave({ ...fields, supplierReference: fields.supplierReference.trim(), amount: total, taxRate, lines: orderLines },
      event.nativeEvent.submitter?.value === 'approval') ?? '')
  }

  return <form className="sales-create-form" onSubmit={submit}>
    <div className="sales-dashboard-grid">
      <div>
        <Panel title="Supplier & Delivery">
          <div className="user-field-pair procurement-order-fields">
            <label className="setting-field">Supplier *
              <select name="supplierId" required defaultValue={order?.supplierId ?? ''}>
                <option value="" disabled>Select a Supplier</option>
                {suppliers.map(({ id, name }) => <option key={id} value={id}>{name} · {id}</option>)}
              </select>
            </label>
            <label className="setting-field">Receiving Warehouse *
              <select name="warehouse" defaultValue={order?.warehouse}>{warehouseOptions.map((warehouse) => <option key={warehouse}>{warehouse}</option>)}</select>
            </label>
            <label className="setting-field">Expected Delivery *
              <input name="expected" type="date" min={order?.expected && order.expected < today() ? order.expected : today()} required defaultValue={order?.expected} />
            </label>
            <label className="setting-field">Supplier Reference
              <input name="supplierReference" placeholder="Quote or supplier reference" defaultValue={order?.supplierReference} />
            </label>
          </div>
        </Panel>
        <Panel title="Line Items" note="Unit costs exclude VAT · RWF">
          <div className="sales-quote-items procurement-order-fields">
            {lines.map((line, index) => <div className="sales-quote-line" key={line.id}>
              <label className="setting-field">Product / SKU *
                <select required value={line.sku} onChange={(event) => setLine(line.id, 'sku', event.target.value)}>
                  <option value="" disabled>Select a Product</option>
                  {inventorySample.map(({ sku, product }) => <option key={sku} value={sku}>{sku} · {product}</option>)}
                </select>
              </label>
              <label className="setting-field">Quantity *<input type="number" min="1" step="1" required value={line.ordered} onChange={(event) => setLine(line.id, 'ordered', event.target.value)} /></label>
              <label className="setting-field">Unit Cost *<input type="number" min="1" step="1" required value={line.unitCost} onChange={(event) => setLine(line.id, 'unitCost', event.target.value)} /></label>
              <AdminButton icon="trash" title="Remove Item" aria-label={'Remove item ' + (index + 1)} disabled={lines.length === 1}
                onClick={() => setLines((current) => current.filter(({ id }) => id !== line.id))} />
            </div>)}
            <div><AdminButton onClick={() => {
              const id = nextLine.current++
              setLines((current) => [...current, { id, sku: '', ordered: '', unitCost: '' }])
            }}>＋ Add Item</AdminButton></div>
          </div>
        </Panel>
      </div>
      <div>
        <Panel title="Order Summary">
          <label className="setting-field procurement-order-fields">Tax treatment
            <select value={taxRate} onChange={(event) => setTaxRate(Number(event.target.value))}>
              <option value={18}>VAT · 18%</option><option value={0}>No VAT</option>
            </select>
          </label>
          <dl className="sales-quotation-summary">
            <div><dt>Subtotal</dt><dd>{money(subtotal)} RWF</dd></div>
            <div><dt>VAT · {taxRate}%</dt><dd>{money(tax)} RWF</dd></div>
            <div><dt>Total</dt><dd><strong>{money(total)} RWF</strong></dd></div>
          </dl>
        </Panel>
        <div className="sales-information"><strong>Approval route</strong><p>{total > 5000000 ? 'Finance review, then Director approval.' : 'Finance approval for orders up to 5,000,000 RWF.'}</p></div>
      </div>
    </div>
    {error && <p className="user-form-error" role="alert">{error}</p>}
    <div className="actions sales-create-actions">
      <a className="button" href={backTo}>Cancel</a>
      <AdminButton type="submit">{order ? 'Save Changes' : 'Save Draft'}</AdminButton>
      <AdminButton type="submit" primary value="approval">Submit for Approval</AdminButton>
    </div>
  </form>
}

function ProcurementEditor({ editor, suppliers, onClose, onSave }) {
  const { kind, item } = editor
  const [error, setError] = useState('')
  const supplierEditor = kind === 'supplier'
  const required = (key) => !supplierEditor || !item || !['tin', 'email', 'address', 'leadTime'].includes(key) || Boolean(item[key])
  function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, value.trim()]))
    if (Object.entries(fields).some(([key, value]) => required(key) && !value)) return setError('Complete the required fields before saving.')
    setError(onSave(fields) ?? '')
  }
  return <AdminActionForm id="procurement-dialog-title" title={editor.title}
    description={supplierEditor ? 'Procurement Team · Supplier account and purchasing defaults' : 'Procurement Team · RWF'}
    note={supplierEditor ? '* Required fields' : undefined}
    label={editor.label ?? (item ? 'Save changes' : kind === 'order' ? 'Save draft' : 'Add supplier')}
    danger={editor.danger} onClose={onClose} onSubmit={submit}>
    {supplierEditor && <>
      <div className="user-field-pair sales-customer-fields">
        <label className="setting-field">Registered Supplier Name *<input name="name" placeholder="Enter registered company name" required defaultValue={item?.name} /></label>
        <label className="setting-field">TIN{required('tin') && ' *'}<input name="tin" inputMode="numeric" pattern="[0-9]{9}" maxLength={9} placeholder="Enter 9-digit TIN" required={required('tin')} defaultValue={item?.tin} /><small>Must be unique across supplier accounts.</small></label>
        <label className="setting-field">Primary Contact *<input name="contact" placeholder="Enter full name" required defaultValue={item?.contact} /></label>
        <label className="setting-field">Email{required('email') && ' *'}<input name="email" type="email" placeholder="Enter work email address" required={required('email')} defaultValue={item?.email} /></label>
        <label className="setting-field">Phone *<input name="phone" type="tel" placeholder="+250 788 000 000" required defaultValue={item?.phone} /></label>
        <label className="setting-field">Address{required('address') && ' *'}<input name="address" placeholder="Enter street, district and city" required={required('address')} defaultValue={item?.address} /></label>
        <label className="setting-field">Supply Category *<select name="category" required defaultValue={item?.category ?? ''}>
          <option value="" disabled>Select Supply Category</option>
          {unique([...suppliersSample, ...suppliers].map(({ category }) => category).concat('Other')).map((category) => <option key={category}>{category}</option>)}
        </select></label>
        <label className="setting-field">Payment Terms *<select name="terms" defaultValue={item?.terms ?? 'Net 30'}>{paymentTerms.map((terms) => <option key={terms}>{terms}</option>)}</select></label>
        <label className="setting-field">Lead Time · Working Days{required('leadTime') && ' *'}<input name="leadTime" type="number" min="1" step="1" required={required('leadTime')} defaultValue={item ? item.leadTime : 6} /><small>Use a positive number of working days.</small></label>
        <label className="setting-field">Trading Status *<select name="status" defaultValue={item?.status ?? 'Active'}><option>Active</option><option>Preferred</option>{item?.status === 'Archived' && <option>Archived</option>}</select></label>
      </div>
      {!item && <p className="sales-information"><strong>Compliance review before first order</strong><br />Have the RDB registration and tax clearance ready for review. Finance manages supplier bank details and payment approval.</p>}
    </>}
    {kind === 'order' && <div className="user-field-pair sales-customer-fields">
      <label className="setting-field">Supplier<select name="supplierId" defaultValue={item?.supplierId ?? ''} required>
        <option value="" disabled>Select a Supplier</option>
        {suppliers.filter((supplier) => supplier.status !== 'Archived' || supplier.id === item?.supplierId).map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select></label>
      <label className="setting-field">Warehouse<select name="warehouse" defaultValue={item?.warehouse}>{warehouseOptions.map((warehouse) => <option key={warehouse}>{warehouse}</option>)}</select></label>
      <label className="setting-field">Expected Delivery<input name="expected" type="date" required min={item?.expected && item.expected < today() ? item.expected : today()} defaultValue={item?.expected} /></label>
      <label className="setting-field">Amount · RWF<input name="amount" type="number" required min="1" step="1" defaultValue={item?.amount} /></label>
    </div>}
    {kind === 'eta' && <label className="setting-field">Expected Arrival<input name="eta" type="date" defaultValue={item.eta} required /></label>}
    {editor.description && <p>{editor.description}</p>}
    {error && <p className="user-form-error" role="alert">{error}</p>}
  </AdminActionForm>
}

export default function ProcurementWorkspace() {
  const [route, setRoute] = useState(readRoute)
  const [segment, recordId] = route.split('/')
  const orderForm = segment === 'create-order' || segment === 'edit-order'
  const [view, title, , description] = segment === 'settings' ? ['settings', 'Account settings'] : orderForm ? [segment, recordId ? 'Edit purchase order' : 'Create purchase order'] : sections.find(([id]) => id === segment) ?? sections[0]
  const [profile, setProfile] = useState({ firstName: 'Eric', lastName: 'Mugisha' })
  const [suppliers, setSuppliers] = useState(suppliersSample)
  const [orders, setOrders] = useState(purchaseOrdersSample)
  const [deliveries, setDeliveries] = useState(deliveriesSample)
  const [approvals, setApprovals] = useState(approvalsSample)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [filters, setFilters] = useState({})
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState(null)
  const [notice, setNotice] = useState('')
  const dialog = useRef(null)
  const formOrigin = useRef('orders')
  const nextNotice = useRef('')
  const nextId = useRef({ supplier: 42, order: 187, approval: 84 })

  useEffect(() => {
    function navigate() {
      setRoute(readRoute())
      setQuery('')
      setStatus('')
      setFilters({})
      setPage(1)
      setNotice(nextNotice.current)
      nextNotice.current = ''
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => { if (editor && !dialog.current.open) dialog.current.showModal() }, [editor])

  const supplierFor = (id) => suppliers.find((supplier) => supplier.id === id)
  const supplierName = (id) => supplierFor(id)?.name ?? '—'
  const orderFor = (id) => orders.find((order) => order.id === id)
  const supplierDetail = view === 'suppliers' && supplierFor(recordId)
  const orderDetail = view === 'orders' && orderFor(recordId)
  const deliveryDetail = view === 'deliveries' && deliveries.find(({ id }) => id === recordId)
  const heading = supplierDetail?.name || (orderDetail && 'Purchase order ' + orderDetail.id) || (deliveryDetail && 'Shipment ' + deliveryDetail.id) || title
  useEffect(() => { document.title = titleCase(heading) + ' | T-Kay Investment Ltd' }, [heading])

  function close() { dialog.current.close() }
  function confirm(title, description, action, label = title, danger = false) {
    setEditor({ title, description, action, label, danger })
  }
  function create(kind, item) {
    if (kind === 'order' && (!item || item.lines?.length)) {
      formOrigin.current = item ? 'orders/' + item.id : view
      window.location.hash = item ? 'edit-order/' + item.id : 'create-order'
      return
    }
    setEditor({ kind, item, title: kind === 'supplier' ? (item ? 'Edit supplier' : 'Add supplier') : (item ? 'Edit purchase order' : 'Create purchase order') })
  }
  function save(fields) {
    const { kind, item, action } = editor
    if (action) {
      action()
    } else if (kind === 'supplier') {
      if (suppliers.some(({ id, name }) => id !== item?.id && name.toLowerCase() === fields.name.toLowerCase())) return 'A supplier already uses this name.'
      if (fields.tin && suppliers.some(({ id, tin }) => id !== item?.id && tin === fields.tin)) return 'A supplier already uses this TIN.'
      const entry = { ...item, ...fields, leadTime: fields.leadTime ? Number(fields.leadTime) : undefined, id: item?.id ?? 'SUP-RW-' + String(nextId.current.supplier++).padStart(4, '0') }
      setSuppliers((current) => item ? current.map((row) => row.id === item.id ? entry : row) : [entry, ...current])
      if (!item) {
        setQuery('')
        setFilters({})
        setPage(1)
      }
      setNotice(item ? 'Supplier updated.' : 'Supplier added.')
    } else if (kind === 'order') {
      if (!supplierFor(fields.supplierId) || (supplierFor(fields.supplierId).status === 'Archived' && fields.supplierId !== item?.supplierId)) return 'Select an active supplier.'
      const entry = { id: 'PO-RW-' + String(nextId.current.order).padStart(4, '0'), created: today(), buyer, received: 0, status: 'Draft', ...item, ...fields, amount: Number(fields.amount) }
      if (!item) nextId.current.order++
      setOrders((current) => item ? current.map((row) => row.id === item.id ? entry : row) : [entry, ...current])
      setNotice(item ? 'Purchase order updated.' : 'Draft purchase order created.')
    } else if (kind === 'eta') {
      setDeliveries((current) => current.map((row) => row.id === item.id ? { ...row, eta: fields.eta } : row))
      setOrders((current) => current.map((row) => row.id === item.orderId ? { ...row, expected: fields.eta } : row))
      setNotice('Delivery ETA updated.')
    }
    close()
  }
  function changeOrder(id, status) {
    setOrders((current) => current.map((row) => row.id === id ? { ...row, status } : row))
  }
  function addApproval(order) {
    const id = 'APR-RW-' + String(nextId.current.approval++).padStart(4, '0')
    setApprovals((current) => [{ id, orderId: order.id, stage: 'Finance review', assignee: 'Diane Mukamana', submitted: today(), status: 'Pending' }, ...current])
  }
  function savePurchaseOrder(fields, submit) {
    const supplier = supplierFor(fields.supplierId)
    if (!supplier || supplier.status === 'Archived') return 'Select an active supplier.'
    const previous = recordId ? orderFor(recordId) : undefined
    if (recordId && previous?.status !== 'Draft') return 'Only draft purchase orders can be edited.'
    const entry = {
      id: previous?.id ?? 'PO-RW-' + String(nextId.current.order++).padStart(4, '0'),
      created: today(), buyer, received: 0, ...previous, ...fields,
      status: submit ? 'Pending approval' : 'Draft',
    }
    setOrders((current) => previous ? current.map((item) => item.id === entry.id ? entry : item) : [entry, ...current])
    if (submit) addApproval(entry)
    nextNotice.current = submit ? 'Purchase order submitted for approval in the preview.' : previous ? 'Purchase order updated.' : 'Draft purchase order created.'
    window.location.hash = 'orders/' + entry.id
  }
  function submitOrder(item) {
    if (supplierFor(item.supplierId)?.status === 'Archived') return setNotice('Choose an active supplier before submitting.')
    confirm('Submit for approval', 'Finance will review ' + item.id + '.', () => {
      changeOrder(item.id, 'Pending approval')
      addApproval(item)
      setNotice('Purchase order submitted for approval in the preview.')
    })
  }
  function withdraw(item) {
    confirm('Withdraw request', 'Return ' + item.orderId + ' to draft?', () => {
      changeOrder(item.orderId, 'Draft')
      setApprovals((current) => current.map((row) => row.id === item.id ? { ...row, status: 'Returned', stage: 'Withdrawn' } : row))
      setNotice('Approval request withdrawn.')
    })
  }
  function removeSupplier(item) {
    const linked = orders.some(({ supplierId }) => supplierId === item.id)
    if (linked && item.status === 'Archived') return setNotice('This archived supplier has linked purchase orders.')
    confirm(linked ? 'Archive supplier' : 'Delete supplier', linked
      ? 'Linked purchase orders are retained. Archive ' + item.name + ' to stop new orders.'
      : 'Remove ' + item.name + ' from the preview directory?', () => {
      setSuppliers((current) => linked ? current.map((row) => row.id === item.id ? { ...row, status: 'Archived' } : row) : current.filter(({ id }) => id !== item.id))
      setNotice(linked ? 'Supplier archived.' : 'Supplier deleted.')
    }, linked ? 'Archive supplier' : 'Delete supplier', !linked)
  }
  function markSent(item) {
    confirm('Mark purchase order sent', 'Record supplier dispatch for ' + item.id + ' in the preview.', () => {
      changeOrder(item.id, 'Sent')
      setNotice('Purchase order marked Sent in the preview.')
    })
  }
  function requestAmendment(item) {
    confirm('Request amendment', 'Record an amendment request for ' + item.id + '.', () => {
      setOrders((current) => current.map((order) => order.id === item.id ? { ...order, amendmentRequested: today() } : order))
      setNotice('Amendment request recorded in the preview.')
    })
  }
  function orderActions(item) {
    const shipment = deliveries.find(({ orderId }) => orderId === item.id)
    const request = approvals.find(({ orderId, status }) => orderId === item.id && status === 'Pending')
    if (!shipment && !request && !['Draft', 'Approved'].includes(item.status)) return null
    return <WorkspaceActions id={item.id} label={item.id}>
      {shipment && <a href={href('deliveries', shipment.id)}>Track Delivery</a>}
      {item.status === 'Draft' && <><button onClick={() => create('order', item)}>Edit</button><button onClick={() => submitOrder(item)}>Submit for Approval</button></>}
      {request && <button onClick={() => withdraw(request)}>Withdraw Request</button>}
      {item.status === 'Approved' && <button onClick={() => markSent(item)}>Mark as Sent</button>}
    </WorkspaceActions>
  }
  function updateEta(item) { setEditor({ title: 'Update Delivery ETA', kind: 'eta', item }) }
  function escalate(item) {
    confirm('Escalate shipment', 'Record a follow-up for ' + item.id + '.', () => {
      setDeliveries((current) => current.map((row) => row.id === item.id ? { ...row, escalated: true } : row))
      setNotice('Shipment escalation recorded in the preview.')
    })
  }

  const supplierCells = (item) => [item.name + ' · ' + item.id, item.contact + ' · ' + item.phone, item.category, item.terms, item.performance == null ? '—' : item.performance + '% on time', item.status]
  const orderCells = (item) => [item.id, supplierName(item.supplierId), item.buyer, date(item.created) + ' / ' + date(item.expected), money(item.amount), item.status, item.received + '%']
  const deliveryCells = (item) => {
    const order = orderFor(item.orderId)
    return [item.orderId + ' · ' + item.id, supplierName(order?.supplierId), date(item.eta) + (item.time ? ' · ' + item.time : ''), order?.warehouse + ' · ' + item.dock, item.quantity, item.flag]
  }
  const requestCells = (item) => [item.id + ' · ' + item.orderId, money(orderFor(item.orderId)?.amount ?? 0), item.stage, item.assignee, date(item.submitted)]
  const registers = {
    suppliers: { items: suppliers, cells: supplierCells, headers: ['Supplier / ID', 'Primary contact', 'Category', 'Terms', 'Performance', 'Status'], filters: [['category', 'Category', 'All categories'], ['status', 'Status', 'All statuses'], ['terms', 'Payment terms', 'Payment terms']], search: 'Search supplier, ID or contact' },
    orders: { items: orders, cells: orderCells, headers: ['Purchase order', 'Supplier', 'Buyer', 'Created / expected', 'Amount · RWF', 'Status', 'Received'], filters: [['buyer', 'Buyer', 'All buyers'], ['expected', 'Expected delivery', 'Expected delivery'], ['warehouse', 'Warehouse', 'All warehouses']], search: 'Search purchase order or supplier' },
    deliveries: { items: deliveries, cells: deliveryCells, headers: ['Purchase order / shipment', 'Supplier', 'ETA', 'Destination', 'Ordered / received', 'Delivery flag'], filters: [['destination', 'Destination', 'All destinations'], ['eta', 'ETA date', 'ETA date']], search: 'Search PO, supplier or shipment' },
    approvals: { items: approvals, cells: requestCells, headers: ['Request / PO', 'Amount · RWF', 'Current stage', 'Assignee', 'Submitted'], filters: [['stage', 'Stage', 'All stages']], search: 'Search request or PO' },
  }
  const register = registers[view]
  const tabs = view === 'approvals' ? ['My submissions', 'Pending', 'Approved', 'Returned'] : view === 'deliveries' ? ['All open', 'On time', 'Late', 'Partially received'] : ['All', ...orderStatuses]
  const matchStatus = (item, value) => !value || value === tabs[0] || (view === 'deliveries'
    ? value === 'Partially received' ? orderFor(item.orderId)?.status === value : item.flag === value
    : item.status === value)
  const filterValue = (item, key) => key === 'destination' ? orderFor(item.orderId)?.warehouse : item[key]
  const filtered = register?.items.filter((item) => matchStatus(item, status)
    && Object.entries(filters).every(([key, value]) => !value || filterValue(item, key) === value)
    && register.cells(item).join(' ').toLowerCase().includes(query.trim().toLowerCase())) ?? []
  const pageCount = Math.max(1, Math.ceil(filtered.length / 25))
  const currentPage = Math.min(page, pageCount)
  const shown = filtered.slice((currentPage - 1) * 25, currentPage * 25)
  const selectedApproval = view === 'approvals' && (filtered.find(({ id }) => id === recordId) ?? filtered[0])
  const pending = approvals.filter(({ status }) => status === 'Pending')
  const metrics = {
    overview: [['Committed spend', '38.4M RWF', 'October · 72% of purchasing budget'], ['Open purchase orders', '21', 'October snapshot'], ['Expected this week', '9', '14,160,000 RWF inbound'], ['On-time deliveries', '94.2%', 'Up 2.1 points vs September']],
    suppliers: [['Active suppliers', '39', '42 registered supplier accounts'], ['Preferred partners', '4', 'Verified quality and delivery'], ['On-time delivery', '94.2%', 'Across the last 90 days'], ['Compliance review', '2', 'Documents expire within 30 days']],
    orders: [['Open commitments', '38.4M RWF', 'October snapshot'], ['Pending approvals', pending.length, 'In this preview'], ['Partially received', orders.filter(({ status }) => status === 'Partially received').length, 'Recorded by Store Managers'], ['Draft orders', orders.filter(({ status }) => status === 'Draft').length, 'Ready for buyer review']],
    deliveries: [['Open deliveries', '12', 'October snapshot'], ['Partially delivered', '5', 'Supplier follow-up required'], ['Late shipments', '2', 'Escalate revised ETAs'], ['Due tomorrow', '3', 'Kigali Main · 26 Oct']],
    approvals: [['Pending requests', pending.length, 'Submitted by Procurement'], ['Awaiting Finance', pending.filter(({ stage }) => stage === 'Finance review').length, 'Budget and compliance review'], ['Awaiting Director', pending.filter(({ stage }) => stage === 'Director review').length, 'Commitments above 5M RWF'], ['Average review time', '1.4 days', 'October snapshot']],
  }
  const detail = supplierDetail || orderDetail || deliveryDetail
  const approvalPolicy = <Panel title="Approval Policy & Thresholds"><EventDetails labels={['Up to 5M RWF', 'Above 5M RWF', 'After approval']}
    values={['Finance approval', 'Finance review → Director approval', 'Procurement sends the approved order to the supplier']} /></Panel>

  const registerView = register && <>
    <div className="admin-filters sales-filters">
      <Search label={register.search} value={query} onChange={(value) => { setQuery(value); setPage(1) }} />
      {register.filters.map(([key, label, empty]) => <Select key={key} label={label} empty={empty} values={unique(register.items.map((item) => filterValue(item, key)))}
        value={filters[key] ?? ''} formatOption={['eta', 'expected'].includes(key) ? date : undefined}
        onChange={(value) => { setFilters((current) => ({ ...current, [key]: value })); setPage(1) }} />)}
      <AdminButton icon="download" onClick={() => downloadCsv('t-kay-procurement-' + view + '.csv', register.headers, filtered.map(register.cells))}>Export</AdminButton>
    </div>
    <div className="card sales-panel sales-directory">
      <Table label={title} headers={view === 'approvals' ? register.headers : [...register.headers, 'Actions']} rows={shown.map((item) => {
        const [reference, ...cells] = register.cells(item)
        return [item.id, [<a data-row-details className="sales-record-link" href={href(view, item.id)}>{reference}</a>, ...cells,
          ...(view === 'orders' ? [orderActions(item)] : view === 'suppliers' ? [<WorkspaceActions id={item.id} label={item.name}>
            <button onClick={() => create('supplier', item)}>Edit</button><button className="sales-delete" onClick={() => removeSupplier(item)}>Delete</button>
          </WorkspaceActions>] : view === 'deliveries' ? [<WorkspaceActions id={item.id} label={item.id}>
            <button onClick={() => updateEta(item)}>Update ETA</button>
            {item.flag === 'Late' && <button disabled={item.escalated} onClick={() => escalate(item)}>Escalate</button>}
          </WorkspaceActions>] : []),
        ], selectedApproval?.id === item.id]
      })} />
      <div className="admin-pagination"><small>Showing {shown.length} of {filtered.length} records · 25 per page</small><div className="actions">
        <AdminButton disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</AdminButton><small>{currentPage}</small><AdminButton disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next</AdminButton>
      </div></div>
    </div>
  </>

  return <main className={'admin-layout sales-layout' + (orderDetail ? ' procurement-print-order' : '')}>
    <aside className="admin-sidebar sales-sidebar">
      <Brand href={import.meta.env.BASE_URL} name="T-Kay Integrated" subtitle="Business Platform · AUCA" />
      <div className="admin-workspace-label"><small>Current workspace</small><strong>Procurement Team</strong></div>
      <nav className="admin-nav" aria-label="Procurement workspace"><small>Workspace</small>
        {sections.map(([id, label, icon]) => <a key={id} href={href(id)} aria-current={view === id ? 'page' : orderForm && id === 'orders' ? 'location' : undefined}><Icon name={icon} />{titleCase(label)}</a>)}
      </nav>
      <div className="admin-sidebar-end">
        <a className="workspace-profile-link" href={href('settings')} aria-current={view === 'settings' ? 'page' : undefined}>Profile &amp; Settings</a>
        <WorkspaceLogout />
        <div className="admin-support"><strong>Need assistance?</strong><p>Contact the ERP support desk for help.</p></div>
      </div>
    </aside>
    <div className="sales-main">
      <header className="sales-header admin-top">
        <div><small>Procurement Team / {titleCase(title)}</small><h1>{titleCase(heading)}</h1></div>
        <div className="actions">
          <WorkspaceSearch entries={[...sections.map(([id, label]) => ({ label: titleCase(label), url: href(id) })), { label: 'Profile & Settings', url: href('settings') },
            ...suppliers.map((item) => ({ label: item.name, context: item.id + ' · ' + item.contact, url: href('suppliers', item.id) })),
            ...orders.map((item) => ({ label: item.id, context: supplierName(item.supplierId) + ' · ' + item.status, url: href('orders', item.id) })),
            ...deliveries.map((item) => ({ label: item.id, context: item.orderId + ' · ' + supplierName(orderFor(item.orderId)?.supplierId), url: href('deliveries', item.id) })),
            ...approvals.map((item) => ({ label: item.id, context: item.orderId + ' · ' + item.assignee, url: href('approvals', item.id) })),
          ]} />
          <AdminButton icon="bell" aria-label="Notifications" aria-haspopup="dialog" onClick={() => setEditor({ title: 'Notifications', kind: 'notifications' })} />
          <a className="sales-identity" href={href('settings')}><strong>{profile.firstName} {profile.lastName}</strong><small>Procurement officer</small></a>
        </div>
      </header>
      <div className="admin-content sales-content">
        {view === 'settings' && <AccountSettings identity={identity} profile={profile} onSave={setProfile} />}
        {view !== 'settings' && !orderForm && <div className="admin-heading sales-intro">
          <div>{detail ? <>
            {orderDetail && <p>{supplierName(orderDetail.supplierId)} · Created {date(orderDetail.created)} · Buyer {orderDetail.buyer}</p>}
            <a className="text-button" href={href(view)}>Back to {titleCase(title)}</a>
          </> : <><p>{description}</p><small>T-Kay Investment Ltd · Rwanda · Sample snapshot, 25 Oct 2026 · Currency RWF</small></>}</div>
          {!detail && ['overview', 'orders', 'suppliers'].includes(view) && <AdminButton primary icon="userAdd" onClick={() => create(view === 'suppliers' ? 'supplier' : 'order')}>
            {view === 'suppliers' ? 'Add Supplier' : 'Create Purchase Order'}
          </AdminButton>}
        </div>}
        {orderForm && <>
          <div className="admin-heading sales-intro"><p>Set the supplier, delivery destination, and quantities for this order.</p></div>
          {(!recordId || orderFor(recordId)?.status === 'Draft')
            ? <PurchaseOrderForm key={route} suppliers={suppliers.filter(({ status }) => status !== 'Archived')}
                order={orderFor(recordId)} backTo={procurementUrl + '#' + formOrigin.current} onSave={savePurchaseOrder} />
            : <a className="text-button" href={href('orders')}>Back to Purchase Orders</a>}
        </>}
        {notice && <p className="settings-notice sales-notice" role="status">{notice}</p>}
        {!detail && metrics[view] && <div className="admin-metrics" aria-label="Procurement summary">{metrics[view].map(([label, value, note]) => <div key={label} className="card admin-metric"><div>{titleCase(label)}</div><strong>{value}</strong><small>{note}</small></div>)}</div>}
        {view === 'overview' && <>
          <Panel title="Purchase Order Status" note="Preview records"><StatusTabs options={tabs} selected={status || tabs[0]} counts={(value) => orders.filter((item) => matchStatus(item, value)).length} onSelect={setStatus} /></Panel>
          <div className="sales-dashboard-grid">
            <div>
              <Panel title="Expected Receipts & Recent POs">
                <Table label="Recent purchase orders" headers={['Purchase order', 'Supplier', 'Expected', 'Value · RWF', 'Status']} rows={orders
                  .filter((item) => matchStatus(item, status) && orderCells(item).join(' ').toLowerCase().includes(query.trim().toLowerCase())).slice(0, 7)
                  .map((item) => [item.id, [<a data-row-details className="sales-record-link" href={href('orders', item.id)}>{item.id}</a>, supplierName(item.supplierId), date(item.expected), money(item.amount), item.status]])} />
              </Panel>
              <Panel title="Supplier Performance" note="Rolling 90 days">{suppliersSample.slice(0, 2).map((item) => <div key={item.id}>
                <div className="sales-target"><strong>{item.name}</strong><strong>{item.performance}% on time</strong></div>
                <progress max="100" value={item.performance} aria-label={item.name + ' on-time delivery'} />
              </div>)}</Panel>
            </div>
            <div>
              <Panel title="Pending Approvals" note={pending.length + ' preview requests'}><ul className="sales-followups">{pending.slice(0, 3).map((item) => <li key={item.id}>
                <a className="text-button" href={href('approvals', item.id)}>● {item.orderId} · {money(orderFor(item.orderId)?.amount ?? 0)} RWF</a><p>{item.stage} · {item.assignee}</p>
              </li>)}</ul></Panel>
              <Panel title="Delivery Risk"><ul className="sales-stock">{deliveries.filter((item) => item.flag === 'Late' || orderFor(item.orderId)?.status === 'Partially received').map((item) => <li key={item.id} className={item.flag === 'Late' ? 'sales-delete-alert' : 'sales-information'}>
                <a className="sales-record-link" href={href('deliveries', item.id)}><strong>{item.orderId} · {item.flag === 'Late' ? 'Late shipment' : 'Partial receipt'}</strong></a><p>{date(item.eta)} · {orderFor(item.orderId)?.warehouse}</p>
              </li>)}</ul></Panel>
            </div>
          </div>
        </>}
        {register && !detail && view !== 'suppliers' && <StatusTabs options={tabs} selected={status || tabs[0]} counts={(value) => register.items.filter((item) => matchStatus(item, value)).length}
          onSelect={(value) => { setStatus(value); setPage(1) }} />}
        {register && !detail && (view === 'approvals' ? <div className="sales-dashboard-grid">
          <div>{registerView}{approvalPolicy}</div>
          <div>{selectedApproval && <Panel title={selectedApproval.id + ' · Request detail'} note={selectedApproval.status}>
            <EventDetails labels={['Purchase order', 'Supplier', 'Value · RWF', 'Submitted by', 'Assignee', 'Current stage']}
              values={[<a className="sales-record-link" href={href('orders', selectedApproval.orderId)}>{selectedApproval.orderId}</a>, supplierName(orderFor(selectedApproval.orderId)?.supplierId), money(orderFor(selectedApproval.orderId)?.amount ?? 0), buyer, selectedApproval.assignee, selectedApproval.stage]} />
            <ActivityList events={[
              ['Submitted for approval', date(selectedApproval.submitted) + ' · ' + buyer],
              [selectedApproval.stage, selectedApproval.assignee + ' · ' + selectedApproval.status],
            ]} />
            {selectedApproval.status === 'Pending' && <div className="actions">
              <AdminButton primary onClick={() => confirm('Record reminder', 'Record a follow-up for ' + selectedApproval.assignee + '.', () => setNotice('Approval reminder recorded in the preview.'))}>Send Reminder</AdminButton>
              <AdminButton onClick={() => withdraw(selectedApproval)}>Withdraw Request</AdminButton>
            </div>}
          </Panel>}
          <div className="sales-information">Finance and Directors make final approval decisions.</div></div>
        </div> : registerView)}
        {supplierDetail && <>
          <div className="actions"><AdminButton onClick={() => create('supplier', supplierDetail)}>Edit Supplier</AdminButton><AdminButton onClick={() => removeSupplier(supplierDetail)}>Delete Supplier</AdminButton></div>
          <Panel title="Supplier Details"><EventDetails labels={[...register.headers, 'TIN', 'Email', 'Address', 'Lead time']}
            values={[...supplierCells(supplierDetail), supplierDetail.tin || '—', supplierDetail.email || '—', supplierDetail.address || '—',
              supplierDetail.leadTime ? supplierDetail.leadTime + ' working days' : '—']} /></Panel>
          <Panel title="Linked Purchase Orders"><Table label="Linked purchase orders" headers={registers.orders.headers} rows={orders.filter(({ supplierId }) => supplierId === supplierDetail.id).map((item) => [item.id, [<a data-row-details className="sales-record-link" href={href('orders', item.id)}>{item.id}</a>, ...orderCells(item).slice(1)]])} /></Panel>
        </>}
        {orderDetail && <PurchaseOrderDetail order={orderDetail} supplier={supplierFor(orderDetail.supplierId)}
          shipment={deliveries.find(({ orderId }) => orderId === orderDetail.id)}
          requests={approvals.filter(({ orderId }) => orderId === orderDetail.id)}
          onEdit={() => create('order', orderDetail)} onSubmit={() => submitOrder(orderDetail)}
          onWithdraw={withdraw} onSend={() => markSent(orderDetail)} onAmend={() => requestAmendment(orderDetail)} />}
        {view === 'deliveries' && (deliveryDetail || deliveries[0]) && (() => {
          const item = deliveryDetail || deliveries[0]
          const order = orderFor(item.orderId)
          return <div className="sales-overview-bottom">
            <Panel title={'Shipment ' + item.id} note={item.flag}><EventDetails labels={register.headers} values={deliveryCells(item)} />
              <ActivityList events={[
                ...(item.history ?? []),
                ['Expected at receiving dock', date(item.eta) + (item.time ? ' · ' + item.time : '') + ' · ' + order.warehouse],
                ...(item.escalated ? [['Escalation recorded', 'Procurement follow-up requested']] : []),
              ]} />
              <div className="actions"><AdminButton onClick={() => updateEta(item)}>Update ETA</AdminButton><a className="button" href={href('orders', item.orderId)}>View Purchase Order</a></div>
            </Panel>
            <Panel title="Warehouse Coordination"><EventDetails labels={['Receiving location', 'Dock', 'Receiver', 'Destination bins', 'Carrier', 'Discrepancy', 'Supplier contact']}
              values={[order.warehouse, item.dock, item.receiver ?? '—', item.bins ?? '—', item.carrier ?? '—', item.discrepancy ?? '—', supplierFor(order.supplierId)?.contact ?? '—']} />
              <p className="sales-information">Store Managers verify goods and record receipts. Procurement coordinates supplier follow-up and ETAs.</p>
            </Panel>
          </div>
        })()}
        {!detail && view === 'suppliers' && <div className="sales-information"><strong>Supplier records and purchase history</strong><p>Suppliers with linked purchase orders can be archived to preserve their history.</p></div>}
        {!detail && view === 'orders' && <div className="sales-information"><strong>Clear ownership at every stage</strong><p>Procurement submits orders, Finance and Directors review them, and Store Managers record receipts.</p></div>}
        <footer className="sales-footer"><small>T-Kay Investment Ltd × AUCA · Integrated Business Management Platform</small><small>Sample update · 08:42 CAT</small></footer>
      </div>
    </div>
    <dialog className="admin-action-dialog sales-quotation-dialog" ref={dialog} aria-labelledby="procurement-dialog-title" onClose={() => setEditor(null)}>
      {editor?.kind === 'notifications' ? <div className="admin-action-form"><header className="user-editor-header"><h2 id="procurement-dialog-title">Notifications</h2><AdminButton aria-label="Close dialog" onClick={close}>✕</AdminButton></header><div className="user-editor-body">
        <EventDetails labels={['Pending approvals', 'Late shipments']} values={[pending.length, deliveries.filter(({ flag }) => flag === 'Late').length]} />
      </div></div> : editor && <ProcurementEditor editor={editor} suppliers={suppliers} onClose={close} onSave={save} />}
    </dialog>
  </main>
}
