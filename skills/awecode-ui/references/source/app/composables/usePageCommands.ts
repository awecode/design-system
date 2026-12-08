import type { CommandPaletteItem } from '@nuxt/ui'

// Actions for the page on screen, shown first in the ⌘K command menu. Every single-key
// shortcut on a page gets a command here, so ⌘K still reaches it when single-key shortcuts
// are off. Client-only: pages register on mount and remove their commands on unmount.
const current = shallowRef<{ owner: symbol, label: string, items: CommandPaletteItem[] }>()

export function definePageCommands(label: MaybeRefOrGetter<string>, items: MaybeRefOrGetter<CommandPaletteItem[]>) {
  const owner = Symbol('page commands')
  let stop: (() => void) | undefined

  onMounted(() => {
    stop = watchEffect(() => {
      current.value = { owner, label: toValue(label), items: toValue(items) }
    })
  })

  // The next page may mount before this one unmounts, so only clear our own commands.
  onBeforeUnmount(() => {
    stop?.()
    if (current.value?.owner === owner) current.value = undefined
  })
}

export function usePageCommands() {
  return computed(() => current.value)
}
