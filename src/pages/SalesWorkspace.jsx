import { titleCase } from '../utils/titleCase.js'
import SalesActions from '../components/WorkspaceActions.jsx'
import AccountSettings from '../components/AccountSettings.jsx'
import { InventoryAvailabilityPage, SalesRegisters } from '../components/SalesRegisters.jsx'
import { useEffect, useRef, useState } from 'react'
import { AdminButton, WorkspaceLogout, WorkspaceSearch } from '../components/AdminShell.jsx'
import AdminActionForm from '../components/AdminActionForm.jsx'
import { Brand, salesUrl } from '../components/PageHeader.jsx'
import Icon from '../components/Icon.jsx'
import { downloadCsv } from '../utils/downloadCsv.js'
import { EventDetails, Search, Select, Table } from './AdminRecordsPages.jsx'
import { customersSample, inventorySample, invoicesSample, ordersSample, owners, quotationsSample, salesperson, stock, warehouses } from './salesData.js'
import '../styles/sales.css'

const sections = [
  ['overview', 'Overview', 'grid'], ['customers', 'Customers', 'customers'],
  ['quotations', 'Quotations', 'reporting'], ['orders', 'Sales orders', 'sales'],
  ['invoices', 'Invoices', 'expenses'], ['inventory', 'Inventory availability', 'inventory'],
  ['settings', 'Account settings', 'settings'],
]
const workspaceLink = (id) => salesUrl + '#' + id
const creationPages = {
  'add-customer': { kind: 'customer', title: 'Add Customer', destination: 'customers', details: 'Customer details', description: 'Add a customer account and assign an account owner.', action: 'Save customer', notice: 'Customer added.' },
  'create-quotation': { kind: 'quotation', title: 'Create Quotation', destination: 'quotations', notice: 'Draft quotation created.' },
  'create-order': { kind: 'order', title: 'Create Sales Order', destination: 'orders', details: 'Order details', description: 'Choose a customer and warehouse for the draft order.', action: 'Save draft', notice: 'Draft sales order created.' },
  'generate-invoice': { kind: 'invoice', title: 'Generate Invoice', destination: 'invoices', details: 'Invoice details', description: 'Choose an eligible sales order to generate a draft invoice.', action: 'Generate draft', notice: 'Draft invoice generated.' },
}
const salesIdentity = { role: 'Sales Manager', department: 'Sales', workspace: 'Sales Team', email: 'aline.niyonsenga@example.com' }
const stats = {
  overview: [['Sales this month', '42.8M RWF', 'Up 12.4% vs September'], ['Open pipeline', '18.6M RWF', '12 quotations · 5 follow-ups'], ['Orders to fulfill', '18', '3 awaiting approval'], ['Outstanding invoices', '8.6M RWF', '2.95M overdue · Finance managed']],
  customers: [['Active accounts', '54', '68 customer accounts across Rwanda'], ['Outstanding', '8.6M RWF', 'Open balances · Finance verified'], ['Overdue balance', '2.95M RWF', '1 account requires follow-up'], ['My accounts', '28', 'Owner · ' + salesperson]],
  quotations: [['Open quotations', '12', '18,600,000 RWF in pipeline'], ['Acceptance rate', '64%', 'Up 8 points vs September'], ['Follow up today', '5', '2 offers expire within 48 hours'], ['Converted this month', '18', '32,450,000 RWF ordered']],
}
const descriptions = {
  overview: 'Good morning, Aline. Your customers, pipeline and next actions in one place.',
  customers: 'Manage customer relationships, account contacts and credit exposure.',
  quotations: 'Prepare accurate offers, follow up with customers and convert accepted quotations to orders.',
  orders: 'Review orders and their approval and fulfillment status.',
  invoices: 'Review issued invoices and payment status.',
  inventory: 'Check stock levels before quoting or confirming delivery.',
}
const customerHeaders = ['Customer / account ID', 'Primary contact', 'District', 'Balance · RWF', 'Account owner', 'Status']
const quoteHeaders = ['Quotation', 'Customer', 'Created', 'Valid until', 'Amount · RWF', 'Status']
const money = (value) => new Intl.NumberFormat('en').format(value)
const shortDate = (value) => value ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value)) : '—'
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Kigali', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
const unique = (values) => [...new Set(values)].sort()
const match = (values, query) => values.join(' ').toLowerCase().includes(query.trim().toLowerCase())

function Panel({ title, note, children }) {
  return <section className="card sales-panel" aria-label={title}><h2>{titleCase(title)}</h2>{note && <p className="records-caption">{note}</p>}{children}</section>
}

function SalesChart() {
  const values = [5.2, 8.4, 7.3, 11.2, 10.7]
  const periods = ['01–05', '06–10', '11–15', '16–20', '21–25']
  return (
    <Panel title="October Sales Performance" note="01–25 Oct 2026">
      <ol className="sales-chart" aria-label="Sales by five-day period in millions of Rwandan francs">
        {periods.map((period, index) => <li key={period}><div className="sales-chart-bar" style={{ '--sales-bar': values[index] / 11.2 * 78 + '%' }}><span>{values[index]}M</span></div><small>{period}</small></li>)}
      </ol>
      <div className="sales-target"><strong>Monthly target attainment</strong><strong>86%</strong></div>
      <progress aria-label="Monthly target attainment" max={50000000} value={42800000} />
      <p className="records-caption">42,800,000 of 50,000,000 RWF · 7.2M remaining</p>
    </Panel>
  )
}

function BlockedCustomerDialog({ item, transactions, onClose, onArchive }) {
  const archived = item.status === 'Archived'
  return (
    <div className="admin-action-form">
      <header className="user-editor-header">
        <div><h2 id="sales-dialog-title">Delete Customer?</h2><p>{item.name} · {item.id}</p></div>
        <AdminButton aria-label="Close dialog" onClick={onClose}>✕</AdminButton>
      </header>
      <div className="user-editor-body">
        <div className="sales-delete-alert">
          <strong>Deletion blocked · linked transactions</strong>
          <p>This customer has {transactions.length} linked transactions, including {transactions.slice(0, 3).map(({ id }) => id).join(', ')}.</p>
        </div>
        <EventDetails labels={['Customer', 'Outstanding balance', 'Account owner']}
          values={[item.name, money(item.balance) + ' RWF', item.owner]} />
        <div className="sales-delete-eligibility">
          <strong>Deletion eligibility</strong>
          <p>Blocked while linked transactions exist.</p>
          <small>{archived ? 'This customer is already archived.' : 'Archiving stops new sales and preserves contacts, balances, and transaction history.'}</small>
        </div>
      </div>
      <footer className="user-editor-footer">
        <div className="actions">
          <AdminButton onClick={onClose}>Cancel</AdminButton>
          <AdminButton onClick={onArchive} disabled={archived}>Archive Customer</AdminButton>
          <AdminButton disabled>Delete Customer</AdminButton>
        </div>
      </footer>
    </div>
  )
}

function CustomerPage({ item, transactions, onEdit, onDelete, onQuote, onSaveNote }) {
  const recent = transactions.map((record) => ({ ...record, activityDate: record.created || record.date || record.issued }))
    .sort((first, second) => (second.activityDate || '').localeCompare(first.activityDate || ''))
  const completedOrders = recent.filter(({ id, status }) => id.startsWith('SO-') && ['Confirmed', 'Picking', 'Dispatched', 'Delivered'].includes(status))
  const salesTotal = completedOrders.reduce((total, { amount }) => total + amount, 0)
  const metrics = [
    ['Outstanding balance', money(item.balance) + ' RWF'],
    ['Confirmed sales', money(salesTotal) + ' RWF', completedOrders.length + ' orders in the preview'],
    ['Credit limit', item.creditLimit == null ? '—' : money(item.creditLimit) + ' RWF', item.paymentTerms],
    ['Relationship owner', item.owner],
  ]
  return (
    <>
      <div className="admin-heading sales-intro">
        <div><p>{item.id} · {item.status}</p><a className="text-button" href={salesUrl + '#customers'}>Back to Customers</a></div>
        <AdminButton primary disabled={item.status === 'Archived'} onClick={onQuote}>Create Quotation</AdminButton>
      </div>
      <div className="actions">
        <AdminButton primary onClick={onEdit}>Edit Customer</AdminButton>
        <button className="button sales-delete-customer" type="button" onClick={onDelete}>Delete Customer</button>
      </div>
      <div className="admin-metrics">{metrics.map(([label, value, note]) => (
        <div className="card admin-metric" key={label}><div>{label}</div><strong>{value}</strong>{note && <small>{note}</small>}</div>
      ))}</div>
      <div className="sales-customer-detail">
        <div>
          <Panel title="Contacts & Account Details">
            <EventDetails labels={['Primary contact', 'Phone', 'Email', 'Billing address', 'District', 'TIN', 'Payment terms', 'Account owner']}
              values={[item.contact, item.phone, item.email ?? '—', item.billingAddress ?? '—', item.district, item.tin ?? '—', item.paymentTerms ?? '—', item.owner]} />
          </Panel>
          <Panel title="Relationship Activity">
            {recent.length ? <ul className="sales-followups">{recent.slice(0, 3).map(({ id, activityDate, status }) => (
              <li key={id}><strong>{status}</strong><p>{id} · {shortDate(activityDate)}</p></li>
            ))}</ul> : <p className="records-caption">No activity yet.</p>}
          </Panel>
        </div>
        <div>
          <Panel title="Linked Quotations, Orders & Invoices">
            <Table label="Linked customer transactions" headers={['Reference', 'Date', 'Total · RWF', 'Status']}
              rows={recent.map(({ id, activityDate, amount, status }) => [id, [id, shortDate(activityDate), money(amount), status]])} />
          </Panel>
          <Panel title="Account Notes">
            <form className="sales-note-form" onSubmit={(event) => {
              event.preventDefault()
              onSaveNote(new FormData(event.currentTarget).get('note').trim())
            }}>
              <label className="setting-field">Relationship Note<textarea name="note" defaultValue={item.note ?? ''} rows={3} /></label>
              <AdminButton primary type="submit">Update Note</AdminButton>
            </form>
          </Panel>
          {recent.length > 0 && <p className="sales-information">This account has linked transactions and is protected from deletion.</p>}
        </div>
      </div>
    </>
  )
}

