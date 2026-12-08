<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

// Signed-in user at the bottom of the sidebar: account email, appearance, theme, shortcuts, and sign out.
defineProps<{ collapsed?: boolean }>()

const colorMode = useColorMode()
const { theme, setTheme } = useTheme()
const singleKeys = useSingleKeyShortcuts()

const user = { name: 'Sita Sharma', email: 'sita@example.com' }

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
}, {
  label: 'Theme',
  icon: 'i-lucide-palette',
  children: themes.map(option => ({
    label: option.label,
    type: 'checkbox' as const,
    checked: theme.value === option.value,
    onSelect(event: Event) {
      event.preventDefault()
      setTheme(option.value)
    }
  }))
}, {
  // Speech input users can turn off shortcuts that a dictated word would trigger (WCAG 2.1.4).
  label: 'Single-key shortcuts',
  icon: 'i-lucide-keyboard',
  type: 'checkbox' as const,
  checked: singleKeys.enabled.value,
  onSelect(event: Event) {
    event.preventDefault()
    singleKeys.enabled.value = !singleKeys.enabled.value
  }
}], [
  { label: 'Sign out', icon: 'i-lucide-log-out', to: '/examples/auth/sign-in' }
]])
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: 'center', collisionPadding: 12 }"
    :ui="{ content: collapsed ? 'w-48' : 'min-w-(--reka-dropdown-menu-trigger-width)' }"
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
