import type { BadgeProps } from '@nuxt/ui'

// Mock data and calculations for the Invoice example. Field set follows the
// sales invoice in Awecount (core fields only).

export const VAT_RATE = 0.13

export const invoicePaymentMethods = ['Pay later', 'Cash', 'Bank transfer'] as const
export const discountTypes = ['Percent', 'Amount'] as const
export const rowTaxes = [
  { value: 'VAT', label: 'VAT 13%' },
  { value: 'None', label: 'No VAT' }
] as const

export type DiscountType = typeof discountTypes[number]
export type RowTax = typeof rowTaxes[number]['value']

export const invoiceParties = [
  { value: 'himalayan-traders', label: 'Himalayan Traders Pvt. Ltd.', address: 'New Road, Kathmandu' },
  { value: 'everest-supplies', label: 'Everest Supplies', address: 'Lakeside, Pokhara' },
  { value: 'annapurna-mart', label: 'Annapurna Mart', address: 'Bhairahawa, Rupandehi' },
  { value: 'kathmandu-cafe', label: 'Kathmandu Cafe', address: 'Thamel, Kathmandu' },
  { value: 'lumbini-hardware', label: 'Lumbini Hardware Store', address: 'Butwal, Rupandehi' }
]

export const invoiceProducts = [
  { value: 'laptop', label: 'Laptop 14"', unit: 'pcs', rate: 85000, tax: 'VAT' as RowTax },
  { value: 'monitor', label: 'Monitor 24"', unit: 'pcs', rate: 22500, tax: 'VAT' as RowTax },
  { value: 'keyboard', label: 'Wireless keyboard', unit: 'pcs', rate: 3200, tax: 'VAT' as RowTax },
  { value: 'cable', label: 'Network cable', unit: 'm', rate: 45, tax: 'VAT' as RowTax, packs: [{ unit: 'roll', size: 305 }] },
  { value: 'support', label: 'Installation and support', unit: 'hr', rate: 1500, tax: 'VAT' as RowTax },
  { value: 'rice', label: 'Rice (basmati)', unit: 'kg', rate: 180, tax: 'None' as RowTax, packs: [{ unit: 'sack', size: 25 }] }
]

// Units an item sells in: its base unit, then any packs. A pack's rate is the base rate times its size.
export function productUnits(item?: string) {
  const product = invoiceProducts.find(p => p.value === item)
  if (!product) return []
  return [
    { value: product.unit, label: product.unit, rate: product.rate },
    ...(product.packs ?? []).map(pack => ({ value: pack.unit, label: pack.unit, description: `${pack.size} ${product.unit}`, rate: product.rate * pack.size }))
  ]
}

export interface InvoiceRow {
  key: number
  item?: string
  description?: string
  quantity?: number
  unit?: string
  rate?: number
  discount?: number
  tax: RowTax
}

// Line amount is quantity x rate less the line discount (%), before tax.
export function lineAmount(row: InvoiceRow) {
  const gross = (row.quantity ?? 0) * (row.rate ?? 0)
  return gross - gross * Math.min(row.discount ?? 0, 100) / 100
}

// The invoice discount is spread across lines in proportion to their amount,
// then VAT is added on top for lines that carry it.
export function calculateInvoice(rows: InvoiceRow[], discountType: DiscountType, discountValue = 0) {
  const subtotal = rows.reduce((sum, r) => sum + (r.quantity ?? 0) * (r.rate ?? 0), 0)
  const net = rows.reduce((sum, r) => sum + lineAmount(r), 0)
  const invoiceDiscount = discountType === 'Percent'
    ? net * Math.min(discountValue, 100) / 100
    : Math.min(discountValue, net)
  const ratio = net ? invoiceDiscount / net : 0

  let taxable = 0
  let nonTaxable = 0
  let vat = 0
  for (const row of rows) {
    const amount = lineAmount(row) * (1 - ratio)
    if (row.tax === 'None') {
      nonTaxable += amount
    } else {
      taxable += amount
      vat += amount * VAT_RATE
    }
  }

  return {
    subtotal,
    discount: subtotal - net + invoiceDiscount,
    taxable,
    nonTaxable,
    vat,
    total: taxable + nonTaxable + vat
  }
}

// Stored invoices. Party name and address are copied in when the invoice is saved,
// so an issued invoice keeps showing what was billed even if the party changes later.
export const invoiceStatuses = ['Draft', 'Issued', 'Void'] as const
export type InvoiceStatus = typeof invoiceStatuses[number]

export const receiptMethods = ['Cash', 'Bank transfer'] as const
export type ReceiptMethod = typeof receiptMethods[number]

export interface InvoicePayment {
  date: string
  amount: number
  method: ReceiptMethod
}

export interface Invoice {
  id: string
  status: InvoiceStatus
  partyName: string
  address?: string
  date: string
  paymentMethod: typeof invoicePaymentMethods[number]
  discountType: DiscountType
  discountValue?: number
  rows: InvoiceRow[]
  remarks?: string
  payments: InvoicePayment[]
  voidReason?: string
}

// What the side panel and lists show: Draft and Void as-is, issued invoices by how much is paid.
export type InvoicePaymentState = 'Draft' | 'Void' | 'Unpaid' | 'Partially paid' | 'Paid'

export const invoiceStateColors: Record<InvoicePaymentState, BadgeProps['color']> = {
  'Draft': 'neutral',
  'Void': 'neutral',
  'Unpaid': 'warning',
  'Partially paid': 'info',
  'Paid': 'success'
}

