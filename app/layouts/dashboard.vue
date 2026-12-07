<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const singleKeys = useSingleKeyShortcuts()

// Only Dashboard, Orders, Invoices, Settings, the Import wizard, Sign-in and Error pages are built. The rest show what a full app sidebar looks like.
// Main menu: the app's pages, then other examples. Groups get a separator.
const mainItems = computed<NavigationMenuItem[][]>(() => [[
  { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', to: '/examples/overview', tooltip: { text: 'Dashboard', kbds: singleKeys.kbds(['G', 'D']) } },
  { label: 'Orders', icon: 'i-lucide-shopping-cart', to: '/examples/orders', tooltip: { text: 'Orders', kbds: singleKeys.kbds(['G', 'O']) } },
  { label: 'Invoices', icon: 'i-lucide-file-text', to: '/examples/invoices', tooltip: { text: 'Invoices', kbds: singleKeys.kbds(['G', 'I']) } },
  { label: 'Customers', icon: 'i-lucide-users', disabled: true },
  { label: 'Products', icon: 'i-lucide-package', disabled: true }
], [
  // Pages outside the store's own menu, then a link out of the example app.
  { label: 'Other examples', type: 'label' },
  { label: 'Import wizard', icon: 'i-lucide-file-up', to: '/examples/import' },
  { label: 'Sign-in', icon: 'i-lucide-log-in', to: '/examples/auth/sign-in' },
  { label: 'Error pages', icon: 'i-lucide-triangle-alert', to: '/examples/errors/404' },
  { label: 'All examples', icon: 'i-lucide-arrow-left', to: '/examples' }
]])

const settingsItems = computed<NavigationMenuItem[]>(() => [
  { label: 'Settings', icon: 'i-lucide-settings', to: '/examples/settings', tooltip: { text: 'Settings', kbds: singleKeys.kbds(['G', 'S']) } }
])

// Command menu (⌘K).
const { groups: searchGroups } = useExampleSearch()

// Skip link: move focus past the sidebar to the page panel (its id differs per page).
function skipToContent() {
  const main = document.querySelector<HTMLElement>('[role="main"]')
  if (!main) return
  main.tabIndex = -1
  main.focus()
}

singleKeys.define({
  'g-d': () => navigateTo('/examples/overview'),
  'g-o': () => navigateTo('/examples/orders'),
  'g-i': () => navigateTo('/examples/invoices'),
  'g-s': () => navigateTo('/examples/settings')
})
</script>

<template>
  <UDashboardGroup>
    <!-- The first Tab stop on every page; hidden until it has focus. -->
    <UButton
      label="Skip to content"
      color="neutral"
      variant="outline"
      class="fixed top-3 left-3 z-50 -translate-y-16 focus:translate-y-0"
      @click="skipToContent"
    />
    <!-- Drag-to-resize is fine for WCAG 2.5.7 (dragging movements): the collapse button
         in each page's top bar changes the sidebar without dragging. -->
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
