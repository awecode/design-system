<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

// Only Orders is built. The rest show what a full app sidebar looks like.
const items: NavigationMenuItem[][] = [[
  { label: 'Home', icon: 'i-lucide-house', disabled: true },
  { label: 'Orders', icon: 'i-lucide-shopping-cart', to: '/examples/orders' },
  { label: 'Customers', icon: 'i-lucide-users', disabled: true },
  { label: 'Products', icon: 'i-lucide-package', disabled: true }
], [
  { label: 'Settings', icon: 'i-lucide-settings', disabled: true }
]]
</script>

<template>
  <UDashboardGroup>
    <UDashboardSidebar
      collapsible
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
        <UNavigationMenu
          :collapsed="collapsed"
          :items="items[0]"
          orientation="vertical"
        />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="items[1]"
          orientation="vertical"
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <div
          class="flex w-full gap-2"
          :class="collapsed ? 'flex-col items-center' : 'items-center'"
        >
          <UButton
            to="/examples"
            icon="i-lucide-arrow-left"
            :label="collapsed ? undefined : 'Back to examples'"
            :aria-label="collapsed ? 'Back to examples' : undefined"
            color="neutral"
            variant="ghost"
            class="flex-1"
          />
          <UColorModeButton />
        </div>
      </template>
    </UDashboardSidebar>

    <slot />
  </UDashboardGroup>
</template>
