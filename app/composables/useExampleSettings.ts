// Mock data for the Settings example. Kept in useState so changes survive moving between tabs.

export const memberRoles = ['Owner', 'Admin', 'Member'] as const
export type MemberRole = typeof memberRoles[number]

export const memberRoleDescriptions: Record<MemberRole, string> = {
  Owner: 'Full access, including billing and deleting the business',
  Admin: 'Manage settings and members',
  Member: 'Create and edit orders and invoices'
}

export interface Member {
  id: number
  name: string
  email: string
  role: MemberRole
  // Invited people show as pending until they accept.
  pending?: boolean
}

export const fiscalYearStarts = [
  { value: 'january', label: 'January 1' },
  { value: 'april', label: 'April 1' },
  { value: 'shrawan', label: 'Shrawan 1 (Nepali fiscal year)' }
]

export const dueDayOptions = [
  { value: 0, label: 'Due on receipt' },
  { value: 7, label: '7 days' },
  { value: 15, label: '15 days' },
  { value: 30, label: '30 days' },
  { value: 45, label: '45 days' },
  { value: 60, label: '60 days' }
]

export function useExampleSettings() {
  const business = useState('example-settings-business', () => ({
    name: 'Acme Store',
    logo: '',
    email: 'accounts@example.com',
    phone: '01-4412345',
    address: 'Putalisadak, Kathmandu',
    pan: '601234567',
    fiscalYearStart: 'january',
    currency: 'USD'
  }))

  const invoicing = useState('example-settings-invoicing', () => ({
    prefix: 'INV-',
    nextNumber: 26,
    dueDays: 30,
    terms: 'Goods once sold are not returnable. Please pay within the due date.'
  }))

  const notifications = useState('example-settings-notifications', () => ({
    email: true,
    inApp: true,
    invoicePaid: true,
    invoiceOverdue: true,
    newOrder: false,
    orderCanceled: true,
    memberJoined: false
  }))

  const members = useState<Member[]>('example-settings-members', () => [
    { id: 1, name: 'Sita Sharma', email: 'sita@example.com', role: 'Owner' },
    { id: 2, name: 'Ram Thapa', email: 'ram@example.com', role: 'Admin' },
    { id: 3, name: 'Gita Karki', email: 'gita@example.com', role: 'Member' },
    { id: 4, name: 'Hari Gurung', email: 'hari@example.com', role: 'Member' },
    { id: 5, name: '', email: 'bikash@example.com', role: 'Member', pending: true }
  ])

  return { business, invoicing, notifications, members }
}
