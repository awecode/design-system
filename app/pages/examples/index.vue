<script setup lang="ts">
usePageSeo({
  title: 'Examples',
  description: 'Full pages built with the design system guidelines. Open one to see the patterns working together.'
})

// Add an entry here for every new example page.
const examples = [
  {
    to: '/examples/overview',
    label: 'Dashboard overview',
    description: 'Invoice totals for a chosen period with changes, a trend chart with a table view, and lists that need attention.',
    icon: 'i-lucide-chart-area'
  },
  {
    to: '/examples/orders',
    label: 'Data table',
    description: 'Orders list with search, status filter, pagination, row actions, loading and empty states.',
    icon: 'i-lucide-table'
  },
  {
    to: '/examples/orders/ORD-1048',
    label: 'Detail page',
    description: 'Order detail with inline status changes, delete with undo, previous and next navigation, and a dated fulfillment timeline.',
    icon: 'i-lucide-file-search'
  },
  {
    to: '/examples/orders/new',
    label: 'Create / edit form',
    description: 'Order form with validation, split save button, saving state, and an unsaved-changes warning.',
    icon: 'i-lucide-square-pen'
  },
  {
    to: '/examples/invoices',
    label: 'Invoice list',
    description: 'Invoices with status tabs, search, sortable amounts, and links to each invoice and the invoice form.',
    icon: 'i-lucide-files'
  },
  {
    to: '/examples/invoices/new',
    label: 'Invoice form',
    description: 'Invoice with editable line items, VAT, invoice discount, live totals, and draft or issue actions.',
    icon: 'i-lucide-file-text'
  },
  {
    to: '/examples/invoices/INV-0025',
    label: 'Invoice',
    description: 'Read-only invoice that prints cleanly, with payments, balance due, void with a reason, and duplicate.',
    icon: 'i-lucide-receipt-text'
  },
  {
    to: '/examples/settings',
    label: 'Settings',
    description: 'Settings in tabs: forms that save together, switches that save at once, and members with roles and invitations.',
    icon: 'i-lucide-settings'
  },
  {
    to: '/examples/import',
    label: 'Import wizard',
    description: 'Product import in steps: upload a CSV, match columns, fix or skip rows with errors, and download skipped rows.',
    icon: 'i-lucide-file-up'
  },
  {
    to: '/examples/auth/sign-in',
    label: 'Sign-in pages',
    description: 'Passwordless sign-in and sign-up with an email link or code, Google, Apple, and a password with reset.',
    icon: 'i-lucide-log-in'
  },
  {
    to: '/examples/errors/404',
    label: 'Error pages',
    description: 'Full-page 404, 403, 500, offline, and maintenance states that say what happened and what to do next.',
    icon: 'i-lucide-triangle-alert'
  },
  {
    to: '/kitchen-sink',
    label: 'Kitchen sink',
    description: 'Nuxt UI components with our theme on one page: actions, forms, navigation, tables, overlays, and feedback.',
    icon: 'i-lucide-layout-grid'
  },
  {
    // The only external card: stock components, before our patterns are applied.
    to: 'https://ui.nuxt.com/docs/components',
    label: 'Nuxt UI components',
    description: 'Every stock component with props, slots, and live examples, on the Nuxt UI site.',
    icon: 'i-lucide-component',
    external: true
  }
]
</script>

<template>
  <div>
    <div class="pt-12 pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <h1 class="text-3xl font-bold">
        Examples
      </h1>
      <p class="mt-2 text-lg text-muted">
        Full pages built with the design system guidelines. Open one to see the patterns working together.
      </p>
    </div>

    <div class="px-4 sm:px-6 lg:px-8 pb-16 max-w-7xl mx-auto">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NuxtLink
          v-for="example in examples"
          :key="example.to"
          :to="example.to"
          :target="example.external ? '_blank' : undefined"
          class="group rounded-lg border border-default bg-elevated p-4 transition-all duration-200 hover:border-primary hover:bg-muted hover:shadow-md"
        >
          <div class="flex items-start justify-between mb-2">
            <UIcon
              :name="example.icon"
              class="size-5 text-muted group-hover:text-primary transition-colors"
            />
            <UIcon
              v-if="example.external"
              name="i-lucide-external-link"
              class="size-4 text-dimmed"
            />
          </div>
          <p class="text-sm font-semibold">
            {{ example.label }}<span
              v-if="example.external"
              class="sr-only"
            > (opens in a new tab)</span>
          </p>
          <p class="text-xs text-toned mt-1">
            {{ example.description }}
          </p>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
