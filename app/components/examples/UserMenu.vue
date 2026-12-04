<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

// Signed-in user at the bottom of the sidebar: account email, appearance, and sign out.
defineProps<{ collapsed?: boolean }>()

const colorMode = useColorMode()

const user = { name: 'Sita Sharma', email: 'sita@acme.com.np' }

const appearance = [
  { value: 'system', label: 'System', icon: 'i-lucide-monitor' },
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' }
]

const items = computed<DropdownMenuItem[][]>(() => [[
  { type: 'label', label: user.email }
], [{
  label: 'Appearance',
  icon: 'i-lucide-sun-moon',
  children: appearance.map(mode => ({
    label: mode.label,
    icon: mode.icon,
    type: 'checkbox' as const,
    checked: colorMode.preference === mode.value,
    onSelect(event: Event) {
      // Keep the menu open so the change can be seen and undone.
      event.preventDefault()
      colorMode.preference = mode.value
    }
  }))
}], [
  // There is no sign-in page yet, so signing out returns to the examples.
  { label: 'Sign out', icon: 'i-lucide-log-out', to: '/examples' }
]])
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: 'center', collisionPadding: 12 }"
    :ui="{ content: collapsed ? 'w-48' : 'w-(--reka-dropdown-menu-trigger-width)' }"
  >
    <UButton
      :avatar="{ alt: user.name }"
      :label="collapsed ? undefined : user.name"
      :aria-label="collapsed ? `Account: ${user.name}` : undefined"
      :trailing-icon="collapsed ? undefined : 'i-lucide-chevrons-up-down'"
      color="neutral"
      variant="ghost"
      block
      :square="collapsed"
      class="data-[state=open]:bg-elevated"
      :ui="{ trailingIcon: 'text-dimmed' }"
    />
  </UDropdownMenu>
</template>