export function invoiceAmounts(invoice: Invoice) {
  const totals = calculateInvoice(invoice.rows, invoice.discountType, invoice.discountValue)
  const paid = invoice.payments.reduce((sum, p) => sum + p.amount, 0)
  const due = Math.max(0, Math.round((totals.total - paid) * 100) / 100)
  let state: InvoicePaymentState = 'Unpaid'
  if (invoice.status !== 'Issued') state = invoice.status
  else if (due === 0) state = 'Paid'
  else if (paid > 0) state = 'Partially paid'
  return { ...totals, paid, due, state }
}

const DAY = 24 * 60 * 60 * 1000

function daysAgo(days: number) {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - days * DAY).toISOString().slice(0, 10)
}

function seedRow(key: number, item: string, quantity: number, discount?: number, description?: string): InvoiceRow {
  const product = invoiceProducts.find(p => p.value === item)!
  return { key, item, description, quantity, unit: product.unit, rate: product.rate, discount, tax: product.tax }
}

// Older invoices, so the list has enough to page through. Most are paid in full on the
// day after issue. A few stay unpaid, partly paid or void, so every sub-list has some.
const OLDER_COUNT = 21
const olderItems = ['monitor', 'keyboard', 'support', 'rice', 'cable', 'laptop']

function olderInvoice(i: number): Invoice {
  const party = invoiceParties[i % invoiceParties.length]!
  const date = daysAgo(24 + (OLDER_COUNT - 1 - i) * 4)
  const rows = [seedRow(1, olderItems[i % olderItems.length]!, 2 + i % 4)]
  if (i % 3 === 0) rows.push(seedRow(2, 'support', 1 + i % 3))
  const invoice: Invoice = {
    id: `INV-${String(i + 1).padStart(4, '0')}`,
    status: i === 9 ? 'Void' : 'Issued',
    partyName: party.label,
    address: party.address,
    date,
    paymentMethod: 'Pay later',
    discountType: 'Percent',
    rows,
    payments: [],
    voidReason: i === 9 ? 'Duplicate of an earlier invoice.' : undefined
  }
  const total = Math.round(calculateInvoice(rows, 'Percent').total * 100) / 100
  const paidOn = new Date(Date.parse(date) + DAY).toISOString().slice(0, 10)
  if (i === 16) invoice.payments.push({ date: paidOn, amount: Math.round(total / 2), method: 'Bank transfer' })
  else if (i !== 9 && i !== 14 && i !== 18) invoice.payments.push({ date: paidOn, amount: total, method: i % 2 ? 'Cash' : 'Bank transfer' })
  return invoice
}

// Dates are relative to today, like the orders seed.
function createSeed(): Invoice[] {
  const n = (k: number) => `INV-${String(OLDER_COUNT + k).padStart(4, '0')}`
  return [
    {
      id: n(4),
      status: 'Issued',
      partyName: 'Himalayan Traders Pvt. Ltd.',
      address: 'New Road, Kathmandu',
      date: daysAgo(2),
      paymentMethod: 'Pay later',
      discountType: 'Percent',
      discountValue: 5,
      rows: [
        seedRow(1, 'laptop', 2, undefined, 'Core i5, 16 GB RAM'),
        seedRow(2, 'monitor', 2),
        seedRow(3, 'cable', 30),
        seedRow(4, 'support', 3, 10, 'On-site setup')
      ],
      remarks: 'Payment due within 30 days.',
      payments: []
    },
    {
      id: n(3),
      status: 'Issued',
      partyName: 'Everest Supplies',
      address: 'Lakeside, Pokhara',
      date: daysAgo(9),
      paymentMethod: 'Pay later',
      discountType: 'Amount',
      rows: [seedRow(1, 'monitor', 4), seedRow(2, 'keyboard', 4)],
      payments: [{ date: daysAgo(4), amount: 50000, method: 'Bank transfer' }]
    },
    {
      id: n(2),
      status: 'Issued',
      partyName: 'Kathmandu Cafe',
      address: 'Thamel, Kathmandu',
      date: daysAgo(15),
      paymentMethod: 'Cash',
      discountType: 'Percent',
      rows: [seedRow(1, 'rice', 50), seedRow(2, 'keyboard', 1)],
      payments: [{ date: daysAgo(15), amount: 12616, method: 'Cash' }]
    },
    {
      id: n(1),
      status: 'Void',
      partyName: 'Annapurna Mart',
      address: 'Bhairahawa, Rupandehi',
      date: daysAgo(21),
      paymentMethod: 'Pay later',
      discountType: 'Percent',
      rows: [seedRow(1, 'laptop', 1)],
      payments: [],
      voidReason: 'Issued to the wrong party.'
    },
    ...Array.from({ length: OLDER_COUNT }, (_, i) => olderInvoice(OLDER_COUNT - 1 - i))
  ]
}

export function useExampleInvoices() {
  const invoices = useState<Invoice[]>('example-invoices', createSeed)

  function nextId() {
    const max = Math.max(0, ...invoices.value.map(i => Number(i.id.slice(4))))
    return `INV-${String(max + 1).padStart(4, '0')}`
  }

  function create(input: Omit<Invoice, 'id' | 'payments'>) {
    const invoice: Invoice = { ...input, id: nextId(), payments: [] }
    invoices.value.unshift(invoice)
    return invoice
  }

  return { invoices, create }
}