function InvoiceItems({ document }) {
  return (
    <>
      {document.lines?.length ? <Table label="Invoice line items" headers={['Description', 'Quantity', 'Unit price · RWF', 'Total · RWF']}
        rows={document.lines.map(({ sku, quantity, price }, index) => [index, [
          sku + ' · ' + (inventorySample.find((item) => item.sku === sku)?.product ?? sku), quantity, money(price), money(quantity * price),
        ]])} /> : <p className="records-caption">The source order has a recorded total only.</p>}
      <div className="sales-quote-totals">
        <EventDetails labels={document.subtotal == null ? ['Total'] : ['Subtotal', 'VAT · ' + document.taxRate + '%', 'Total']}
          values={(document.subtotal == null ? [document.amount] : [document.subtotal, document.tax, document.amount]).map((amount) => money(amount) + ' RWF')} />
      </div>
    </>
  )
}

function InvoiceDialog({ orders, customers, initialOrder, onClose, onSave }) {
  const [orderId, setOrderId] = useState(initialOrder?.id ?? '')
  const [terms, setTerms] = useState('7')
  const [issued, setIssued] = useState(today)
  const [dueOverride, setDueOverride] = useState(null)
  const [error, setError] = useState('')
  const order = orders.find(({ id }) => id === orderId)
  const account = customers.find(({ id }) => id === order?.customerId)
  const dueDate = new Date(issued + 'T00:00:00Z')
  dueDate.setUTCDate(dueDate.getUTCDate() + Number(terms))
  const due = dueOverride ?? (issued ? dueDate.toISOString().slice(0, 10) : '')
  return (
    <form className="admin-action-form" onSubmit={(event) => {
      event.preventDefault()
      const email = new FormData(event.currentTarget).get('email').trim()
      setError(onSave({ orderId, terms, issued, due, email }, event.nativeEvent.submitter?.value === 'issue') ?? '')
    }}>
      <header className="user-editor-header">
        <div><h2 id="sales-dialog-title">Generate Invoice</h2><p>Create an invoice from a sales order · RWF</p></div>
        <AdminButton aria-label="Close dialog" onClick={onClose}>✕</AdminButton>
      </header>
      <div className="user-editor-body">
        <div className="sales-customer-fields">
          <label className="setting-field">Sales Order *
            <select value={orderId} required onChange={(event) => setOrderId(event.target.value)}>
              <option value="" disabled>Select an Eligible Order</option>
              {orders.map((item) => <option key={item.id} value={item.id}>{item.id} · {customers.find(({ id }) => id === item.customerId)?.name} · {money(item.amount)} RWF</option>)}
            </select>
          </label>
        </div>
        <div className="sales-invoice-dates sales-customer-fields">
          <label className="setting-field">Terms *<select value={terms} onChange={(event) => { setTerms(event.target.value); setDueOverride(null) }}>
            <option value="0">Due on Receipt</option><option value="7">Net 7</option><option value="14">Net 14</option><option value="30">Net 30</option>
          </select></label>
          <label className="setting-field">Issue Date *<input type="date" value={issued} onChange={(event) => { setIssued(event.target.value); setDueOverride(null) }} required /></label>
          <label className="setting-field">Due Date *<input type="date" min={issued} value={due} onChange={(event) => setDueOverride(event.target.value)} required /></label>
        </div>
        {order && <InvoiceItems document={order} />}
        <div className="sales-customer-fields"><label className="setting-field">Bill-to Email *
          <input key={orderId} name="email" type="email" required defaultValue={account?.email ?? ''} />
        </label></div>
        <p className="sales-information">Finance records payments. Invoice generation leaves the order balance outstanding.</p>
        {error && <p className="user-form-error" role="alert">{error}</p>}
      </div>
      <footer className="user-editor-footer"><small>* Required fields</small><div className="actions">
        <AdminButton onClick={onClose}>Cancel</AdminButton>
        <AdminButton type="submit" disabled={!order}>Create Draft</AdminButton>
        <AdminButton type="submit" primary value="issue" disabled={!order}>Issue Invoice</AdminButton>
      </div></footer>
    </form>
  )
}

function InvoiceDocument({ item, account, order }) {
  const document = item.lines || item.subtotal != null ? item : { ...order, ...item }
  const billTo = item.billTo ?? account
  return (
    <section className="card sales-panel sales-invoice-document">
      <div className="sales-invoice-heading">
        <div><h2>T-Kay Investment Ltd</h2><p>Kigali, Rwanda</p></div>
        <div><strong>Invoice</strong><p>{item.id} · {item.status}</p></div>
      </div>
      <div className="user-field-pair">
        <div><small>Bill to</small><h3>{billTo?.name ?? 'Customer'}</h3>
          {[billTo?.contact, billTo?.billingAddress, item.email ?? billTo?.email, billTo?.tin && 'TIN ' + billTo.tin].filter(Boolean).map((line, index) => <p key={index}>{line}</p>)}
        </div>
        <EventDetails labels={['Issue date', 'Due date', 'Payment terms', 'Sales order']}
          values={[shortDate(item.issued), shortDate(item.due), item.paymentTerms ?? billTo?.paymentTerms ?? '—', item.orderId]} />
      </div>
      <InvoiceItems document={document} />
      <EventDetails labels={['Payment received', 'Balance due']}
        values={[money(item.status === 'Void' ? 0 : item.amount - item.balance) + ' RWF', money(item.balance) + ' RWF']} />
    </section>
  )
}

function SalesOrderPage({ item, account, invoice, quotation, onViewInvoice, onEdit, onSubmit, onAmend, onCancel }) {
  return (
    <>
      <div className="admin-heading sales-intro">
        <div><p>{account?.name ?? 'Customer'} · Created {shortDate(item.date)}</p><a className="text-button" href={salesUrl + '#orders'}>Back to Sales Orders</a></div>
      </div>
      <div className="actions">
        <strong className="sales-order-status">{item.status}</strong>
        {invoice && <AdminButton primary onClick={onViewInvoice}>View Linked Invoice</AdminButton>}
        {['Draft', 'Awaiting approval'].includes(item.status) && <AdminButton onClick={onEdit}>Edit Order</AdminButton>}
        {item.status === 'Draft' && <AdminButton primary onClick={onSubmit}>Submit for Approval</AdminButton>}
        {item.status === 'Confirmed' && <AdminButton disabled={item.amendmentRequested} onClick={onAmend}>{item.amendmentRequested ? 'Amendment Requested' : 'Request Amendment'}</AdminButton>}
        {['Draft', 'Awaiting approval', 'Confirmed'].includes(item.status) && <button type="button" className="button sales-delete-customer" disabled={item.cancellationRequested} onClick={onCancel}>{item.cancellationRequested ? 'Cancellation Requested' : 'Cancel Order'}</button>}
      </div>
      <div className="sales-dashboard-grid">
        <div>
          <Panel title="Customer & Delivery">
            <EventDetails labels={['Customer', 'Contact', 'Delivery address', 'Warehouse', 'Requested delivery', 'Quotation source']}
              values={[account ? account.name + ' · ' + account.id : '—', account ? account.contact + ' · ' + account.phone : '—', item.deliveryAddress || '—', item.warehouse, shortDate(item.deliveryDate), quotation?.id ?? 'Direct order']} />
          </Panel>
          <Panel title="Order Line Items" note="Prices exclude VAT · RWF">
            {item.lines?.length ? <Table label="Order line items" headers={['Product / SKU', 'Quantity', 'Unit price', 'Line total']}
              rows={item.lines.map(({ sku, quantity, price }, index) => [index, [sku + ' · ' + (inventorySample.find((product) => product.sku === sku)?.product ?? sku), quantity, money(price), money(quantity * price)]])} />
              : <p className="records-caption">This order has a recorded total only.</p>}
            <div className="sales-quote-totals">
              <EventDetails labels={item.subtotal == null ? ['Total'] : ['Subtotal', 'VAT · ' + item.taxRate + '%', 'Total']}
                values={(item.subtotal == null ? [item.amount] : [item.subtotal, item.tax, item.amount]).map((amount) => money(amount) + ' RWF')} />
            </div>
          </Panel>
        </div>
        <div>
          <Panel title="Fulfillment Timeline">
            <ul className="sales-followups">
              <li><strong>Order created</strong><p>{shortDate(item.date)}</p></li>
              <li><strong>{item.status}</strong><p>{item.fulfillment}</p></li>
              {item.deliveryDate && <li><strong>Requested delivery</strong><p>{shortDate(item.deliveryDate)}</p></li>}
            </ul>
          </Panel>
          <Panel title="Approval & Payment Context">
            <EventDetails labels={['Approval status', 'Payment status', 'Linked invoice', 'Paid', 'Balance']}
              values={[item.status, item.payment, invoice?.id ?? '—', invoice ? money(invoice.amount - invoice.balance) + ' RWF' : '—', invoice ? money(invoice.balance) + ' RWF' : '—']} />
          </Panel>
        </div>
      </div>
    </>
  )
}

