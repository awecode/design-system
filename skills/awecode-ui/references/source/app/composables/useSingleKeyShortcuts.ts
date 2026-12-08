import { useLocalStorage } from '@vueuse/core'
import type { ShortcutsConfig } from '@nuxt/ui/composables/defineShortcuts'

// Shortcuts on a single letter or symbol key (C, E, J, K, X, /, G then a key) must be possible
// to turn off (WCAG 2.1.4): people using speech input dictate words that would trigger them.
// The switch is in the user menu and is remembered in this browser. Shortcuts with ⌘ or Ctrl,
// and keys like Esc or arrows, always work.
export function useSingleKeyShortcuts() {
  // Read after mount so the server render and the first client render match.
  const enabled = useLocalStorage('single-key-shortcuts', true, { initOnMounted: true })

  // Registers shortcuts that work only while single-key shortcuts are on.
  function define(config: ShortcutsConfig) {
    defineShortcuts(computed(() => (enabled.value ? config : {})))
  }

  // The hint for a tooltip, menu item or command: hidden while single-key shortcuts are off.
  function kbds(keys: string[]) {
    return enabled.value ? keys : undefined
  }

  return { enabled, define, kbds }
}
