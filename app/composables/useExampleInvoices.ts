// Mock data and calculations for the Invoice example. Field set follows the
// sales invoice in Awecount (core fields only).

export const VAT_RATE = 0.13

export const paymentModes = ['Credit', 'Cash', 'Bank deposit'] as const
export const taxTypes = ['Tax exclusive', 'Tax inclusive', 'No tax'] as const
export const discountTypes = ['Percent', 'Amount'] as const
export const rowTaxes = [
  { value: 'VAT', label: 'VAT 13%' },
  { value: 'None', label: 'No VAT' }
] as const

export type TaxType = typeof taxTypes[number]
export type DiscountType = typeof discountTypes[number]
export type RowTax = typeof rowTaxes[number]['value']

export const invoiceCustomers = [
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
  { value: 'cable', label: 'Network cable', unit: 'm', rate: 45, tax: 'VAT' as RowTax },
  { value: 'support', label: 'Installation and support', unit: 'hr', rate: 1500, tax: 'VAT' as RowTax },
  { value: 'rice', label: 'Rice (basmati)', unit: 'kg', rate: 180, tax: 'None' as RowTax }
]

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
// then VAT is added (tax exclusive) or extracted from the price (tax inclusive).
export function calculateInvoice(rows: InvoiceRow[], taxType: TaxType, discountType: DiscountType, discountValue = 0) {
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
    if (taxType === 'No tax' || row.tax === 'None') {
      nonTaxable += amount
    } else if (taxType === 'Tax inclusive') {
      const base = amount / (1 + VAT_RATE)
      taxable += base
      vat += amount - base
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
