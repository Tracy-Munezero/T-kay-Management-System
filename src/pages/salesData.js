export const salesperson = 'Aline Niyonsenga'
export const owners = [salesperson, 'Patrick Kalisa']
const contacts = [
  [82, 'Kigali Builders Ltd', 'Jean Bosco Habimana', 'Kigali · Gasabo', 3664000, 0],
  [79, 'Imanzi Contractors', 'Diane Mukamana', 'Kigali · Kicukiro', 1180000, 0],
  [74, 'Huye Hardware Ltd', 'Patrick Nshimiyimana', 'Huye', 0, 0],
  [68, 'Musanze Developments', 'Chantal Uwera', 'Musanze', 2950000, 1],
  [61, 'Rubavu Trading Co', 'Emmanuel Ndayisaba', 'Rubavu', 885000, 1],
  [57, 'Nyagatare Engineering', 'Alice Ingabire', 'Nyagatare', 0, 0],
]
export const customersSample = contacts.map(([id, name, contact, district, balance, owner], index) => ({
  id: 'CUS-RW-' + String(id).padStart(4, '0'), name, contact, phone: 'Sample contact ' + (index + 1), district, balance,
  owner: owners[owner], status: id === 68 ? 'Credit hold' : 'Active',
  ...(id === 82 && {
    phone: '+250 788 412 600', email: 'jeanbosco@kigalibuilders.rw', billingAddress: 'KG 15 Ave, Gasabo, Kigali',
    tin: '103456789', paymentTerms: 'Net 7', creditLimit: 10000000,
    note: 'Deliver cement and rebar together. Call Jean Bosco before dispatch.',
  }),
}))
const quotationRows = [
  [148, 1, '2026-10-23', '2026-10-30', 2360000, 'Sent'],
  [147, 2, '2026-10-23', '2026-11-06', 1770000, 'Draft'],
  [146, 4, '2026-10-22', '2026-10-27', 885000, 'Sent'],
  [145, 0, '2026-10-23', '2026-10-30', 5664000, 'Accepted', 'SO-RW-0264'],
  [144, 5, '2026-10-20', '2026-11-03', 3540000, 'Accepted'],
  [143, 3, '2026-10-16', '2026-10-23', 2950000, 'Expired'],
  [142, 1, '2026-10-14', '2026-10-21', 590000, 'Rejected'],
]
export const quotationsSample = quotationRows.map(([id, customer, created, validUntil, amount, status, orderId]) => ({
  id: 'QT-RW-' + String(id).padStart(4, '0'), customerId: customersSample[customer].id, created, validUntil, amount, status, orderId,
  owner: customersSample[customer].owner,
}))
export const warehouses = ['Kigali Main', 'Huye Depot']
const orderId = (id) => 'SO-RW-' + String(id).padStart(4, '0')
export const ordersSample = [
  [264, 0, 24, 5664000, 'Confirmed', 'Not picked', 'Partially paid', 0],
  [263, 1, 24, 2360000, 'Awaiting approval', 'Not allocated', 'Unpaid', 0],
  [262, 2, 23, 1770000, 'Picking', '60% picked', 'Paid', 1],
  [261, 4, 23, 885000, 'Dispatched', 'In transit', 'Unpaid', 0],
  [260, 5, 22, 3540000, 'Delivered', 'Delivered', 'Paid', 0],
  [259, 3, 22, 2950000, 'Draft', 'Not allocated', 'Unpaid', 1],
  [258, 1, 21, 590000, 'Cancelled', 'Released', 'Not invoiced', 0],
  [257, 0, 21, 5664000, 'Confirmed', 'Not picked', 'Not invoiced', 0],
].map(([id, customer, day, amount, status, fulfillment, payment, warehouse]) => ({
  id: orderId(id), customerId: customersSample[customer].id, date: '2026-10-' + day, amount, status, fulfillment, payment, warehouse: warehouses[warehouse],
  ...(id === 264 && {
    deliveryAddress: 'KG 15 Ave, Gasabo, Kigali', deliveryDate: '2026-10-27', quotationId: 'QT-RW-0145',
    subtotal: 4800000, taxRate: 18, tax: 864000,
    lines: [{ sku: 'CEM-042', quantity: 100, price: 12500 }, { sku: 'STL-012', quantity: 100, price: 35500 }],
  }),
}))
export const invoicesSample = [
  [312, 264, 0, '2026-10-24', '2026-10-31', 5664000, 3664000, 'Partially paid'],
  [311, 261, 4, '2026-10-23', '2026-11-06', 885000, 885000, 'Issued'],
  [310, 262, 2, '2026-10-23', '2026-10-30', 1770000, 0, 'Paid'],
  [309, 256, 3, '2026-10-15', '2026-10-22', 2950000, 2950000, 'Overdue'],
  [308, 255, 1, '', '2026-11-07', 2360000, 2360000, 'Draft'],
  [307, 254, 5, '2026-10-14', '2026-10-21', 590000, 0, 'Void'],
].map(([id, order, customer, issued, due, amount, balance, status]) => ({
  id: 'INV-RW-' + String(id).padStart(4, '0'), orderId: orderId(order), customerId: customersSample[customer].id, issued, due, amount, balance, status,
}))
export const inventorySample = [
  ['CEM-042', 'Cement 42.5N · 50 kg', 0, 'Cement', 480, 100, 200, 'bags'],
  ['STL-012', 'Rebar 12 mm · 12 m', 0, 'Steel', 320, 100, 150, 'units'],
  ['ELC-025', 'Cable 2.5 mm² · 100 m', 0, 'Electrical', 24, 8, 20, 'units'],
  ['TLS-008', 'Cordless drill · 18 V', 0, 'Tools', 18, 4, 10, 'units'],
  ['TIL-060', 'Floor tile · 60 × 60 cm', 1, 'Tiles', 640, 120, 200, 'tiles'],
  ['PNT-020', 'Emulsion paint · 20 L', 1, 'Paint', 0, 0, 25, 'units'],
].map(([sku, product, warehouse, category, onHand, reserved, reorder, unit]) => ({
  sku, product, warehouse: warehouses[warehouse], category, onHand, reserved, available: onHand - reserved, reorder, unit,
  status: onHand === reserved ? 'Out of stock' : onHand - reserved < reorder ? 'Low stock' : 'In stock',
}))
export const stock = [
  ['Cable', 'ELC-025', 'Kigali warehouse', '16', 'Below reorder level 20. Check delivery date before quoting.'],
  ['Paint', 'PNT-020', 'Huye Depot', '0', 'No available units. Ask Procurement for an estimated arrival date.'],
]
