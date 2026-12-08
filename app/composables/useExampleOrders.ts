import type { BadgeProps } from '@nuxt/ui'

// Mock data store for the Orders examples. Shared across example pages so
// creating, editing, and deleting an order is reflected everywhere.

// Order status tracks fulfillment; payment status is tracked separately below.
export const orderStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Canceled'] as const
export type OrderStatus = typeof orderStatuses[number]

// Status badge icon and color (see Status Indicators).
export const orderStatusMeta: Record<OrderStatus, { icon: string, color: BadgeProps['color'] }> = {
  Pending: { icon: 'i-lucide-circle-dashed', color: 'neutral' },
  Processing: { icon: 'i-lucide-circle-dot', color: 'warning' },
  Shipped: { icon: 'i-lucide-circle-arrow-right', color: 'info' },
  Delivered: { icon: 'i-lucide-circle-check', color: 'success' },
  Canceled: { icon: 'i-lucide-circle-x', color: 'neutral' }
}

export const paymentStatuses = ['Unpaid', 'Paid', 'Refunded'] as const
export type PaymentStatus = typeof paymentStatuses[number]

export const paymentStatusColors: Record<PaymentStatus, BadgeProps['color']> = {
  Unpaid: 'warning',
  Paid: 'success',
  Refunded: 'neutral'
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
  paymentStatus: PaymentStatus
  total: number
  paymentMethod: PaymentMethod
  notes?: string
  // The day the order reached each status after Pending, for the timeline on the order page.
  statusDates?: Partial<Record<OrderStatus, string>>
}

const todayIso = () => new Date().toISOString().slice(0, 10)

// Changes the status and records today as the day it was reached. Returns a function that
// puts both back, for Undo.
export function setOrderStatus(order: Order, status: OrderStatus) {
  const before = { status: order.status, statusDates: order.statusDates }
  order.status = status
  order.statusDates = { ...order.statusDates, [status]: todayIso() }
  return () => Object.assign(order, before)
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

const seedStatuses: OrderStatus[] = ['Delivered', 'Pending', 'Shipped', 'Processing', 'Canceled', 'Delivered']

// Cash is collected on delivery; canceled orders paid upfront are refunded.
function seedPayment(status: OrderStatus, method: PaymentMethod): PaymentStatus {
  if (status === 'Canceled') return method === 'cash' ? 'Unpaid' : 'Refunded'
  if (method === 'cash' && status !== 'Delivered') return 'Unpaid'
  return 'Paid'
}
const seedMethods: PaymentMethod[] = ['card', 'card', 'bank', 'cash']

const DAY = 24 * 60 * 60 * 1000

// Seed step dates: processed a day after the order, shipped after two, delivered after four,
// and never later than today. A canceled order was canceled the next day.
const stepOffsets: Partial<Record<OrderStatus, number>> = { Processing: 1, Shipped: 2, Delivered: 4, Canceled: 1 }
function seedStatusDates(placed: number, status: OrderStatus, today: number) {
  const reached: OrderStatus[] = status === 'Canceled' ? ['Canceled'] : ['Processing', 'Shipped', 'Delivered'].slice(0, ['Pending', 'Processing', 'Shipped', 'Delivered'].indexOf(status)) as OrderStatus[]
  return Object.fromEntries(reached.map(s => [s, new Date(Math.min(placed + stepOffsets[s]! * DAY, today)).toISOString().slice(0, 10)]))
}

// Dates are relative to today so the date range presets always match some orders.
function createSeed(): Order[] {
  const now = new Date()
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return Array.from({ length: 24 }, (_, i) => {
    const [customer, email] = customers[i % customers.length]!
    const status = seedStatuses[i % seedStatuses.length]!
    const paymentMethod = seedMethods[i % seedMethods.length]!
    return {
      id: `ORD-${1048 - i}`,
      customer,
      email,
      date: new Date(today - (i * 2 + 1) * DAY).toISOString().slice(0, 10),
      status,
      statusDates: seedStatusDates(today - (i * 2 + 1) * DAY, status, today),
      paymentStatus: seedPayment(status, paymentMethod),
      total: Math.round(((i * 37) % 23 * 41.75 + 18.5) * 100) / 100,
      paymentMethod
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
      const { status, ...rest } = input
      Object.assign(existing, rest)
      if (status !== existing.status) setOrderStatus(existing, status)
      return existing
    }
    const order: Order = { ...input, id: nextId(), date: todayIso(), statusDates: input.status === 'Pending' ? {} : { [input.status]: todayIso() } }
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

// The orders list as last shown: its URL and its filtered rows in order. The order page uses
// it so previous and next walk that list, and the breadcrumb returns to it with its filters.
export function useOrderListContext() {
  return useState<{ path: string, ids: string[] }>('order-list-context', () => ({ path: '/examples/orders', ids: [] }))
}
