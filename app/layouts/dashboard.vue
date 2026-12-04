<script setup lang="ts">
import type { CommandPaletteGroup, CommandPaletteItem, NavigationMenuItem } from '@nuxt/ui'
import { orderStatusMeta } from '~/composables/useExampleOrders'
import { invoiceAmounts } from '~/composables/useExampleInvoices'

// Only Dashboard, Orders, Invoices, Settings, the Import wizard and Sign-in are built. The rest show what a full app sidebar looks like.
// Main menu: the app's pages, then other examples. Groups get a separator.
const mainItems: NavigationMenuItem[][] = [[
  { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', to: '/examples/overview', tooltip: { text: 'Dashboard', kbds: ['G', 'D'] } },
  { label: 'Orders', icon: 'i-lucide-shopping-cart', to: '/examples/orders', tooltip: { text: 'Orders', kbds: ['G', 'O'] } },
  { label: 'Invoices', icon: 'i-lucide-file-text', to: '/examples/invoices', tooltip: { text: 'Invoices', kbds: ['G', 'I'] } },
  { label: 'Customers', icon: 'i-lucide-users', disabled: true },
  { label: 'Products', icon: 'i-lucide-package', disabled: true }
], [
  // Pages outside the store's own menu, then a link out of the example app. Unbuilt ones are disabled.
  { label: 'Other examples', type: 'label' },
  { label: 'Import wizard', icon: 'i-lucide-file-up', to: '/examples/import' },
  { label: 'Sign-in', icon: 'i-lucide-log-in', to: '/examples/auth/sign-in' },
  { label: 'Error pages', icon: 'i-lucide-triangle-alert', disabled: true },
  { label: 'All examples', icon: 'i-lucide-arrow-left', to: '/examples' }
]]

const settingsItems: NavigationMenuItem[] = [
  { label: 'Settings', icon: 'i-lucide-settings', to: '/examples/settings', tooltip: { text: 'Settings', kbds: ['G', 'S'] } }
]

// Command menu (⌘K): actions first, then navigation, then records.
const { orders } = useExampleOrders()
const { invoices } = useExampleInvoices()
const searchGroups = computed<CommandPaletteGroup<CommandPaletteItem>[]>(() => [{
  id: 'actions',
  label: 'Actions',
  items: [
    { label: 'Create order', icon: 'i-lucide-plus', kbds: ['C'], to: '/examples/orders/new' },
    { label: 'Create invoice', icon: 'i-lucide-plus', to: '/examples/invoices/new' },
    { label: 'Import products', icon: 'i-lucide-file-up', to: '/examples/import' }
  ]
}, {
  id: 'navigation',
  label: 'Go to',
  items: [
    { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', kbds: ['G', 'D'], to: '/examples/overview' },
    { label: 'Orders', icon: 'i-lucide-shopping-cart', kbds: ['G', 'O'], to: '/examples/orders' },
    { label: 'Invoices', icon: 'i-lucide-file-text', kbds: ['G', 'I'], to: '/examples/invoices' },
    { label: 'Settings', icon: 'i-lucide-settings', kbds: ['G', 'S'], to: '/examples/settings' },
    { label: 'Back to examples', icon: 'i-lucide-arrow-left', to: '/examples' }
  ]
}, {
  id: 'orders',
  label: 'Orders',
  items: orders.value.map(o => ({
    label: `${o.id} ${o.customer}`,
    suffix: formatCurrency(o.total),
    icon: orderStatusMeta[o.status].icon,
    to: `/examples/orders/${o.id}`
  }))
}, {
  id: 'invoices',
  label: 'Invoices',
  items: invoices.value.map(i => ({
    label: `${i.id} ${i.partyName}`,
    suffix: formatCurrency(invoiceAmounts(i).total, 'NPR'),
    icon: 'i-lucide-file-text',
    to: `/examples/invoices/${i.id}`
  }))
}])

defineShortcuts({
  'g-d': () => navigateTo('/examples/overview'),
  'g-o': () => navigateTo('/examples/orders'),
  'g-i': () => navigateTo('/examples/invoices'),
  'g-s': () => navigateTo('/examples/settings')
})
</script>

<template>
  <UDashboardGroup>
    <UDashboardSidebar
      collapsible
      role="navigation"
      aria-label="Sidebar"
      resizable
    >
      <template #header="{ collapsed }">
        <div class="flex items-center gap-2 px-2">
          <UIcon
            name="i-lucide-store"
            class="size-5 text-primary shrink-0"
          />
          <span
            v-if="!collapsed"
            class="font-semibold truncate"
          >Acme Store</span>
        </div>
      </template>

      <template #default="{ collapsed }">
        <UDashboardSearchButton :collapsed="collapsed" />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="mainItems"
          orientation="vertical"
          aria-label="Main"
        />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="settingsItems"
          orientation="vertical"
          aria-label="Settings"
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <ExamplesUserMenu :collapsed="collapsed" />
      </template>
    </UDashboardSidebar>

    <slot />

    <UDashboardSearch
      :groups="searchGroups"
      title="Command menu"
      description="Search pages and run actions."
      placeholder="Type a command or search..."
    />
  </UDashboardGroup>
</template>
