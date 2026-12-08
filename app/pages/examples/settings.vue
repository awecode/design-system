<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

definePageMeta({ layout: 'dashboard' })

// Each section is its own route, so it can be linked to and the back button works.
const sections: NavigationMenuItem[] = [
  { label: 'General', icon: 'i-lucide-building-2', to: '/examples/settings', exact: true },
  { label: 'Members', icon: 'i-lucide-users', to: '/examples/settings/members' },
  { label: 'Invoicing', icon: 'i-lucide-file-text', to: '/examples/settings/invoicing' },
  { label: 'Notifications', icon: 'i-lucide-bell', to: '/examples/settings/notifications' }
]

// Small screens: the four links don't fit, and a row that scrolls hides the last one,
// so the sections collapse into a select, like the sub-lists on the orders page.
const route = useRoute()
const sectionItems = sections.map(s => ({ label: s.label!, icon: s.icon, value: String(s.to) }))
const currentSection = computed({
  get: () => [...sectionItems].reverse().find(s => route.path.startsWith(s.value))?.value,
  set: value => value && navigateTo(value)
})
</script>

<template>
  <UDashboardPanel
    id="settings"
    role="main"
  >
    <template #header>
      <UDashboardNavbar title="Settings">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <UNavigationMenu
          :items="sections"
          highlight
          aria-label="Settings sections"
          :ui="{ item: 'shrink-0' }"
          class="-mx-1 flex-1 hidden sm:flex"
        />
        <USelect
          v-model="currentSection"
          :items="sectionItems"
          :icon="sectionItems.find(s => s.value === currentSection)?.icon"
          variant="ghost"
          aria-label="Settings section"
          class="sm:hidden"
        />
      </UDashboardToolbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-4 sm:gap-6 w-full lg:max-w-2xl mx-auto">
        <NuxtPage />
      </div>
    </template>
  </UDashboardPanel>
</template>
