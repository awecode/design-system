import type { CommandPaletteGroup, CommandPaletteItem } from '@nuxt/ui'
import { orderStatusMeta } from '~/composables/useExampleOrders'
import { invoiceAmounts } from '~/composables/useExampleInvoices'

// Command menu groups: actions first, then navigation, then records.
// Shared by the dashboard's ⌘K menu and the 404 page's search.
export function useExampleSearch() {
  const { orders } = useExampleOrders()
  const { invoices } = useExampleInvoices()
  const singleKeys = useSingleKeyShortcuts()
  const { money } = useExampleCurrency()
  const pageCommands = usePageCommands()

  const groups = computed<CommandPaletteGroup<CommandPaletteItem>[]>(() => [...(pageCommands.value
    ? [{ id: 'page', label: pageCommands.value.label, items: pageCommands.value.items }]
    : []), {
    id: 'actions',
    label: 'Actions',
    items: [
      { label: 'Create order', icon: 'i-lucide-plus', kbds: singleKeys.kbds(['C']), to: '/examples/orders/new' },
      { label: 'Create invoice', icon: 'i-lucide-plus', to: '/examples/invoices/new' },
      { label: 'Import products', icon: 'i-lucide-file-up', to: '/examples/import' }
    ]
  }, {
    id: 'navigation',
    label: 'Go to',
    items: [
      { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', kbds: singleKeys.kbds(['G', 'D']), to: '/examples/overview' },
      { label: 'Orders', icon: 'i-lucide-shopping-cart', kbds: singleKeys.kbds(['G', 'O']), to: '/examples/orders' },
      { label: 'Invoices', icon: 'i-lucide-file-text', kbds: singleKeys.kbds(['G', 'I']), to: '/examples/invoices' },
      { label: 'Settings', icon: 'i-lucide-settings', kbds: singleKeys.kbds(['G', 'S']), to: '/examples/settings' },
      { label: 'All examples', icon: 'i-lucide-arrow-left', to: '/examples' }
    ]
  }, {
    id: 'orders',
    label: 'Orders',
    items: orders.value.map(o => ({
      label: `${o.id} ${o.customer}`,
      suffix: money(o.total),
      icon: orderStatusMeta[o.status].icon,
      to: `/examples/orders/${o.id}`
    }))
  }, {
    id: 'invoices',
    label: 'Invoices',
    items: invoices.value.map(i => ({
      label: `${i.id} ${i.partyName}`,
      suffix: money(invoiceAmounts(i).total),
      icon: 'i-lucide-file-text',
      to: `/examples/invoices/${i.id}`
    }))
  }])

  return { groups }
}