function SalesDocumentDialog({ title, customers, record, creating, duplicating, onSave, onClose, quotations = [] , isOrder = false }) {
  const [customerId, setCustomerId] = useState(record?.customerId ?? '')
  const [quotationId, setQuotationId] = useState(record?.quotationId ?? '')
  const [warehouse, setWarehouse] = useState(record?.warehouse ?? warehouses[0])
  const nextLine = useRef(record?.lines?.length ?? 1)
  const [lines, setLines] = useState(() => record?.lines?.map((line, id) => ({ ...line, id })) ?? [{ id: 0, sku: '', quantity: '', price: '' }])
  const [taxRate, setTaxRate] = useState(record?.taxRate ?? 18)
  const [error, setError] = useState('')
  const subtotal = lines.reduce((total, line) => total + Number(line.quantity) * Number(line.price), 0)
  const tax = Math.round(subtotal * taxRate / 100)
  const total = subtotal + tax
  const tomorrow = new Date(today() + 'T00:00:00Z')
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1)
  const earliestValidity = creating || duplicating ? tomorrow.toISOString().slice(0, 10) : record.created

  function updateLine(id, field, value) {
    setLines((current) => current.map((line) => line.id === id ? { ...line, [field]: value } : line))
  }

  function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const send = event.nativeEvent.submitter?.value === 'submit'
    if (!Number.isSafeInteger(total) || total <= 0) {
      setError('Enter line items with a valid total greater than zero.')
      return
    }
    if (isOrder && !fields.deliveryAddress.trim()) {
      setError('Enter a delivery address.')
      return
    }
    setError(onSave({
      ...fields, ...(isOrder ? { deliveryAddress: fields.deliveryAddress.trim() } : { note: fields.note.trim() }), amount: total, subtotal, taxRate, tax,
      lines: lines.map(({ sku, quantity, price }) => ({ sku, quantity: Number(quantity), price: Number(price) })),
    }, send) ?? '')
  }

  const requested = new Map()
  for (const line of lines) if (line.sku) requested.set(line.sku, (requested.get(line.sku) ?? 0) + Number(line.quantity))
  const availability = [...requested].map(([sku, quantity]) => ({
    sku, quantity, available: inventorySample.find((item) => item.sku === sku && item.warehouse === warehouse)?.available ?? 0,
  }))

  return (
    <form className="admin-action-form" onSubmit={submit}>
      <header className="user-editor-header">
        <div><h2 id="sales-dialog-title">{titleCase(title)}</h2><p>Sales Team · Currency RWF</p></div>
        <AdminButton onClick={onClose} aria-label="Close dialog">✕</AdminButton>
      </header>
      <div className="user-editor-body">
        <div className="user-field-pair sales-customer-fields">
          <label className="setting-field">Customer *
            <select name="customerId" value={customerId} onChange={(event) => { setCustomerId(event.target.value); setQuotationId('') }} required>
              <option value="" disabled>Select a Customer</option>
              {customers.map(({ id, name }) => <option key={id} value={id}>{name} · {id}</option>)}
            </select>
          </label>
          {isOrder ? <>
            <label className="setting-field">Quotation Source
              <select name="quotationId" value={quotationId} onChange={(event) => {
                const id = event.target.value
                setQuotationId(id)
                const quote = quotations.find((item) => item.id === id)
                if (quote?.lines?.length) {
                  setLines(quote.lines.map((line, index) => ({ ...line, id: index })))
                  nextLine.current = quote.lines.length
                  setTaxRate(quote.taxRate)
                }
              }}>
                <option value="">Direct Order</option>
                {quotations.filter((item) => item.customerId === customerId).map(({ id }) => <option key={id}>{id}</option>)}
              </select>
            </label>
            <label className="setting-field">Fulfillment Warehouse *
              <select name="warehouse" value={warehouse} onChange={(event) => setWarehouse(event.target.value)}>{warehouses.map((item) => <option key={item}>{item}</option>)}</select>
            </label>
            <label className="setting-field">Delivery Date *<input name="deliveryDate" type="date" min={record?.deliveryDate && record.deliveryDate < today() ? record.deliveryDate : today()} defaultValue={record?.deliveryDate} required /></label>
          </> : <label className="setting-field">Valid Until *<input name="validUntil" type="date" min={earliestValidity} defaultValue={duplicating ? '' : record?.validUntil} required /></label>}
        </div>
        <section className="sales-quote-items" aria-label="Line items">
          <h3>Line Items * · Prices Exclude VAT</h3>
          {lines.map(({ id, sku, quantity, price }, index) => (
            <div key={id} className="sales-quote-line sales-customer-fields">
              <label className="setting-field">Product / SKU *
                <select value={sku} onChange={(event) => updateLine(id, 'sku', event.target.value)} required>
                  <option value="" disabled>Select a Product</option>
                  {inventorySample.map(({ sku, product }) => <option key={sku} value={sku}>{sku} · {product}</option>)}
                </select>
              </label>
              <label className="setting-field">Qty{sku ? ' · ' + inventorySample.find((product) => product.sku === sku)?.unit : ''} *<input type="number" min="1" step="1" value={quantity} onChange={(event) => updateLine(id, 'quantity', event.target.value)} required /></label>
              <label className="setting-field">Unit Price · RWF *<input type="number" min="1" step="1" value={price} onChange={(event) => updateLine(id, 'price', event.target.value)} required /></label>
              <AdminButton icon="trash" title="Remove Item" aria-label={'Remove item ' + (index + 1)} disabled={lines.length === 1}
                onClick={() => setLines((current) => current.filter((line) => line.id !== id))} />
            </div>
          ))}
          <div><AdminButton onClick={() => {
            const id = nextLine.current++
            setLines((current) => [...current, { id, sku: '', quantity: '', price: '' }])
          }}>＋ Add Item</AdminButton></div>
        </section>
        <div className="user-field-pair sales-customer-fields">
          <label className="setting-field">Tax Treatment *
            <select value={taxRate} onChange={(event) => setTaxRate(Number(event.target.value))}><option value={18}>VAT · 18%</option><option value={0}>No VAT</option></select>
          </label>
          <label className="setting-field">Payment Terms *
            <select name="paymentTerms" defaultValue={record?.paymentTerms ?? 'Net 7'}><option value="Due on receipt">Due on Receipt</option><option>Net 7</option><option>Net 14</option><option>Net 30</option></select>
          </label>
        </div>
        {isOrder && availability.length > 0 && (
          <p className="sales-information"><strong>{availability.some(({ quantity, available }) => quantity > available) ? 'Stock shortfall' : 'Stock availability'}</strong><br />
            {availability.map(({ sku, quantity, available }) => sku + ' · ' + quantity + ' requested / ' + available + ' available').join('   ·   ')}
          </p>
        )}
        <div className="sales-quote-totals">
          <EventDetails labels={['Subtotal', 'VAT · ' + taxRate + '%', 'Total']} values={[subtotal, tax, total].map((amount) => money(amount) + ' RWF')} />
        </div>
        <div className="sales-customer-fields">
           {isOrder ? <label className="setting-field">Delivery Address *<input name="deliveryAddress" defaultValue={record?.deliveryAddress} required /></label>
            : <label className="setting-field">Customer Note<input name="note" defaultValue={record?.note} /></label>}
        </div>
         {isOrder && total > 5000000 && <p className="sales-information"><strong>Manager review</strong><br />Orders above 5,000,000 RWF require manager review in the sales workflow.</p>}
        {creating && !isOrder && <p className="sales-information">Send quotation records it as Sent in this preview. Email delivery requires an integration.</p>}
        {error && <p className="user-form-error" role="alert">{error}</p>}
      </div>
      <footer className="user-editor-footer">
        <small>* Required fields</small>
        <div className="actions">
          <AdminButton onClick={onClose}>Cancel</AdminButton>
          <AdminButton type="submit" primary={!(creating || (isOrder && record?.status === 'Draft'))}>{creating || duplicating ? 'Save Draft' : 'Save Changes'}</AdminButton>
          {(creating || (isOrder && record?.status === 'Draft')) && <AdminButton type="submit" primary value="submit">{isOrder ? 'Submit for Approval' : 'Send Quotation'}</AdminButton>}
        </div>
      </footer>
    </form>
  )
}

