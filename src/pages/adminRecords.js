export const moduleNames = ['CRM', 'Sales', 'Proc.', 'Inventory', 'Finance', 'Docs', 'Workflow', 'Reports']

export const moduleAccess = [
  ['Finance Manager', 'Role', 'All entities', ['View', '', 'View', 'View', 'Full', 'Edit', 'Approve', 'View']],
  ['Procurement Officer', 'Role', 'Assigned BU', ['', 'View', 'Full', 'Edit', 'View', 'Edit', 'Approve', 'View']],
  ['Sales Supervisor', 'Role', 'Own team', ['Full', 'Full', '', 'View', '', 'Edit', 'Approve', 'View']],
  ['Claudine Uwera', 'User', 'Read-only', ['View', 'View', 'View', 'View', 'View', 'View', '', 'Full']],
  ['Patrick Niyonzima', 'User', 'Kigali warehouse', ['', '', 'Full', 'Edit', 'Restricted', 'Edit', 'Approve', 'View']],
  ['AUCA Project Liaison', 'Role', 'Partnership records', ['View', '', 'View', '', 'View', 'Edit', 'View', 'View']],
]

export const accessRequests = [
  { id: 1, name: 'Finance Manager', module: 'Finance', level: 'Approve', title: 'Finance approval' },
  { id: 2, name: 'Patrick Niyonzima', module: 'Inventory', level: 'Full', title: 'Inventory write access' },
  { id: 3, name: 'AUCA Project Liaison', module: 'Reports', level: 'Full', title: 'Cross-entity report access' },
]

export const loginEvents = [
  ['30 Sep · 10:42:18', 'Aline Mukamana', '192.0.2.84', 'Kigali, RW', 'Chrome 129 · Windows 11', 'Successful', 'Low'],
  ['30 Sep · 10:31:02', 'Jean Bosco Mugisha', '198.51.100.44', 'Kigali, RW', 'Edge · Windows 10', 'Failed', 'High'],
  ['30 Sep · 10:18:47', 'Patrick Niyonzima', '192.0.2.21', 'Kigali, RW', 'Chrome · Android 15', 'Successful', 'Low'],
  ['30 Sep · 09:58:33', 'Diane Uwase', '203.0.113.12', 'Huye, RW', 'Safari · macOS 15', 'Successful', 'Low'],
  ['30 Sep · 09:41:09', 'Unknown account', '198.51.100.19', 'Nairobi, KE', 'Firefox · Linux', 'Blocked', 'Critical'],
  ['30 Sep · 09:12:56', 'Claudine Uwera', '192.0.2.71', 'Kigali, RW', 'Chrome · Windows 11', 'MFA challenge', 'Medium'],
  ['29 Sep · 16:22:09', 'Jean Bosco Mugisha', '198.51.100.44', 'Kigali, RW', 'Edge · Windows 10', 'Failed', 'High'],
]

export const auditEvents = [
  ['30 Sep · 10:18', 'Eric Nshimiyimana', 'Changed permission', 'Finance', 'Finance Manager', 'High', '009184', 'Admin console', 'Finance / Approve: Disabled', 'Finance / Approve: Enabled'],
  ['30 Sep · 09:32', 'Claudine Uwera', 'Exported audit report', 'Reports', 'AUD-2026-0930', 'Info', '009183', 'Admin console', 'Report ready', 'CSV exported'],
  ['30 Sep · 08:55', 'System policy', 'Suspended account', 'Security', 'Jean Bosco Mugisha', 'Warning', '009182', 'Automated policy', 'Account active', 'Account suspended'],
  ['29 Sep · 16:44', 'Eric Nshimiyimana', 'Created user', 'Users', 'Patrick Niyonzima', 'Medium', '009181', 'Admin console', 'No account', 'Invitation pending'],
  ['29 Sep · 15:09', 'Aline Mukamana', 'Approved invoice', 'Finance', 'INV-2026-0841', 'Medium', '009180', 'Staff workspace', 'Awaiting approval', 'Approved'],
  ['29 Sep · 13:28', 'Diane Uwase', 'Updated opportunity', 'CRM', 'OPP-2026-0318', 'Info', '009179', 'Staff workspace', 'Open', 'In review'],
]
