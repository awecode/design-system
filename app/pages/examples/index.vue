<script setup lang="ts">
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
    description: 'Order detail with inline status changes, undo, previous and next navigation, and a fulfillment timeline.',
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
    to: '/examples/invoices/INV-0004',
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
    to: '/examples/payment',
    label: 'Payment',
    description: 'Payment form with card details, validation, and billing address.',
    icon: 'i-lucide-credit-card'
  }
]

// Nuxt UI's own references, after ours. Templates are the ones closest to business apps.
const nuxtUi = [
  { to: 'https://ui.nuxt.com/docs/components', label: 'Components', description: 'Every Nuxt UI component with props, slots, and live examples.', icon: 'i-lucide-component' },
  { to: 'https://dashboard-template.nuxt.dev', label: 'Dashboard template', description: 'Multi-column admin layout with a sidebar, panels, and a command menu.', icon: 'i-lucide-layout-dashboard' },
  { to: 'https://saas-template.nuxt.dev', label: 'SaaS template', description: 'Landing, pricing, docs, and blog pages with sign-in and sign-up.', icon: 'i-lucide-rocket' },
  { to: 'https://chat-template.nuxt.dev', label: 'Chat template', description: 'AI chat with streaming replies, built on the Vercel AI SDK.', icon: 'i-lucide-message-circle' },
  { to: 'https://editor-template.nuxt.dev', label: 'Editor template', description: 'Rich text editor with Markdown, HTML, and JSON output.', icon: 'i-lucide-pen-line' },
  { to: 'https://calendar-template.nuxt.dev', label: 'Calendar template', description: 'Day, week, and month views with drag and drop.', icon: 'i-lucide-calendar' }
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
          class="group rounded-lg border border-default bg-elevated p-4 transition-all duration-200 hover:border-primary hover:bg-muted hover:shadow-md"
        >
          <UIcon
            :name="example.icon"
            class="size-5 mb-2 text-muted group-hover:text-primary transition-colors"
          />
          <p class="text-sm font-semibold">
            {{ example.label }}
          </p>
          <p class="text-xs text-toned mt-1">
            {{ example.description }}
          </p>
        </NuxtLink>
      </div>

      <h2 class="mt-12 text-xl font-bold">
        From Nuxt UI
      </h2>
      <p class="mt-1 mb-6 text-muted">
        The component docs and official templates, with live demos. They open in a new tab.
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NuxtLink
          v-for="item in nuxtUi"
          :key="item.to"
          :to="item.to"
          target="_blank"
          class="group rounded-lg border border-default bg-elevated p-4 transition-all duration-200 hover:border-primary hover:bg-muted hover:shadow-md"
        >
          <div class="flex items-start justify-between mb-2">
            <UIcon
              :name="item.icon"
              class="size-5 text-muted group-hover:text-primary transition-colors"
            />
            <UIcon
              name="i-lucide-external-link"
              class="size-4 text-dimmed"
            />
          </div>
          <p class="text-sm font-semibold">
            {{ item.label }}<span class="sr-only"> (opens in a new tab)</span>
          </p>
          <p class="text-xs text-toned mt-1">
            {{ item.description }}
          </p>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
