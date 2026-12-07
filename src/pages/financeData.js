export const period = 'September 2026'
export const departments = ['Procurement', 'Operations', 'Sales & marketing', 'People & admin', 'Technology']
export const monthly = [['Apr', 198.2, 149.1], ['May', 217.3, 162.1], ['Jun', 231.1, 157.5], ['Jul', 247.2, 172.4], ['Aug', 254.4, 181.3], ['Sep', 286.4, 173.8]]
export const aging = [['Not yet due', 'RWF 40.1M'], ['1–30 days overdue', 'RWF 5.2M'], ['31–60 days overdue', 'RWF 2.5M']]
export const profit = [['Product sales', 'RWF 214.8M'], ['Rental income', 'RWF 42.6M'], ['Service income', 'RWF 29.0M'], ['Operating expenses', '(RWF 173.8M)'], ['Operating surplus', 'RWF 112.6M']]
export const reportNames = ['Profit & loss', 'Balance sheet', 'Cash flow statement', 'Receivables aging', 'Budget versus actuals', 'General ledger']
export const financeSections = {
  overview: ['Financial operations', 'Cash position, budget control, payment approvals and records.', 'grid'],
  income: ['Income', 'Track customer receipts, revenue sources and outstanding receivables.', 'analytics'],
  expenses: ['Expenses', 'Control operating spend, supporting receipts and approval progress.', 'expenses'],
  payments: ['Payments', 'Manage supplier payables, customer collections and scheduled bank transfers.', 'wallet'],
  budgets: ['Budgets', 'Manage allocations, actual spend and committed costs across departments.', 'chart'],
  receipts: ['Receipts & supporting documents', 'Verify financial evidence and resolve missing or unclear documents.', 'upload'],
  approvals: ['Finance approvals', 'Review assigned requests, verify evidence and track the authorization chain.', 'shield'],
  reports: ['Financial reports', 'Understand performance, prepare period reports and export financial records.', 'reporting'],
}
export const financeRecords = {
  income: [
    ['INC-260924', '2026-09-30', 'Kigali Heights', 'Rental income', 'Bank · Equity', 'Bank transfer', 8420000, 'Received'],
    ['INC-260923', '2026-09-29', 'Umucyo Traders', 'Product sales', 'Bank · BK', 'Bank transfer', 3240000, 'Received'],
    ['INC-260919', '2026-09-28', 'Akagera Retail', 'Product sales', 'Trade debtors', 'On credit', 2500000, 'Overdue'],
    ['INC-260918', '2026-09-28', 'Musanze Logistics', 'Service income', 'Bank · Equity', 'Bank transfer', 6850000, 'Received'],
    ['INC-260915', '2026-09-27', 'Nyungwe Supplies', 'Product sales', 'Trade debtors', 'On credit', 4760000, 'Due 08 Oct'],
  ].map(([id, date, name, category, account, method, amount, status]) => ({ id, date, name, category, account, method, amount, status })),
  expenses: [
    ['EXP-260918', '2026-09-28', 'Eric Niyonzima', 'Travel · supplier site visit', 'Travel', 'Operations', 684000, 'Verified', 'Finance review'],
    ['EXP-260921', '2026-09-29', 'SP Rwanda', 'Fuel & fleet expenses', 'Fuel & fleet', 'Operations', 1280000, 'Verified', 'Approved'],
    ['EXP-260922', '2026-09-29', 'Kigali Office Supply', 'Printer consumables', 'Office supplies', 'People & admin', 326000, 'Uploaded', 'Pending'],
    ['EXP-260916', '2026-09-27', 'Imena Media', 'September campaign', 'Marketing', 'Sales & marketing', 2100000, 'Verified', 'Approved'],
    ['EXP-260912', '2026-09-26', 'Musanze Lodge', 'Field team accommodation', 'Travel', 'Operations', 540000, 'Missing', 'Awaiting receipt'],
    ['EXP-260920', '2026-09-29', 'Warehouse repairs', 'Warehouse maintenance', 'Maintenance', 'Operations', 3040000, 'Verified', 'Finance review'],
    ['EXP-260905', '2026-09-25', 'SP Rwanda', 'Fuel receipt replacement', 'Fuel & fleet', 'Operations', 218000, 'Rejected', 'Awaiting receipt'],
  ].map(([id, date, name, description, category, department, amount, evidence, status]) => ({ id, date, name, description, category, department, amount, evidence, status })),
  payments: [
    ['PAY-260977', 'Kivu Industrial', 'INV-KI-0926', '2026-10-02', '2026-10-02', 'Bank · Equity', 'Bank transfer', 5160000, 'Pending CFO'],
    ['PAY-260976', 'Rwanda Steel', 'INV-RS-26094', '2026-10-01', '2026-10-02', 'Bank · Equity', 'Bank transfer', 6240000, 'Pending CFO'],
    ['PAY-260970', 'Musanze Logistics', 'INV-ML-0930', '2026-09-29', '', 'Bank · BK', 'Bank transfer', 2760000, 'Pending'],
    ['PAY-260968', 'SP Rwanda', 'INV-SP-0918', '2026-10-02', '2026-10-02', 'Bank · BK', 'Bank transfer', 4280000, 'Scheduled'],
    ['PAY-260960', 'Kigali Office Supply', 'INV-KOS-0904', '2026-09-28', '2026-09-28', 'Bank · Equity', 'Bank transfer', 326000, 'Completed'],
    ['PAY-260955', 'Eric Niyonzima', 'EXP-260890', '2026-09-26', '2026-09-26', 'Bank · BK', 'Reimbursement', 420000, 'Completed'],
  ].map(([id, name, reference, date, scheduled, account, method, amount, status]) => ({ id, name, reference, date, scheduled, account, method, amount, status })),
  budgets: [
    ['BUD-01', 'Procurement', 'Claudine Mutesi', 114600000, 89400000, 8200000, 'Threshold alert'],
    ['BUD-02', 'Operations', 'Jean Claude', 65800000, 42100000, 5100000, 'Active'],
    ['BUD-03', 'Sales & marketing', 'Aline Ingabire', 25300000, 18700000, 1400000, 'Active'],
    ['BUD-04', 'People & admin', 'Grace Uwera', 41400000, 23600000, 2300000, 'Active'],
    ['BUD-05', 'Technology', 'Samuel Hirwa', 37800000, 0, 2400000, 'Active'],
  ].map(([id, name, owner, amount, actual, committed, status]) => ({ id, name, owner, amount, actual, committed, status, period })),
  receipts: [
    ['DOC-01', 'Travel_receipts_EXP-260918.pdf', 'EXP-260918', 'Eric Niyonzima', '2026-09-29', 'PDF', 684000, 'Verified'],
    ['DOC-02', 'Kivu_Industrial_INV-KI-0926.pdf', 'PAY-260977', 'Diane Uwase', '2026-09-30', 'PDF', 5160000, 'Verified'],
    ['DOC-03', 'Kigali_Heights_bank_credit.pdf', 'INC-260924', 'Diane Uwase', '2026-09-30', 'PDF', 8420000, 'Verified'],
    ['DOC-04', 'Office_supplies_receipt.jpg', 'EXP-260922', 'Grace Uwera', '2026-09-29', 'JPG', 326000, 'Uploaded'],
    ['DOC-05', 'No receipt attached', 'EXP-260912', 'Eric Niyonzima', '', '', 540000, 'Missing'],
    ['DOC-06', 'Fleet_receipt_260905.png', 'EXP-260905', 'Jean Claude', '2026-09-25', 'PNG', 218000, 'Rejected'],
  ].map(([id, name, reference, owner, date, category, amount, status]) => ({ id, name, reference, owner, date, category, amount, status })),
  approvals: [
    ['PAY-B260930', 'Supplier batch · 4 payments', 'Payment', 18400000, 'Diane Uwase', '2026-10-01', 'High', 'CFO approval', 'Verified'],
    ['EXP-260918', 'Travel · Rubavu site visit', 'Expense', 684000, 'Eric Niyonzima', '2026-09-30', 'High', 'Finance review', 'Verified', true],
    ['BR-260930', 'Sales & marketing → Operations', 'Budget', 3200000, 'Diane Uwase', '2026-09-30', 'Normal', 'Finance lead', 'Verified'],
    ['EXP-260920', 'Warehouse repairs', 'Expense', 3040000, 'Jean Claude', '2026-10-02', 'Normal', 'Finance review', 'Verified'],
    ['EXP-260912', 'Accommodation', 'Expense', 540000, 'Eric Niyonzima', '2026-10-02', 'Normal', 'Awaiting receipt', 'Missing', true],
  ].map(([id, name, category, amount, owner, date, priority, status, evidence, assigned]) => ({ id, name, category, amount, owner, date, priority, status, evidence, assigned })),
}
export const ledgerSample = [
  ['TXN-81294', '2026-09-30', 'Customer receipt · Kigali Heights', 'Bank · Equity', 8420000, 'Completed', 'income', 'INC-260924'],
  ['TXN-81277', '2026-09-30', 'Supplier payment · Kivu Industrial', 'Trade payables', -5160000, 'Pending', 'payments', 'PAY-260977'],
  ['TXN-81251', '2026-09-29', 'Fuel & fleet expenses', 'Operating expense', -1280000, 'Approved', 'expenses', 'EXP-260921'],
  ['TXN-81232', '2026-09-29', 'Customer receipt · Umucyo Traders', 'Bank · BK', 3240000, 'Completed', 'income', 'INC-260923'],
]
