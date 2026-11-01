import type { BadgeProps } from '@nuxt/ui'

// Mock data store for the Orders examples. Shared across example pages so
// creating, editing, and deleting an order is reflected everywhere.

export const orderStatuses = ['Pending', 'Paid', 'Shipped', 'Cancelled'] as const
export type OrderStatus = typeof orderStatuses[number]

// Status badge icon and color (see Status Indicators).
export const orderStatusMeta: Record<OrderStatus, { icon: string, color: BadgeProps['color'] }> = {
  Pending: { icon: 'i-lucide-circle-dashed', color: 'warning' },
  Paid: { icon: 'i-lucide-circle-dot', color: 'success' },
  Shipped: { icon: 'i-lucide-circle-check', color: 'info' },
  Cancelled: { icon: 'i-lucide-circle-x', color: 'neutral' }
}

export const paymentMethods = [
  { value: 'card', label: 'Card' },
  { value: 'bank', label: 'Bank transfer' },
  { value: 'cash', label: 'Cash on delivery' }
] as const
export type PaymentMethod = typeof paymentMethods[number]['value']

export interface Order {
  id: string
  customer: string
  email: string
  date: string
  status: OrderStatus
  total: number
  paymentMethod: PaymentMethod
  notes?: string
}

const customers = [
  ['Olivia Martin', 'olivia.martin@example.com'],
  ['Jackson Lee', 'jackson.lee@example.com'],
  ['Isabella Nguyen', 'isabella.nguyen@example.com'],
  ['William Kim', 'will.kim@example.com'],
  ['Sofia Davis', 'sofia.davis@example.com'],
  ['Liam Johnson', 'liam.johnson@example.com'],
  ['Emma Brown', 'emma.brown@example.com'],
  ['Noah Wilson', 'noah.wilson.purchasing@northwind-trading-company.example.com']
] as const

const seedStatuses: OrderStatus[] = ['Paid', 'Pending', 'Shipped', 'Paid', 'Cancelled', 'Shipped']
const seedMethods: PaymentMethod[] = ['card', 'card', 'bank', 'cash']

const DAY = 24 * 60 * 60 * 1000

// Dates are relative to today so the date range presets always match some orders.
function createSeed(): Order[] {
  const now = new Date()
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return Array.from({ length: 24 }, (_, i) => {
    const [customer, email] = customers[i % customers.length]!
    return {
      id: `ORD-${1048 - i}`,
      customer,
      email,
      date: new Date(today - (i * 2 + 1) * DAY).toISOString().slice(0, 10),
      status: seedStatuses[i % seedStatuses.length]!,
      total: Math.round(((i * 37) % 23 * 41.75 + 18.5) * 100) / 100,
      paymentMethod: seedMethods[i % seedMethods.length]!
    }
  })
}

export function useExampleOrders() {
  const orders = useState<Order[]>('example-orders', createSeed)

  function nextId() {
    const max = Math.max(1000, ...orders.value.map(o => Number(o.id.slice(4))))
    return `ORD-${max + 1}`
  }

  // Creates the order when it has no id, otherwise updates it. Returns the saved order.
  function save(input: Omit<Order, 'id' | 'date'> & { id?: string }) {
    const existing = input.id ? orders.value.find(o => o.id === input.id) : undefined
    if (existing) {
      Object.assign(existing, input)
      return existing
    }
    const order: Order = { ...input, id: nextId(), date: new Date().toISOString().slice(0, 10) }
    orders.value.unshift(order)
    return order
  }

  // Returns a function that puts the order back where it was, for Undo.
  function remove(id: string) {
    const index = orders.value.findIndex(o => o.id === id)
    if (index === -1) return () => {}
    const [removed] = orders.value.splice(index, 1)
    return () => {
      if (removed) orders.value.splice(index, 0, removed)
    }
  }

  return { orders, save, remove }
}