function QuotationPage({ customers, onSave, backTo, initialCustomerId }) {
  const [customerId, setCustomerId] = useState(initialCustomerId)
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const selectedCustomer = customers.find(({ id }) => id === customerId)
  return (
    <>
      <div className="admin-heading sales-intro">
        <p>Prepare an offer for a customer and save it as a draft.</p>
        <a className="text-button" href={backTo}>Back to {backTo.includes('#customers/') ? 'Customer' : backTo.endsWith('#quotations') ? 'Quotations' : 'Overview'}</a>
      </div>
      <form className="sales-create-form" onSubmit={(event) => {
        event.preventDefault()
        const fields = Object.fromEntries(new FormData(event.currentTarget))
        setError(onSave(fields) ?? '')
      }}>
        <div className="sales-quotation-grid">
          <Panel title="Quotation Details">
            <div className="admin-action-fields">
              <label className="setting-field">Customer
                <select name="customerId" required value={customerId} onChange={(event) => setCustomerId(event.target.value)}>
                  <option value="" disabled>Select a Customer</option>
                  {customers.map(({ id, name }) => <option key={id} value={id}>{name} · {id}</option>)}
                </select>
              </label>
              <div className="user-field-pair">
                <label className="setting-field">Valid Until<input name="validUntil" type="date" min={today()} required /></label>
                <label className="setting-field">Amount (RWF)<input name="amount" type="number" min="1" step="1" required value={amount} onChange={(event) => setAmount(event.target.value)} /></label>
              </div>
            </div>
          </Panel>
          <Panel title="Quotation Summary">
            <dl className="sales-quotation-summary">
              <div><dt>Customer</dt><dd>{selectedCustomer?.name ?? '—'}</dd></div>
              <div><dt>Account owner</dt><dd>{selectedCustomer?.owner ?? '—'}</dd></div>
              <div><dt>Status</dt><dd>Draft</dd></div>
              <div><dt>Total</dt><dd><strong>{amount ? money(Number(amount)) + ' RWF' : '—'}</strong></dd></div>
            </dl>
          </Panel>
        </div>
        {error && <p className="user-form-error" role="alert">{error}</p>}
        <div className="actions sales-create-actions">
          <a className="button" href={backTo}>Cancel</a>
          <AdminButton primary icon="check" type="submit">Save Draft</AdminButton>
        </div>
      </form>
    </>
  )
}

function SalesFields({ kind, record, customers, orders }) {
  return (
    <>
      {kind === 'customer' ? (
        <>
          <label className="setting-field">Customer Name<input name="name" required defaultValue={record?.name} /></label>
          <div className="user-field-pair">
            <label className="setting-field">Primary Contact<input name="contact" required defaultValue={record?.contact} /></label>
            <label className="setting-field">Phone<input name="phone" required defaultValue={record?.phone} /></label>
            <label className="setting-field">District<input name="district" required defaultValue={record?.district} /></label>
            <label className="setting-field">Account Owner<select name="owner" defaultValue={record?.owner}>{owners.map((owner) => <option key={owner}>{owner}</option>)}</select></label>
          </div>
          <label className="setting-field">Status<select name="status" defaultValue={record?.status}><option>Active</option><option value="Credit hold">Credit Hold</option></select></label>
          </>
      ) : kind === 'invoice' ? (
        <label className="setting-field">Sales Order<select name="orderId" required defaultValue={record?.id ?? ''}>
          <option value="" disabled>Select a Confirmed Order</option>
          {orders.map((order) => <option key={order.id} value={order.id}>{order.id} · {money(order.amount)} RWF</option>)}
        </select></label>
      ) : (
        <>
          <label className="setting-field">Customer<select name="customerId" required defaultValue={record?.customerId ?? ''}><option value="" disabled>Select a Customer</option>{customers.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label>
          <label className="setting-field">Amount (RWF)<input name="amount" type="number" min="1" step="1" required defaultValue={record?.amount} /></label>
          {kind === 'order' && <label className="setting-field">Warehouse<select name="warehouse" defaultValue={record?.warehouse}>{warehouses.map((warehouse) => <option key={warehouse}>{warehouse}</option>)}</select></label>}
          {kind === 'quotation' && <label className="setting-field">Valid Until<input name="validUntil" type="date" required defaultValue={record?.validUntil} /></label>}
          </>
      )}
    </>
  )
}

function CreateSalesRecord({ page, origin, customers, orders, onSave }) {
  const [error, setError] = useState('')
  const backTo = salesUrl + '#' + origin
  const backLabel = sections.find(([id]) => id === origin)[1].toLowerCase()
  const canSave = page.kind !== 'invoice' || orders.length > 0
  function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, value.trim()]))
    setError(Object.values(fields).some((value) => !value)
      ? 'Complete all fields before saving.'
      : onSave(fields) ?? '')
  }
  return (
    <>
      <div className="admin-heading sales-intro">
        <p>{page.description}</p>
        <a className="text-button" href={backTo}>Back to {titleCase(backLabel)}</a>
      </div>
      <form className="sales-create-form" onSubmit={submit}>
        <Panel title={page.details}>
          <div className="admin-action-fields">
            {canSave ? <SalesFields kind={page.kind} customers={customers} orders={orders} /> : <p className="records-caption">No sales orders are available to invoice.</p>}
          </div>
        </Panel>
        {error && <p className="user-form-error" role="alert">{error}</p>}
        <div className="actions sales-create-actions">
          <a className="button" href={backTo}>Cancel</a>
          <AdminButton primary icon="check" type="submit" disabled={!canSave}>{titleCase(page.action)}</AdminButton>
        </div>
      </form>
    </>
  )
}

function CustomerFields({ record }) {
  return (
    <>
      <div className="user-field-pair sales-customer-fields">
        <label className="setting-field">Company Name *<input name="name" defaultValue={record?.name} placeholder="Enter registered business name" required /></label>
        <label className="setting-field">TIN{(!record || record.tin) && ' *'}<input name="tin" defaultValue={record?.tin} inputMode="numeric" pattern="[0-9]{9}" maxLength={9} placeholder="Enter 9-digit TIN" required={!record || Boolean(record.tin)} /></label>
        <label className="setting-field">Primary Contact *<input name="contact" defaultValue={record?.contact} placeholder="Enter full name" required /></label>
        <label className="setting-field">Email{(!record || record.email) && ' *'}<input name="email" defaultValue={record?.email} type="email" placeholder="Enter work email address" required={!record || Boolean(record.email)} /></label>
        <label className="setting-field">Phone *<input name="phone" defaultValue={record?.phone} type="tel" placeholder="+250 788 000 000" required /></label>
        <label className="setting-field">Billing Address{(!record || record.billingAddress) && ' *'}<input name="billingAddress" defaultValue={record?.billingAddress} placeholder="Enter street and city" required={!record || Boolean(record.billingAddress)} /></label>
        <label className="setting-field">District *<input name="district" defaultValue={record?.district} placeholder="Enter district" required /></label>
        <label className="setting-field">Payment Terms *<select name="paymentTerms" defaultValue={record?.paymentTerms ?? (record ? '' : 'Net 7')}>{record && !record.paymentTerms && <option value="">Select Payment Terms</option>}<option value="Due on receipt">Due on Receipt</option><option>Net 7</option><option>Net 14</option><option>Net 30</option></select></label>
        <label className="setting-field">Account Owner *<select name="owner" defaultValue={record?.owner ?? salesperson}>{owners.map((owner) => <option key={owner}>{owner}</option>)}</select></label>
        <label className="setting-field">Credit Limit · RWF<input name="creditLimit" type="number" min="0" step="1" defaultValue={record?.creditLimit ?? (record ? '' : 0)} /></label>
        <label className="setting-field">Trading Status *<select name="status" defaultValue={record?.status}>{record?.status === 'Archived' && <option>Archived</option>}<option>Active</option><option value="Credit hold">Credit Hold</option></select></label>
      </div>
      <p className="sales-information"><strong>{record ? 'Updating ' + record.id : 'Customer ID assigned on save'}</strong><br />TIN and email must be unique.</p>
    </>
  )
}

