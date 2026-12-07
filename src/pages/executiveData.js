export const cash = [['Operating cash flow', '6.8M RWF'], ['Investing activities', '−2.1M RWF'], ['Financing activities', '−1.9M RWF'], ['Net cash movement', '+2.8M RWF'], ['Ending cash', '21.4M RWF']]
export const health = [['Healthy stock', 72], ['At risk', 18], ['Excess / obsolete', 10]]
export const purchaseStates = [
  ['Awaiting approval', '22', '1.1M RWF', '2 overdue'], ['Supplier confirmed', '96', '3.8M RWF', 'On track'],
  ['In transit', '48', '1.0M RWF', '4 delayed'], ['Partial receipt', '18', '0.4M RWF', 'Review'],
]
export const insights = [
  ['High', 'Margin pressure in Components', 'Gross margin is 2.3 points below plan in Europe.'],
  ['Opportunity', 'Forecast raised for Digital', 'Q4 forecast increased by 1.2M RWF after pipeline review.'],
  ['Watch', 'Supplier concentration risk', 'Orion Metals represents 28% of critical spend.'],
]
export const risks = [
  ['High', 'Nexus Components delay', '276k RWF purchase order is six days late.'],
  ['Watch', 'Orion concentration', '28% of critical metals spend.'],
  ['Review', 'Invoice mismatch', 'Three-way match failed on INV-9921.'],
  ['Resolved', 'Vela quality recovery', 'Defect rate improved to 0.8%.'],
]
export const reorder = [
  ['High', 'Servo controller', 'CMP-4412 · 2 days cover'], ['High', 'Aluminum billet', 'RAW-1830 · 4 days cover'],
  ['Medium', 'Export carton 24L', 'PKG-7741 · 6 days cover'], ['Medium', 'Bearing assembly', 'MRO-2902 · 7 days cover'], ['Low', 'Power module', 'ELE-9108 · 9 days cover'],
]
export const orders = [
  ['PO-48219', 'Orion Metals', 'Raw materials', '482k RWF', 'Oct 08', 'In transit'],
  ['PO-48188', 'Vela Logistics', 'Freight', '318k RWF', 'Oct 12', 'Confirmed'],
  ['PO-48160', 'Nexus Components', 'Electronics', '276k RWF', 'Oct 05', 'Delayed'],
  ['PO-48142', 'Solara Systems', 'IT hardware', '214k RWF', 'Oct 19', 'Approval'],
  ['PO-48094', 'Acme Industrial', 'MRO', '188k RWF', 'Oct 14', 'Partial receipt'],
]
export const forecast = [
  ['October', '5.2', '0.8', '5.4'], ['November', '5.0', '1.1', '5.3'], ['December', '5.7', '1.4', '5.8'], ['Q4 total', '15.9', '3.3', '16.5'],
]
export const slowStock = [
  ['FG-8821', 'Legacy drive unit', '184k RWF', '214d'], ['RAW-3450', 'Specialty steel coil', '142k RWF', '187d'],
  ['CMP-1092', 'Gen-2 sensor board', '118k RWF', '166d'], ['PKG-7204', 'Branded retail carton', '92k RWF', '149d'], ['MRO-6021', 'Hydraulic seal kit', '78k RWF', '137d'],
]
export const statement = [
  ['Revenue', '5.70', '5.50', '+0.20', '48.60', '47.38'],
  ['Cost of goods sold', '3.20', '3.20', '0.00', '27.80', '27.70'],
  ['Gross profit', '2.50', '2.30', '+0.20', '20.80', '19.68'],
  ['Operating expense', '1.60', '1.70', '+0.10', '13.20', '13.42'],
  ['Operating profit', '0.90', '0.60', '+0.30', '7.60', '6.26'],
]
export const dashboards = {
  overview: {
    title: 'Executive Overview', description: 'Enterprise performance at a glance across revenue, operations, cash, and supply.',
    period: 'FY 2026 · YTD',
    metrics: [
      ['Revenue', '48.6M RWF', '+8.4%', 'YTD · 102% of plan'], ['Gross margin', '42.8%', '+1.6 pts', 'Target 41.5%'],
      ['Operating expense', '13.2M RWF', '+2.1%', '3.4% under budget', 'blue'], ['EBITDA', '8.7M RWF', '+12.7%', '17.9% margin'],
      ['Cash position', '21.4M RWF', '+2.8M RWF', '126 days runway'], ['Inventory value', '14.8M RWF', '−3.2%', '6.1× annual turns', 'blue'],
      ['Open purchase orders', '6.3M RWF', '184 POs', '22 require action', 'amber'], ['Forecast accuracy', '94.2%', '+2.4 pts', 'Rolling 90-day'],
    ],
    trend: ['Revenue vs target', '48.6M RWF actual · 47.7M RWF target', 'Revenue', [18, 43, 36, 72, 61, 92], 60],
    bars: ['Performance by business unit', 'Revenue contribution and plan attainment', [['North', 86], ['Europe', 64], ['APAC', 48], ['Digital', 72], ['Services', 39]], 'North America · 108% of plan'],
  },
  sales: {
    title: 'Sales Analytics', context: 'Commercial / Sales', description: 'Revenue performance, customer momentum, and forward-looking pipeline coverage.',
    period: 'Q3 FY 2026',
    metrics: [
      ['Revenue', '14.9M RWF', '+9.1%', 'Q3 recognized'], ['Orders', '4,862', '+6.4%', '382 this week'],
      ['Average order value', '3,064 RWF', '+2.5%', 'Enterprise mix improving', 'blue'], ['Win rate', '31.6%', '+1.8 pts', 'Rolling 90-day'],
      ['Target attainment', '103.2%', '0.46M RWF over', 'Of quarterly revenue target'],
    ],
    trend: ['Revenue trend', 'Actual vs quarterly target · RWF Millions', 'Actual', [16, 35, 44, 57, 76, 96], 60],
    bars: ['Sales by region', 'Quarter revenue index', [['NA', 92], ['EMEA', 68], ['APAC', 77], ['LATAM', 49]], 'APAC growth leads · +18.2%'],
  },
  procurement: {
    title: 'Procurement Performance', context: 'Operations / Procurement', description: 'Spend efficiency, supplier reliability, and purchase-order execution.',
    period: 'FY 2026 · YTD',
    metrics: [
      ['Total spend', '32.7M RWF', '+4.8%', '74% contracted', 'blue'], ['Realized savings', '2.46M RWF', '112%', 'Of annual target'],
      ['Active suppliers', '286', '−12', 'Supplier consolidation'], ['Open purchase orders', '184', '6.3M RWF', '22 pending approval', 'amber'],
      ['On-time delivery', '93.6%', '+1.2 pts', 'Target 95%', 'amber'], ['Purchase-price variance', '−1.8%', '0.59M RWF', 'Favorable vs standard'],
    ],
    trend: ['Spend trend', 'Monthly invoiced spend · RWF Millions', 'Actual spend', [23, 35, 16, 62, 55, 82], 58],
    bars: ['Spend by category', 'YTD category distribution', [['Raw', 92], ['Logistics', 73], ['IT', 56], ['MRO', 47], ['Prof.', 35]], 'Raw materials · 12.4M RWF · 38%'],
  },
  inventory: {
    title: 'Inventory Intelligence', context: 'Operations / Inventory', description: 'Balance availability, working capital, and warehouse capacity across the network.',
    period: 'As of Sep 30',
    metrics: [
      ['Inventory value', '14.8M RWF', '−3.2%', '0.5M RWF released'], ['Inventory turnover', '6.1×', '+0.4×', 'Annualized'],
      ['Days on hand', '59.8', '−4.1 days', 'Target ≤ 62 days'], ['Stockout rate', '2.4%', '+0.3 pts', '127 active SKUs', 'amber'],
      ['Excess stock', '1.48M RWF', '10.0%', 'Of total value', 'red'], ['Warehouse utilization', '82.6%', '+2.2 pts', 'Network average', 'amber'],
    ],
    trend: ['Inventory value & turns', 'Rolling six months', 'Value', [94, 66, 47, 34, 22, 10]],
    bars: ['Inventory by category', 'Relative book value', [['Raw', 96], ['WIP', 76], ['Finished', 58], ['MRO', 43], ['Other', 31]], 'Across 6,284 SKUs · 14.8M RWF'],
  },
  finance: {
    title: 'Financial Performance', context: 'Finance / Performance', description: 'Profitability, budget performance, and cash movement for the consolidated group.',
    period: 'Sep 2026',
    metrics: [
      ['Revenue', '48.6M RWF', '+8.4%', 'YTD'], ['Gross profit', '20.8M RWF', '+12.6%', '42.8% margin'], ['Operating profit', '7.6M RWF', '+15.2%', '15.6% margin'],
      ['EBITDA', '8.7M RWF', '+12.7%', '17.9% margin'], ['Net income', '5.1M RWF', '+10.9%', '10.5% margin'],
      ['Cash balance', '21.4M RWF', '+2.8M RWF', 'Vs Aug close'], ['Budget variance', '+1.2M RWF', '2.6%', 'Favorable EBITDA'],
    ],
    trend: ['P&L trend', 'Monthly revenue and EBITDA · RWF Millions', 'Revenue', [15, 34, 38, 66, 77, 90], 58],
    bars: ['Expense breakdown', 'YTD operating expense index', [['People', 92], ['S&M', 68], ['Tech', 58], ['G&A', 42], ['Other', 31]], 'Total OpEx · 13.2M RWF'],
  },
}

