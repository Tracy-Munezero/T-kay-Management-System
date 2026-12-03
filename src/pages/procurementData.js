export const buyer = 'Eric Mugisha'
export const suppliersSample = [
  [41, 'Rwanda Steel Ltd', 'Patrick Rukundo', '+250 788 520 410', 'Steel & cement', 'Net 30', 96, 'Preferred'],
  [38, 'Kigali Electrical Supply', 'Grace Akimana', '+250 788 902 005', 'Electrical', 'Net 14', 92, 'Active'],
  [35, 'Muhanga Building Supplies', 'Claude Niyigena', '+250 783 770 118', 'Cement', 'Net 30', 94, 'Active'],
  [31, 'Ruliba Materials Ltd', 'Ange Mukamurenzi', '+250 788 654 990', 'Bricks & tiles', 'Net 14', 88, 'Active'],
  [28, 'Akagera Industrial Ltd', 'David Mugabo', '+250 788 881 316', 'Tools', 'Net 30', 97, 'Active'],
  [22, 'Rusizi Timber Co', 'Marie Umutoni', '+250 788 202 019', 'Timber', 'Net 7', 90, 'Active'],
].map(([id, name, contact, phone, category, terms, performance, status]) => ({
  id: 'SUP-RW-' + String(id).padStart(4, '0'), name, contact, phone, category, terms, performance, status,
}))

export const purchaseOrdersSample = [
  [186, 0, '20', '2026-10-26', 8260000, 'Partially received', 40, 'Kigali Main'],
  [185, 1, '22', '2026-10-28', 3540000, 'Sent', 0, 'Kigali Main'],
  [184, 2, '23', '2026-10-30', 5900000, 'Approved', 0, 'Huye Depot'],
  [183, 3, '24', '2026-11-02', 2832000, 'Pending approval', 0, 'Kigali Main'],
  [182, 4, '24', '2026-11-04', 1770000, 'Draft', 0, 'Kigali Main'],
  [181, 5, '16', '2026-10-23', 4130000, 'Received', 100, 'Huye Depot'],
  [180, 3, '15', '', 1180000, 'Cancelled', 0, 'Kigali Main'],
  [179, 3, '23', '2026-11-03', 11800000, 'Pending approval', 0, 'Kigali Main'],
  [178, 3, '19', '2026-10-27', 2360000, 'Sent', 0, 'Kigali Main'],
  [176, 2, '24', '2026-11-06', 4720000, 'Pending approval', 0, 'Huye Depot'],
  [174, 4, '24', '2026-11-07', 6490000, 'Pending approval', 0, 'Kigali Main'],
].map(([id, supplier, day, expected, amount, status, received, warehouse]) => ({
  id: 'PO-RW-' + String(id).padStart(4, '0'), supplierId: suppliersSample[supplier].id, buyer,
  created: '2026-10-' + day, expected, amount, status, received, warehouse,
  ...(id === 186 && {
    supplierReference: 'RS-QUO-1020 · 20 Oct 2026',
    supplierEmail: 'patrick@rwandasteel.rw',
    taxRate: 18,
    lines: [
      { sku: 'CEM-042', product: 'Cement 42.5N · 50 kg', ordered: 200, received: 80, unitCost: 10000 },
      { sku: 'STL-012', product: 'Rebar 12 mm · 12 m', ordered: 200, received: 80, unitCost: 25000 },
    ],
    history: [
      ['Draft created & submitted', '20 Oct · 09:15 · Eric Mugisha'],
      ['Finance approved', '20 Oct · 14:20 · Diane Mukamana · Budget verified'],
      ['Director approved', '21 Oct · 08:45 · Samuel Nkurunziza'],
      ['Sent to supplier', '21 Oct · 09:00 · Eric Mugisha'],
      ['Partially received · 40%', '23 Oct · GRN-RW-0094 · Claudine Uwase'],
    ],
  }),
}))

export const deliveriesSample = [
  ['0058', '0186', '2026-10-26', '10:00', 'R-01', '400 / 160 units', 'On time'],
  ['0059', '0185', '2026-10-28', '14:00', 'R-02', '60 / 0 rolls', 'On time'],
  ['0060', '0184', '2026-10-30', '09:00', 'R-01', '500 / 0 bags', 'On time'],
  ['0052', '0178', '2026-10-27', '', 'R-02', '300 / 0 boxes', 'Late'],
].map(([id, order, eta, time, dock, quantity, flag]) => ({
  id: 'SHP-RW-' + id, orderId: 'PO-RW-' + order, eta, time, dock, quantity, flag,
  ...(id === '0058' && {
    receiver: 'Claudine Uwase · Store Manager',
    bins: 'Cement A-01 · Rebar B-03',
    carrier: 'Rwanda Steel fleet · RAC 284 G',
    discrepancy: 'None on first shipment',
    history: [
      ['Supplier confirmed', '21 Oct · Purchase order accepted by Patrick Rukundo'],
      ['First shipment received', '23 Oct · 80 cement bags and 80 rebar pieces · GRN-RW-0094'],
      ['Remaining goods packed', '25 Oct · 120 cement bags and 120 rebar pieces'],
    ],
  }),
}))

export const approvalsSample = [
  ['0083', '0183', 'Finance review', 'Diane Mukamana', '24', 'Pending'],
  ['0079', '0179', 'Director review', 'Samuel Nkurunziza', '23', 'Pending'],
  ['0076', '0176', 'Finance review', 'Diane Mukamana', '24', 'Pending'],
  ['0074', '0174', 'Director review', 'Samuel Nkurunziza', '24', 'Pending'],
  ['0072', '0184', 'Completed', 'Samuel Nkurunziza', '23', 'Approved'],
].map(([id, order, stage, assignee, day, status]) => ({
  id: 'APR-RW-' + id, orderId: 'PO-RW-' + order, stage, assignee, submitted: '2026-10-' + day, status,
}))