function SalesEditor({ title, kind, record, customers, orders, onSave, onClose }) {
  const customerEditor = kind === 'customer'
  const addingCustomer = customerEditor && !record
  const optional = ['creditLimit', ...(record && customerEditor
    ? ['tin', 'email', 'billingAddress', 'paymentTerms'].filter((field) => !record[field])
    : [])]
  const [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, value.trim()]))
    if (Object.entries(fields).some(([key, value]) => !optional.includes(key) && !value)) {
      setError('Complete all fields before saving.')
      return
    }
    const message = onSave(fields)
    if (message) setError(message)
  }
  return (
    <AdminActionForm id="sales-dialog-title" title={title}
      description={addingCustomer ? 'Sales Team · Create a customer account and primary contact.' : customerEditor ? [record.name, record.id, record.updated && ('Last updated ' + shortDate(record.updated))].filter(Boolean).join(' · ') : 'Changes are saved in this sales preview.'}
      label={addingCustomer ? 'Add Customer' : customerEditor ? 'Save Changes' : 'Save'} icon={customerEditor ? undefined : 'check'}
      note={customerEditor ? '* Required fields' : undefined} onSubmit={submit} onClose={onClose}>
      <div className="admin-action-fields">
        {customerEditor ? <CustomerFields record={record} /> : <SalesFields kind={kind} record={record} customers={customers} orders={orders} />}
        {error && <p className="user-form-error" role="alert">{error}</p>}
      </div>
    </AdminActionForm>
  )
}

