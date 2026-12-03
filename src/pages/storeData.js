import { inventorySample } from './salesData.js'

export const manager = 'Claudine Uwase'
export const storeLocations = [
  { id: 'WH-RW-KGL', name: 'Kigali Main', location: 'Gasabo, Kigali', manager, occupied: 156, capacity: 200, units: 12480, value: 91200000, tasks: 12,
    address: 'KG 9 Ave, Gasabo, Kigali', contact: '+250 788 310 410', hours: 'Mon–Sat · 07:00–18:00 CAT', docks: 2,
    binOccupancy: { 'A-01': 85, 'B-03': 75, 'C-02': 65, 'C-04': 75 },
    bins: ['A-01', 'B-03', 'C-02', 'C-04'],
    zones: [['Zone A · Cement', 68, 80, 6], ['Zone B · Steel', 60, 80, 4], ['Zone C · Tools & electrical', 28, 40, 8]] },
  { id: 'WH-RW-HYE', name: 'Huye Depot', location: 'Ngoma, Huye', manager: 'Jean Paul Niyonzima', occupied: 62, capacity: 100, units: 6160, value: 37200000, tasks: 5,
    bins: ['A-02', 'C-01', 'D-01'],
    zones: [['Zone A · Building materials', 34, 50, 4], ['Zone C · Electrical & paint', 14, 25, 4], ['Zone D · Tiles', 14, 25, 3]] },
]
export const storeProducts = inventorySample.map((item, index) => ({
  ...item, id: item.sku + (item.warehouse === 'Huye Depot' ? '-HYE' : ''),
  bin: ['A-01', 'B-03', 'C-02', 'C-04', 'D-01', 'C-01'][index],
  barcode: index === 0 ? '6161101000425' : '',
}))
export const movementTypes = ['Receipt', 'Issue', 'Transfer', 'Adjustment']
export const storeMovements = [
  [418, '25', '08:20', 'Transfer', 'CEM-042', 'TRF-RW-0028', 'Kigali Main', 'Huye Depot', 40, manager, 'Replenishment', 'Pending approval'],
  [417, '25', '08:00', 'Issue', 'TIL-060', 'SO-RW-0261', 'Huye Depot', 'Rubavu Trading', -60, 'Jean Paul Niyonzima', 'Customer dispatch', 'Posted'],
  [416, '24', '15:10', 'Adjustment', 'TLS-008', 'ADJ-RW-0041', 'Kigali Main', 'Write-off', -1, manager, 'Damaged in storage', 'Posted'],
  [415, '23', '10:15', 'Receipt', 'CEM-042', 'GRN-RW-0094', 'Rwanda Steel', 'Kigali Main', 80, manager, 'PO-RW-0186 partial', 'Posted'],
  [414, '23', '10:15', 'Receipt', 'STL-012', 'GRN-RW-0094', 'Rwanda Steel', 'Kigali Main', 80, manager, 'PO-RW-0186 partial', 'Posted'],
  [413, '22', '14:40', 'Transfer', 'ELC-025', 'TRF-RW-0027', 'Huye Depot', 'Kigali Main', 12, 'Olivier Niyigena', 'Demand allocation', 'Posted'],
].map(([id, day, time, type, sku, reference, source, destination, quantity, actor, reason, status]) => ({
  id: 'MOV-RW-0' + id, date: '2026-10-' + day, time, type, sku, reference, source, destination, quantity, actor, reason, status,
}))
export const storeReceipts = [
  { id: 'PO-RW-0186', supplier: 'Rwanda Steel Ltd', warehouse: 'Kigali Main', date: '2026-10-26', time: '10:00', assignee: manager, lastReceipt: { reference: 'GRN-RW-0094', date: '2026-10-23' }, lines: [{ sku: 'CEM-042', ordered: 200, received: 80 }, { sku: 'STL-012', ordered: 200, received: 80 }] },
  { id: 'PO-RW-0185', supplier: 'Kigali Electrical Supply', warehouse: 'Kigali Main', date: '2026-10-28', time: '14:00', lines: [{ sku: 'ELC-025', ordered: 60, received: 0 }] },
  { id: 'PO-RW-0178', supplier: 'Ruliba Materials Ltd', warehouse: 'Huye Depot', date: '2026-10-27', late: true, lines: [{ sku: 'TIL-060', ordered: 300, received: 0 }] },
]
export const storeDispatches = [
  { id: 'SO-RW-0264', customer: 'Kigali Builders Ltd', warehouse: 'Kigali Main', date: '2026-10-27', lines: [{ sku: 'CEM-042', ordered: 100, picked: 0, dispatched: 0 }, { sku: 'STL-012', ordered: 100, picked: 0, dispatched: 0 }] },
  { id: 'SO-RW-0262', customer: 'Huye Hardware Ltd', warehouse: 'Kigali Main', date: '2026-10-26', lines: [{ sku: 'CEM-042', ordered: 100, picked: 60, dispatched: 0 }] },
  { id: 'SO-RW-0261', customer: 'Rubavu Trading Co', warehouse: 'Huye Depot', date: '2026-10-25', lines: [{ sku: 'TIL-060', ordered: 60, picked: 60, dispatched: 60 }] },
]
export const storeCounts = [
  { id: 'CC-RW-0038', adjustment: 'ADJ-RW-0044', productId: 'CEM-042', expected: 480, counted: 478, actor: manager, status: 'Draft', date: '2026-10-25', reason: 'Two torn cement bags quarantined during bin inspection.' },
  { id: 'CC-RW-0037', adjustment: 'ADJ-RW-0043', productId: 'ELC-025', expected: 24, counted: 25, actor: 'Olivier Niyigena', status: 'Submitted', date: '2026-10-24', reason: 'One additional roll found in the assigned bin.' },
  { id: 'CC-RW-0036', adjustment: 'ADJ-RW-0041', productId: 'TLS-008', expected: 19, counted: 18, actor: manager, status: 'Approved', date: '2026-10-24', reason: 'Damaged in storage.' },
  { id: 'CC-RW-0039', productId: 'ELC-025', expected: 24, actor: 'Olivier Niyigena', status: 'Scheduled', date: '2026-10-26' },
  { id: 'CC-RW-0040', productId: 'STL-012', expected: 320, actor: manager, status: 'Scheduled', date: '2026-10-26' },
]
