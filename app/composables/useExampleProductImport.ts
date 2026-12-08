// Fields, sample file, column matching, and validation for the product Import wizard example.

export type ProductField = 'name' | 'sku' | 'unit' | 'rate' | 'vat'

export const productFields: { key: ProductField, label: string, required: boolean, help: string, aliases: string[] }[] = [
  { key: 'name', label: 'Name', required: true, help: 'Product name, up to 100 characters.', aliases: ['name', 'product', 'product name', 'item', 'item name', 'title'] },
  { key: 'sku', label: 'SKU', required: false, help: 'Your product code. Must be unique.', aliases: ['sku', 'code', 'product code', 'item code'] },
  { key: 'unit', label: 'Unit', required: true, help: 'For example pcs, kg, m, or hr.', aliases: ['unit', 'uom', 'unit of measure', 'units'] },
  { key: 'rate', label: 'Rate', required: true, help: 'Selling price in the business currency, before VAT.', aliases: ['rate', 'price', 'unit price', 'selling price', 'sales price'] },
  { key: 'vat', label: 'VAT', required: false, help: 'Yes or No. Yes when left out.', aliases: ['vat', 'tax', 'taxable', 'vat applicable'] }
]

// SKUs already in the catalog, so the sample file can show a duplicate.
export const existingSkus = ['LAP-14', 'MON-24', 'KEY-WL']

export const MAX_ROWS = 1000

// The demo never reads the chosen file: every upload loads this sample instead.
// Headers and values differ from ours on purpose, to show column matching and errors.
// The file's prices are in the business currency, so there is one sample file per currency.
const sampleProducts: [name: string, sku: string, unit: string, usd: string, npr: string, vat: string, supplier: string][] = [
  ['Laptop 15"', 'LAP-15', 'pcs', '1,150', '92,000', 'Yes', 'Himalayan Traders'],
  ['USB-C charger', 'CHG-65', 'pcs', '21', '2800', 'Yes', 'Everest Supplies'],
  ['Wireless mouse', 'MOU-WL', 'pcs', '11', '1450', 'yes', 'Everest Supplies'],
  ['Monitor 24"', 'MON-24', 'pcs', '170', '22500', 'Yes', 'Himalayan Traders'],
  ['', 'CAB-HDMI', 'pcs', '4.90', '650', 'Yes', 'Everest Supplies'],
  ['Network cable (Cat 6)', 'CAB-C6', 'm', '0.40', '55', 'Yes', 'Lumbini Hardware'],
  ['Basmati rice', 'RICE-BAS', 'kg', '1.35', '180', 'No', 'Annapurna Mart'],
  ['Lentils (masoor)', 'DAL-MAS', 'kg', '1.25', '165', 'No', 'Annapurna Mart'],
  ['Installation', 'SRV-INS', 'hr', '12', '1500', 'Yes', ''],
  ['Printer paper A4', 'PAP-A4', 'ream', 'about 4.50', 'about 600', 'Yes', 'Lumbini Hardware'],
  ['Desk lamp', 'LMP-DSK', 'pcs', '14', '1900', 'Maybe', 'Kathmandu Cafe'],
  ['Extension board', 'EXT-4', 'pcs', '8.25', '1100', 'Yes', 'Lumbini Hardware']
]

export function sampleFile(currency: string) {
  const npr = currency === 'NPR'
  return {
    headers: ['Product Name', 'Code', 'UOM', npr ? 'Price (Rs)' : 'Price ($)', 'Taxable', 'Supplier'],
    rows: sampleProducts.map(([name, sku, unit, usd, nprPrice, vat, supplier]) => [name, sku, unit, npr ? nprPrice : usd, vat, supplier])
  }
}

export function templateRows(currency: string) {
  return [
    productFields.map(f => f.label),
    ['Wireless keyboard', 'KEY-WL', 'pcs', currency === 'NPR' ? '3200' : '24', 'Yes']
  ]
}

const normalize = (value: string) => value.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

// Match each field to the first file column whose header is one of its aliases.
export function autoMatch(headers: string[]): Record<ProductField, number | undefined> {
  const normalized = headers.map(normalize)
  const used = new Set<number>()
  const result = {} as Record<ProductField, number | undefined>
  for (const field of productFields) {
    const index = normalized.findIndex((header, i) => !used.has(i) && field.aliases.includes(header))
    result[field.key] = index === -1 ? undefined : index
    if (index !== -1) used.add(index)
  }
  return result
}

export function parseRate(value: string) {
  const cleaned = value.replace(/rs\.?|npr|,|\s/gi, '')
  return cleaned && /^\d+(\.\d+)?$/.test(cleaned) ? Number(cleaned) : undefined
}

export function parseVat(value: string) {
  const v = value.trim().toLowerCase()
  if (!v || ['yes', 'y', 'true', '1', 'vat', '13%'].includes(v)) return true
  if (['no', 'n', 'false', '0', 'none', 'exempt'].includes(v)) return false
  return undefined
}

export type ProductRow = { line: number } & Record<ProductField, string>
export type RowErrors = Partial<Record<ProductField, string>>

// Errors for every row, keyed by line. SKUs must be new and unique within the file.
export function validateRows(rows: ProductRow[]): Map<number, RowErrors> {
  const skuCounts = new Map<string, number>()
  for (const row of rows) {
    const sku = row.sku.trim().toUpperCase()
    if (sku) skuCounts.set(sku, (skuCounts.get(sku) ?? 0) + 1)
  }

  const result = new Map<number, RowErrors>()
  for (const row of rows) {
    const errors: RowErrors = {}
    const sku = row.sku.trim().toUpperCase()
    if (!row.name.trim()) errors.name = 'Enter a name'
    else if (row.name.trim().length > 100) errors.name = 'Name must be 100 characters or fewer'
    if (existingSkus.includes(sku)) errors.sku = 'Already in your products'
    else if (sku && (skuCounts.get(sku) ?? 0) > 1) errors.sku = 'Used more than once in this file'
    if (!row.unit.trim()) errors.unit = 'Enter a unit'
    if (parseRate(row.rate) === undefined) errors.rate = row.rate.trim() ? 'Enter a number, such as 1500' : 'Enter a rate'
    if (parseVat(row.vat) === undefined) errors.vat = 'Use Yes or No'
    if (Object.keys(errors).length) result.set(row.line, errors)
  }
  return result
}