export default function SalesWorkspace() {
  const getSection = () => window.location.hash.slice(1) || 'overview'
  const [active, setActive] = useState(getSection)
  const creationPage = Object.hasOwn(creationPages, active) ? creationPages[active] : null
  const [view, label] = creationPage ? [active, creationPage.title] : sections.find(([id]) => id === active) ?? sections[0]
  const [profile, setProfile] = useState({ firstName: 'Aline', lastName: 'Niyonsenga' })
  const [customers, setCustomers] = useState(customersSample)
  const detailCustomer = active.startsWith('customers/') ? customers.find(({ id }) => active === 'customers/' + id) : undefined

  const [quotations, setQuotations] = useState(quotationsSample)
  const [orders, setOrders] = useState(ordersSample)
  const detailOrder = active.startsWith('orders/') ? orders.find(({ id }) => active === 'orders/' + id) : undefined

  const [invoices, setInvoices] = useState(invoicesSample)
  const detailInvoice = active.startsWith('invoices/') ? invoices.find(({ id }) => active === 'invoices/' + id) : undefined
  const detailInventory = active.startsWith('inventory/') ? inventorySample.find(({ sku }) => active === 'inventory/' + sku) : undefined
  const [selectedInventorySku, setSelectedInventorySku] = useState(inventorySample[0].sku)
  useEffect(() => {
    if (detailInventory) setSelectedInventorySku(detailInventory.sku)
  }, [detailInventory])
  const detailPage = detailCustomer || detailOrder || detailInvoice || detailInventory
  const title = detailInventory ? detailInventory.product : detailInvoice ? 'Invoice ' + detailInvoice.id : detailOrder ? 'Sales order ' + detailOrder.id : detailCustomer?.name ?? (view === 'overview' ? 'Sales dashboard' : label)

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [owner, setOwner] = useState('')
  const [district, setDistrict] = useState('')
  const [validity, setValidity] = useState('')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState('')
  const dialog = useRef(null)
  const creationOrigin = useRef('overview')
  const nextNotice = useRef('')
  const ids = useRef({ customer: 83, quotation: 149, order: 265, invoice: 313 })

  useEffect(() => {
    function navigate() {
      setActive(getSection())
      setQuery(''); setStatus(''); setOwner(''); setDistrict(''); setValidity(''); setPage(1); setNotice(nextNotice.current)
      nextNotice.current = ''
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => { document.title = titleCase(title) + ' | T-Kay Investment Ltd' }, [title])
  useEffect(() => { if (modal && !dialog.current.open) dialog.current.showModal() }, [modal])

  const customer = (id) => customers.find((item) => item.id === id)
  const name = (id) => customer(id)?.name ?? '—'
  const linked = (id) => [...quotations, ...orders, ...invoices].filter((item) => item.customerId === id)
  const filteredCustomers = customers.filter((item) => match([item.id, item.name, item.contact, item.phone], query) &&
    (!status || item.status === status) && (!owner || item.owner === owner) && (!district || item.district === district))
  const filteredQuotes = quotations.filter((item) => match([item.id, name(item.customerId)], query) &&
    (!status || item.status === status) && (!owner || item.owner === owner) && (!validity || item.validUntil.startsWith(validity)))
  const tradingCustomers = customers.filter(({ status }) => status !== 'Archived')
  const orderReady = orders.filter((item) => ['Confirmed', 'Dispatched'].includes(item.status) && !invoices.some((invoice) => invoice.orderId === item.id))
  const customerRow = (item) => [item.name + ' · ' + item.id, item.contact + ' · ' + item.phone, item.district, money(item.balance), item.owner, item.status]
  const quoteRow = (item) => [item.id, name(item.customerId), shortDate(item.created), shortDate(item.validUntil), money(item.amount), item.status]
  const newId = (kind, prefix) => prefix + '-RW-' + String(ids.current[kind]++).padStart(4, '0')

  function close() { dialog.current.close() }
  function edit(kind, record, mode = 'edit') {
    if (kind === 'invoice' && (view === 'invoices' || record)) {
      setModal({ title: 'Generate Invoice', invoiceForm: true, record })
      return
    }
    if (kind === 'order' && ((!record && view === 'orders') || record?.lines?.length)) {
      setModal({ title: record ? 'Edit Sales Order' : 'Create Sales Order', salesOrderForm: true, kind, record })
      return
    }
    if (kind === 'quotation' && ((!record && view === 'quotations') || record?.lines)) {
      setModal({ title: !record ? 'Create Quotation' : mode === 'duplicate' ? 'Duplicate Quotation' : 'Edit Quotation', quotationForm: true, record, mode })
      return
    }
    if (kind === 'customer' && !record && view === 'customers') {
      setModal({ title: 'Add Customer', kind, form: true })
      return
    }
    if (!record) {
      creationOrigin.current = detailCustomer ? active : view
      window.location.hash = Object.keys(creationPages).find((route) => creationPages[route].kind === kind)
      return
    }
    const noun = { customer: 'customer', quotation: 'quotation', order: 'order', invoice: 'invoice' }[kind]
    const editorTitle = (mode === 'duplicate' ? 'Duplicate ' : record && kind !== 'invoice' ? 'Edit ' : kind === 'customer' ? 'Add ' : kind === 'invoice' ? 'Generate ' : 'Create ') + noun
    setModal({ title: editorTitle, form: true, kind, record, mode })
  }

  function saveQuotation(fields, record, mode, send = false) {
    const existing = mode === 'edit' && record
    const date = existing ? record.created : today()
    if (fields.validUntil < date) return 'The validity date must be on or after the creation date.'
    const account = customer(fields.customerId)
    if (!account) return 'Select a customer.'
    if (account.status === 'Archived' && existing?.customerId !== account.id) return 'Select a customer with an open account.'
    const entry = { ...fields, id: existing ? record.id : newId('quotation', 'QT'), amount: Number(fields.amount), created: date, status: existing ? record.status : send ? 'Sent' : 'Draft', owner: existing ? record.owner : account.owner }
    setQuotations((current) => existing ? current.map((item) => item.id === record.id ? entry : item) : [entry, ...current])
  }

  function saveCreation(fields) {
    const error = saveRecord(fields, creationPage)
    if (error) return error
    nextNotice.current = creationPage.notice
    window.location.hash = creationPage.destination
  }

  function saveRecord(fields, { kind, record, mode }) {
    if (kind === 'customer') {
      if (fields.tin && customers.some((item) => item.id !== record?.id && item.tin === fields.tin)) return 'A customer already uses this TIN.'
      if (fields.email && customers.some((item) => item.id !== record?.id && item.email?.toLowerCase() === fields.email.toLowerCase())) return 'A customer already uses this email address.'
      if (fields.phone !== record?.phone && !/^\+250[0-9]{9}$/.test(fields.phone.replace(/\s/g, '')) && fields.tin) return 'Enter +250 followed by nine digits for the phone number.'
      const entry = { ...record, ...fields, id: record?.id ?? newId(kind, 'CUS'), balance: record?.balance ?? 0, updated: today() }
      if (fields.creditLimit) entry.creditLimit = Number(fields.creditLimit)
      else if (fields.creditLimit === '') delete entry.creditLimit
      setCustomers((current) => record ? current.map((item) => item.id === record.id ? entry : item) : [entry, ...current])
    } else if (kind === 'quotation') {
      const error = saveQuotation(fields, record, mode)
      if (error) return error
    } else if (kind === 'order') {
      if (customer(fields.customerId)?.status === 'Archived' && record?.customerId !== fields.customerId) return 'Select a customer with an open account.'
      const entry = { ...(record ?? { id: newId(kind, 'SO'), date: today(), status: 'Draft', fulfillment: 'Not allocated', payment: 'Unpaid' }), ...fields, amount: Number(fields.amount) }
      setOrders((current) => record ? current.map((item) => item.id === record.id ? entry : item) : [entry, ...current])
    } else {
      const order = orderReady.find((item) => item.id === fields.orderId)
      if (!order) return 'Select a confirmed order that has not been invoiced.'
      const due = new Date(today() + 'T00:00:00Z')
      due.setUTCDate(due.getUTCDate() + 14)
      const entry = { id: newId(kind, 'INV'), orderId: order.id, customerId: order.customerId, amount: order.amount, balance: order.amount, issued: '', due: due.toISOString().slice(0, 10), status: 'Draft' }
      setInvoices((current) => [entry, ...current])
    }
  }

  function save(fields) {
    const error = saveRecord(fields, modal)
    if (error) return error
    setNotice(modal.kind === 'quotation' && modal.mode === 'duplicate' ? 'Draft quotation created.' : 'Saved to the sales preview.')
    close()
  }

  function confirm(title, description, action, label = title, danger = false) {
    setModal({ title, form: true, description, action, label, danger })
  }
  function show(title, labels, values) { setModal({ title, body: <EventDetails labels={labels} values={values} /> }) }
  function deleteCustomer(item) {
    const transactions = linked(item.id)
    if (transactions.length) {
      setModal({ title: 'Delete Customer?', blockedCustomer: item, transactions })
      return
    }
    confirm('Delete customer', 'Remove ' + item.name + ' from the preview directory?', () => {
      setCustomers((current) => current.filter(({ id }) => id !== item.id))
      if (detailCustomer) {
        nextNotice.current = 'Customer deleted from the preview.'
        window.location.hash = 'customers'
      } else {
        setNotice('Customer deleted from the preview.')
      }
    }, 'Delete customer', true)
  }
  function showQuote(item) {
    const labels = [...quoteHeaders.slice(1), 'Owner']
    const values = [...quoteRow(item).slice(1), item.owner]
    if (item.lines) {
      labels.push('Line items', 'Payment terms', 'VAT', 'Customer note')
      values.push(item.lines.map(({ sku, quantity, price }) => sku + ' × ' + quantity + ' @ ' + money(price) + ' RWF').join(', '),
        item.paymentTerms, money(item.tax) + ' RWF', item.note || '—')
    }
    show(item.id, labels, values)
  }

  function quotationActions(item) {
    return <SalesActions id={item.id} label={item.id}>
      {['Sent', 'Draft'].includes(item.status) && <button type="button" onClick={() => edit('quotation', item)}>Edit</button>}
      {item.status === 'Draft' && <button type="button" onClick={() => confirm('Send quotation', 'This marks the quotation as Sent in the preview.', () => {
        setQuotations((current) => current.map((quote) => quote.id === item.id ? { ...quote, status: 'Sent' } : quote))
        setNotice('Quotation marked Sent in the preview.')
      }, 'Mark as sent')}>Send</button>}
      {item.status === 'Sent' && <button type="button" onClick={() => confirm('Quotation reminder', 'Record a follow-up for ' + name(item.customerId) + '.', () => {
        setQuotations((current) => current.map((quote) => quote.id === item.id ? { ...quote, reminderRecorded: true } : quote))
        setNotice('Reminder recorded in the preview. Email delivery requires integration.')
      }, 'Record reminder')}>Remind</button>}
      {['Rejected', 'Expired'].includes(item.status) && <button type="button" onClick={() => edit('quotation', item, 'duplicate')}>Duplicate</button>}
      {item.status === 'Accepted' && (item.orderId ? <button type="button" onClick={() => showOrder(orders.find(({ id }) => id === item.orderId))}>{item.orderId}</button>
        : <button type="button" disabled={customer(item.customerId)?.status === 'Archived'} onClick={() => confirm('Convert to order', 'Create a draft sales order from ' + item.id + '.', () => {
          const id = newId('order', 'SO')
          setOrders((current) => [{ id, customerId: item.customerId, amount: item.amount, status: 'Draft', date: today(), warehouse: warehouses[0], fulfillment: 'Not allocated', payment: 'Unpaid', quotationId: item.id, lines: item.lines, subtotal: item.subtotal, tax: item.tax, taxRate: item.taxRate, paymentTerms: item.paymentTerms }, ...current])
          setQuotations((current) => current.map((quote) => quote.id === item.id ? { ...quote, orderId: id } : quote))
          setNotice('Draft order ' + id + ' created.')
        })}>Convert to Order</button>)}
    </SalesActions>
  }
  function showOrder(item) {
    if (item) window.location.hash = 'orders/' + item.id
  }
  function filter(setter, value) { setter(value); setPage(1) }
  const isCustomers = view === 'customers'
  const list = isCustomers ? filteredCustomers : filteredQuotes
  const pageCount = Math.max(1, Math.ceil(list.length / 25))
  const currentPage = Math.min(page, pageCount)
  const shown = list.slice((currentPage - 1) * 25, currentPage * 25)
  const orderTable = (entries) => <Table label="Sales orders" headers={['Order', 'Customer', 'Total · RWF', 'Status']} rows={entries.map((item) => [item.id, [
    <button type="button" data-row-details className="user-name" onClick={() => showOrder(item)}>{item.id}</button>, name(item.customerId), money(item.amount), item.status,
  ]])} />
  const followups = ['QT-RW-0148', 'QT-RW-0146', 'QT-RW-0145'].map((id) => quotations.find((item) => item.id === id))
  function viewInvoice(item, print = false) {
    if (!item) return
    if (!print) {
      window.location.hash = 'invoices/' + item.id
      return
    }
    setModal({ title: item.id, print, body: <InvoiceDocument item={item} account={customer(item.customerId)} order={orders.find(({ id }) => id === item.orderId)} /> })
  }

  function issueInvoice(item) {
    confirm('Issue invoice', 'Mark ' + item.id + ' as issued in this preview.', () => {
      setInvoices((current) => current.map((invoice) => invoice.id === item.id ? { ...invoice, issued: invoice.plannedIssueDate ?? today(), status: 'Issued' } : invoice))
      setNotice('Invoice issued in the preview.')
    })
  }

  function sendInvoice(item) {
    confirm('Send invoice', 'Record a delivery request for ' + item.id + '. Email delivery requires integration.', () => {
      setInvoices((current) => current.map((invoice) => invoice.id === item.id ? { ...invoice, deliveryRequested: true } : invoice))
      setNotice('Invoice delivery request recorded in the preview.')
    }, 'Record request')
  }

  return (
    <main className="admin-layout sales-layout">
      <aside className="admin-sidebar sales-sidebar">
        <Brand href={import.meta.env.BASE_URL} name="T-Kay Integrated" subtitle="Business Platform · AUCA" />
        <div className="admin-workspace-label"><small>Current workspace</small><strong>Sales Team</strong></div>
        <nav className="admin-nav" aria-label="Sales workspace">
          <small>Workspace</small>
          {sections.filter(([id]) => id !== 'settings').map(([id, text, icon]) => <a key={id} href={salesUrl + '#' + id} aria-current={view === id ? 'page' : (creationPage?.destination === id || (detailCustomer && id === 'customers') || (detailOrder && id === 'orders') || (detailInvoice && id === 'invoices') || (detailInventory && id === 'inventory')) ? 'location' : undefined}><Icon name={icon} />{titleCase(text)}</a>)}
        </nav>
        <div className="admin-sidebar-end">
          <a className="workspace-profile-link" href={salesUrl + '#settings'} aria-current={view === 'settings' ? 'page' : undefined}>Profile &amp; Settings</a>
          <WorkspaceLogout />
          <div className="admin-support"><strong>Need assistance?</strong><p>Contact the ERP support desk for help.</p></div>
        </div>
      </aside>

      <div className="sales-main">
        <header className="sales-header admin-top">
          <div><small>Sales Team / {detailInventory ? 'Inventory Availability' : detailInvoice ? 'Invoices' : detailOrder ? 'Sales Orders' : detailCustomer ? 'Customers' : view === 'overview' ? 'Dashboard' : titleCase(label)}</small><h1>{titleCase(title)}</h1></div>
          <div className="actions">
            <WorkspaceSearch entries={[
              ...sections.map(([id, label]) => ({ label: id === 'settings' ? 'Profile & Settings' : titleCase(label), url: workspaceLink(id) })),
              ...customers.map((item) => ({ label: item.name, context: item.id + ' · ' + item.contact, url: workspaceLink('customers/' + item.id) })),
              ...quotations.map((item) => ({ label: item.id, context: name(item.customerId) + ' · ' + item.status, url: workspaceLink('quotations'), onSelect: (event) => { event.preventDefault(); showQuote(item) } })),
              ...orders.map((item) => ({ label: item.id, context: name(item.customerId) + ' · ' + item.status, url: workspaceLink('orders/' + item.id) })),
              ...invoices.map((item) => ({ label: item.id, context: name(item.customerId) + ' · ' + item.status, url: workspaceLink('invoices/' + item.id) })),
              ...inventorySample.map((item) => ({ label: item.sku + ' · ' + item.product, context: item.warehouse, url: workspaceLink('inventory/' + item.sku) })),
            ]} />
            <AdminButton icon="bell" aria-label="Notifications" onClick={() => show('Notifications', ['Follow-ups', 'Stock alerts'], [followups.length, stock.length])} />
            <a className="sales-identity" href={salesUrl + '#settings'}><strong>{profile.firstName} {profile.lastName}</strong><small>Sales Manager</small></a>
          </div>
        </header>
        <div className="admin-content sales-content">
          {view !== 'settings' && !creationPage && !detailPage && <div className="admin-heading sales-intro"><div><p>{descriptions[view]}</p><small>T-Kay Investment Ltd · Rwanda · Sample snapshot, 25 Oct 2026 · Currency RWF</small></div>
            {['overview', 'quotations', 'customers', 'orders', 'invoices'].includes(view) &&
              <AdminButton primary icon="userAdd" onClick={() => edit(({ customers: 'customer', orders: 'order', invoices: 'invoice' })[view] ?? 'quotation')}>
                {({ customers: 'Add customer', orders: 'Create sales order', invoices: 'Generate invoice' })[view] ?? 'Create Quotation'}
              </AdminButton>}
          </div>}
          {!detailPage && stats[view] && <div className="admin-metrics">{stats[view].map(([caption, value, note]) => <div className="card admin-metric" key={caption}><div>{titleCase(caption)}</div><strong>{value}</strong><small>{note}</small></div>)}</div>}
          {notice && <p className="settings-notice sales-notice" role="status">{notice}</p>}
          {detailInventory && <InventoryAvailabilityPage item={detailInventory} />}
          {detailInvoice && <>
            <div className="admin-heading sales-intro">
              <div><p>{name(detailInvoice.customerId)} · {detailInvoice.orderId}</p><a className="text-button" href={salesUrl + '#invoices'}>Back to Invoices</a></div>
            </div>
            <div className="actions">
              {detailInvoice.status === 'Draft' && <AdminButton primary onClick={() => issueInvoice(detailInvoice)}>Issue Invoice</AdminButton>}
              {['Issued', 'Partially paid', 'Overdue'].includes(detailInvoice.status) && <AdminButton primary onClick={() => sendInvoice(detailInvoice)}>Send Invoice</AdminButton>}
              {detailInvoice.status !== 'Draft' && <AdminButton onClick={() => viewInvoice(detailInvoice, true)}>Print / Save as PDF</AdminButton>}
              {orders.some(({ id }) => id === detailInvoice.orderId) && <a className="button" href={salesUrl + '#orders/' + detailInvoice.orderId}>View Sales Order</a>}
            </div>
            <div className="sales-dashboard-grid">
              <InvoiceDocument item={detailInvoice} account={customer(detailInvoice.customerId)} order={orders.find(({ id }) => id === detailInvoice.orderId)} />
              <div>
                <Panel title="Invoice Status Timeline">
                  <ul className="sales-followups">
                    <li><strong>Draft created</strong><p>{shortDate(detailInvoice.created ?? detailInvoice.issued)}</p></li>
                    {detailInvoice.issued && <li><strong>Issued</strong><p>{shortDate(detailInvoice.issued)}</p></li>}
                    {detailInvoice.deliveryRequested && <li><strong>Delivery requested</strong></li>}
                    {!['Draft', 'Issued'].includes(detailInvoice.status) && <li><strong>{detailInvoice.status}</strong></li>}
                  </ul>
                </Panel>
                <Panel title="Payments · Read-Only">
                  <EventDetails labels={['Payment received', 'Balance due', 'Due date']} values={[
                    money(detailInvoice.status === 'Void' ? 0 : detailInvoice.amount - detailInvoice.balance) + ' RWF',
                    money(detailInvoice.balance) + ' RWF', shortDate(detailInvoice.due),
                  ]} />
                </Panel>
              </div>
            </div>
          </>}
          {detailOrder && (() => {
            const invoice = invoices.find(({ orderId }) => orderId === detailOrder.id)
            const update = (fields, message) => {
              setOrders((current) => current.map((item) => item.id === detailOrder.id ? { ...item, ...fields } : item))
              setNotice(message)
            }
            return <SalesOrderPage item={detailOrder} account={customer(detailOrder.customerId)} invoice={invoice}
              quotation={quotations.find((item) => item.id === detailOrder.quotationId || item.orderId === detailOrder.id)}
              onViewInvoice={() => viewInvoice(invoice)} onEdit={() => edit('order', detailOrder)}
              onSubmit={() => customer(detailOrder.customerId)?.status === 'Archived'
                ? setNotice('Choose a customer with an open account before submitting.')
                : confirm('Submit for approval', detailOrder.id + ' will move to Awaiting approval.', () => update({ status: 'Awaiting approval' }, 'Order submitted for approval in the preview.'))}
              onAmend={() => confirm('Request amendment', 'Record an amendment request for ' + detailOrder.id + '.', () => update({ amendmentRequested: true }, 'Amendment requested in the preview.'))}
              onCancel={() => confirm('Cancel order', detailOrder.status === 'Confirmed' ? 'Record a cancellation request for manager review.' : 'Cancel ' + detailOrder.id + '?', () => {
                if (detailOrder.status === 'Confirmed') update({ cancellationRequested: true }, 'Cancellation requested in the preview.')
                else update({ status: 'Cancelled', fulfillment: 'Released' }, 'Order cancelled in the preview.')
              }, detailOrder.status === 'Confirmed' ? 'Request cancellation' : 'Cancel order', true)} />
          })()}
          {detailCustomer && <CustomerPage key={detailCustomer.id} item={detailCustomer} transactions={linked(detailCustomer.id)}
            onEdit={() => edit('customer', detailCustomer)} onDelete={() => deleteCustomer(detailCustomer)} onQuote={() => edit('quotation')}
            onSaveNote={(note) => {
              setCustomers((current) => current.map((item) => item.id === detailCustomer.id ? { ...item, note } : item))
              setNotice('Account note updated.')
            }} />}
          {creationPage?.kind === 'quotation' && <QuotationPage customers={tradingCustomers} onSave={saveCreation} backTo={salesUrl + '#' + creationOrigin.current} initialCustomerId={creationOrigin.current.startsWith('customers/') ? creationOrigin.current.split('/')[1] : ''} />}
          {creationPage && creationPage.kind !== 'quotation' && <CreateSalesRecord key={view} page={creationPage} customers={tradingCustomers} orders={orderReady} onSave={saveCreation} origin={creationOrigin.current} />}

          {view === 'overview' && !detailPage && (
            <>
              <div className="sales-dashboard-grid">
                <div><SalesChart /><Panel title="Recent Sales Orders" note="All amounts in RWF">{orderTable(orders.filter((item) => match([item.id, name(item.customerId), item.status], query)).slice(0, 3))}</Panel></div>
                <div>
                  <Panel title="Quotations to Follow up" note="3 sample quotations">
                    <ul className="sales-followups">{followups.map((item, index) => match([item.id, name(item.customerId)], query) && <li key={item.id}><button className="text-button" type="button" onClick={() => showQuote(item)}>● {item.id} · {name(item.customerId)}</button><p>{money(item.amount)} RWF · {item.orderId ? 'Converted to ' + item.orderId : item.reminderRecorded ? 'Reminder recorded' : ['Call Diane', 'Send reminder'][index] ?? item.status}</p></li>)}</ul>
                  </Panel>
                  <Panel title="Stock Availability Alerts">
                    <ul className="sales-stock">{stock.filter((item) => match(item, query)).map(([product, sku, depot, units, text]) => <li key={sku} data-status={units === '0' ? 'Suspended' : 'Locked'}><strong>{product} {sku} · {units === '0' ? 'out of stock' : units + ' available'}</strong><p>{depot} · {text}</p></li>)}</ul>
                  </Panel>
                </div>
              </div>
              <div className="sales-overview-bottom">
                <Panel title="Order and Invoice Status" note="October sample totals"><div className="sales-summary-line"><strong>Confirmed (6)</strong> Picking (5) · Dispatched (4) · Awaiting approval (3)</div><div className="sales-summary-line"><strong>Issued (4)</strong> Partially paid (2) · Paid (18) · Overdue (1)</div></Panel>
                <Panel title="Customer Activities" note="25 October"><ul className="sales-followups"><li>08:30 · Jean Bosco confirmed delivery for 27 Oct.</li><li>08:10 · Diane requested revised quotation terms.</li></ul>
                  <div className="actions">{[['customer', 'Add customer'], ['quotation', 'Create quotation'], ['order', 'Create order'], ['invoice', 'Generate invoice']].map(([kind, text]) => <AdminButton key={kind} primary={kind === 'customer'} onClick={() => edit(kind)}>{titleCase(text)}</AdminButton>)}</div>
                </Panel>
              </div>
            </>
          )}

          {['customers', 'quotations'].includes(view) && (
            <>
              {!isCustomers && <div className="card actions sales-tabs" aria-label="Quotation status">{['', 'Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'].map((value) =>
                <button className="user-name" type="button" key={value} aria-pressed={status === value} onClick={() => filter(setStatus, value)}>{titleCase(value || 'All')} ({value ? quotations.filter((item) => item.status === value).length : quotations.length})</button>)}</div>}
              <div className="admin-filters sales-filters">
                <Search label={isCustomers ? 'Search name, account ID or contact' : 'Search quotation or customer'} value={query} onChange={(value) => filter(setQuery, value)} />
                {isCustomers && <Select label="Customer Status" empty="All statuses" values={['Active', 'Credit hold', 'Archived']} value={status} onChange={(value) => filter(setStatus, value)} />}
                <Select label="Owner" empty="All owners" values={owners} value={owner} onChange={(value) => filter(setOwner, value)} />
                {isCustomers ? <Select label="District" empty="All districts" values={unique(customers.map((item) => item.district))} value={district} onChange={(value) => filter(setDistrict, value)} />
                  : <Select label="Validity Month" empty="Validity date" values={unique(quotations.map((item) => item.validUntil.slice(0, 7)))} value={validity} onChange={(value) => filter(setValidity, value)} />}
                <AdminButton icon="download" onClick={() => downloadCsv('t-kay-' + view + '.csv', isCustomers ? customerHeaders : quoteHeaders, list.map(isCustomers ? customerRow : quoteRow))}>Export</AdminButton>
              </div>
              <div className="card sales-panel sales-directory">
                <Table label={label} headers={[...(isCustomers ? customerHeaders : quoteHeaders), 'Actions']} rows={shown.map((item) => [item.id, [
                  isCustomers
                    ? <a data-row-details href={salesUrl + '#customers/' + item.id}>{customerRow(item)[0]}</a>
                    : <button data-row-details className="user-name" type="button" onClick={() => showQuote(item)}>{item.id}</button>,
                  ...(isCustomers ? customerRow(item) : quoteRow(item)).slice(1),
                  isCustomers ? <SalesActions id={item.id} label={item.name}>
                    <button type="button" onClick={() => edit('customer', item)}>Edit</button>
                    <button type="button" className="sales-delete" onClick={() => deleteCustomer(item)}>Delete</button>
                  </SalesActions> : quotationActions(item),
                ]])} />
                <div className="admin-pagination"><small>Showing {shown.length} of {list.length} records · 25 per page</small><div className="actions"><AdminButton disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</AdminButton><small>{currentPage}</small><AdminButton disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next</AdminButton></div></div>
              </div>
              <div className="sales-information"><strong>{isCustomers ? 'Customer records stay connected to their transactions' : 'Stock-aware quotations'}</strong><p>{isCustomers ? 'View linked quotations, orders and invoices from each customer. Deletion is blocked while linked transactions exist.' : 'Check stock availability before quoting. Accepted offers can be converted to draft sales orders.'}</p></div>
            </>
          )}
          {view === 'settings' && <AccountSettings identity={salesIdentity} profile={profile} onSave={setProfile} />}
          {['orders', 'invoices', 'inventory'].includes(view) && <SalesRegisters key={view} view={view} query={query} setQuery={setQuery}
            customers={customers} orders={orders} invoices={invoices} selectedInventorySku={selectedInventorySku}
            orderActions={(item) => (['Draft', 'Awaiting approval'].includes(item.status) || orderReady.some(({ id }) => id === item.id)) && <SalesActions id={item.id} label={item.id}>
              {['Draft', 'Awaiting approval'].includes(item.status) && <button type="button" onClick={() => edit('order', item)}>Edit</button>}
              {orderReady.some(({ id }) => id === item.id) && <button type="button" onClick={() => edit('invoice', item)}>Generate Invoice</button>}
            </SalesActions>}
            invoiceActions={(item) => <SalesActions id={item.id} label={item.id}>
              {item.status === 'Draft' ? <button type="button" onClick={() => issueInvoice(item)}>Issue Invoice</button> :
                <button type="button" onClick={() => viewInvoice(item, true)}>Print / Save as PDF</button>}
              {['Issued', 'Partially paid', 'Overdue'].includes(item.status) && <button type="button" onClick={() => sendInvoice(item)}>Send Invoice</button>}
            </SalesActions>} />}
          <footer className="sales-footer"><small>T-Kay Investment Ltd × AUCA · Integrated Business Management Platform</small><small>Sample update · 08:42 CAT</small></footer>
        </div>
      </div>

      <dialog ref={dialog} className={'admin-action-dialog' + (modal?.print ? ' sales-print-invoice' : '') + (modal?.kind === 'customer' ? ' sales-customer-dialog' : '') + (modal?.quotationForm || modal?.salesOrderForm || modal?.invoiceForm ? ' sales-quotation-dialog' : '')} aria-labelledby="sales-dialog-title" onClose={() => setModal(null)}>
        {modal?.invoiceForm ? (
          <InvoiceDialog orders={orderReady} customers={customers} initialOrder={modal.record} onClose={close} onSave={(fields, issue) => {
            const order = orderReady.find(({ id }) => id === fields.orderId)
            if (!order) return 'Choose an eligible sales order.'
            if (!fields.issued || !fields.due || fields.due < fields.issued) return 'The due date must be on or after the issue date.'
            const account = customer(order.customerId)
            const entry = {
              id: newId('invoice', 'INV'), orderId: order.id, customerId: order.customerId,
              created: today(), issued: issue ? fields.issued : '', plannedIssueDate: fields.issued, due: fields.due,
              amount: order.amount, balance: order.amount, status: issue ? 'Issued' : 'Draft',
              email: fields.email, paymentTerms: fields.terms === '0' ? 'Due on receipt' : 'Net ' + fields.terms,
              lines: order.lines ?? [], subtotal: order.subtotal, tax: order.tax, taxRate: order.taxRate,
              billTo: account && { name: account.name, contact: account.contact, billingAddress: account.billingAddress, tin: account.tin },
            }
            setInvoices((current) => [entry, ...current])
            nextNotice.current = issue ? 'Invoice issued in the preview.' : 'Draft invoice created.'
            close()
            window.location.hash = 'invoices/' + entry.id
          }} />
        ) : modal?.salesOrderForm ? (
          <SalesDocumentDialog title={modal.title} record={modal.record} creating={!modal.record} isOrder
            customers={customers.filter((account) => account.status !== 'Archived' || account.id === modal.record?.customerId)}
            quotations={quotations.filter((item) => item.status === 'Accepted' && (!item.orderId || item.orderId === modal.record?.id))}
            onClose={close} onSave={(fields, submit) => {
              const source = quotations.find(({ id }) => id === fields.quotationId)
              if (fields.quotationId && (!source || source.customerId !== fields.customerId || source.status !== 'Accepted' || (source.orderId && source.orderId !== modal.record?.id))) return 'Choose an available accepted quotation for this customer.'
              if (customer(fields.customerId)?.status === 'Archived' && submit) return 'Choose a customer with an open account.'
              const id = modal.record?.id ?? newId('order', 'SO')
              const record = modal.record
              const entry = { ...record, ...fields, id, date: record?.date ?? today(), status: submit ? 'Awaiting approval' : record?.status ?? 'Draft', fulfillment: record?.fulfillment ?? 'Not allocated', payment: record?.payment ?? 'Unpaid' }
              setOrders((current) => record ? current.map((item) => item.id === id ? entry : item) : [entry, ...current])
              setQuotations((current) => current.map((item) => item.id === source?.id ? { ...item, orderId: id } : item.orderId === id ? { ...item, orderId: undefined } : item))
              setQuery('')
              setNotice(submit ? 'Sales order submitted for approval in the preview.' : 'Sales order saved.')
              close()
            }} />
        ) : modal?.quotationForm ? (
          <SalesDocumentDialog title={modal.title} record={modal.record} creating={!modal.record} duplicating={modal.mode === 'duplicate'}
            customers={modal.record && modal.mode !== 'duplicate'
              ? customers.filter((account) => account.status !== 'Archived' || account.id === modal.record.customerId)
              : tradingCustomers}
            onClose={close} onSave={(fields, send) => {
              const error = saveQuotation(fields, modal.record, modal.mode, send)
              if (error) return error
              setQuery(''); setStatus(''); setOwner(''); setValidity(''); setPage(1)
              setNotice(send ? 'Quotation marked Sent in the preview.' : modal.record && modal.mode === 'edit' ? 'Quotation updated.' : 'Draft quotation created.')
              close()
            }} />
        ) : modal?.blockedCustomer ? (
          <BlockedCustomerDialog item={modal.blockedCustomer} transactions={modal.transactions} onClose={close} onArchive={() => {
            const id = modal.blockedCustomer.id
            setCustomers((current) => current.map((item) => item.id === id ? { ...item, status: 'Archived', updated: today() } : item))
            setNotice('Customer archived.')
            close()
          }} />
        ) : modal?.kind ? <SalesEditor key={modal.title + (modal.record?.id ?? '')} {...modal} customers={customers} orders={orderReady} onSave={save} onClose={close} /> :
          modal?.form ? <AdminActionForm id="sales-dialog-title" title={modal.title} description={modal.description} label={modal.label} danger={modal.danger} onClose={close} onSubmit={(event) => { event.preventDefault(); modal.action(); close() }} /> :
            <div className="admin-action-form"><header className="user-editor-header"><h2 id="sales-dialog-title">{titleCase(modal?.title)}</h2><AdminButton aria-label="Close details" onClick={close}>✕</AdminButton></header><div className="user-editor-body">{modal?.body}</div><footer className="user-editor-footer"><div className="actions">{modal?.print && <AdminButton primary onClick={() => window.print()}>Print / Save as PDF</AdminButton>}<AdminButton onClick={close}>Done</AdminButton></div></footer></div>}
      </dialog>
    </main>
  )
}