export const kpis = [
  ['Revenue growth', 'Financial', '8.4%', '7.0%', '+1.4 pts', 'On track', 'L. Morgan', '↗'],
  ['Gross margin', 'Financial', '42.8%', '41.5%', '+1.3 pts', 'On track', 'R. Patel', '↗'],
  ['EBITDA margin', 'Financial', '17.9%', '17.0%', '+0.9 pts', 'On track', 'R. Patel', '↗'],
  ['Forecast accuracy', 'Operations', '94.2%', '95.0%', '−0.8 pts', 'Watch', 'D. Kim', '→'],
  ['On-time delivery', 'Operations', '93.6%', '95.0%', '−1.4 pts', 'Watch', 'S. Lewis', '↗'],
  ['Inventory turns', 'Operations', '6.1×', '6.4×', '−0.3×', 'At risk', 'A. Singh', '↘'],
  ['Employee attrition', 'People', '8.7%', '< 9.0%', '+0.3 pts', 'On track', 'J. Torres', '→'],
  ['Customer NPS', 'Customer', '54', '58', '−4', 'At risk', 'L. Morgan', '↘'],
]

export const reports = [
  ['Weekly sales pulse', 'Sales', 'Liam Morgan', 'Sales analytics', 'sales', 'Pipeline, bookings, win rate, and regional performance.'],
  ['Supplier scorecard', 'Procurement', 'Sofia Lewis', 'Supplier performance', 'procurement', 'Delivery, quality, price variance, and supplier risk.'],
  ['Inventory health pack', 'Inventory', 'Arun Singh', 'Inventory health', 'inventory', 'Stock health, aging, turns, and reorder exceptions.'],
  ['Monthly finance review', 'Finance', 'Rina Patel', 'Financial statements', 'finance', 'P&L, budget variance, cash flow, and management notes.'],
  ['Executive performance pack', 'Executive', 'Maya Chen', 'Executive report', 'overview'],
  ['Q3 sales forecast', 'Sales', 'Liam Morgan', 'Sales analytics', 'sales'],
  ['Open PO exception report', 'Procurement', 'Sofia Lewis', 'Supplier performance', 'procurement'],
  ['Inventory aging detail', 'Inventory', 'Arun Singh', 'Inventory health', 'inventory'],
  ['September flash P&L', 'Finance', 'Rina Patel', 'Financial statements', 'finance'],
]
export const sampleSchedules = [
  { name: 'Monday executive brief', report: 'Executive performance pack', frequency: 'Weekly', day: 'Monday', time: '07:00', timezone: 'America/New_York', format: 'PDF', status: 'Active' },
  { name: 'Daily sales pulse', report: 'Weekly sales pulse', frequency: 'Weekdays', time: '08:00', timezone: 'America/New_York', format: 'Excel (.xlsx)', status: 'Active' },
  { name: 'Supplier risk digest', report: 'Supplier scorecard', frequency: 'Weekly', day: 'Friday', time: '16:00', timezone: 'America/New_York', format: 'PDF', status: 'Active' },
  { name: 'Month-end finance pack', report: 'Monthly finance review', frequency: 'Monthly', day: '2', time: '08:00', timezone: 'America/New_York', format: 'PDF + Excel', status: 'Failed' },
]
