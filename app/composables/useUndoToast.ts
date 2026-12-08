import { h } from 'vue'
import { UKbd } from '#components'
import type { Toast } from '@nuxt/ui/composables/useToast'

// The latest Undo. Only one Undo toast shows at a time, so a new one replaces it.
let latest: { id: string | number, undo: () => void } | undefined

// A toast with Undo stays until it is dismissed or replaced, so nobody has to beat a timer
// (WCAG 2.2.1). Meta+Z runs the latest Undo from anywhere outside a text field.
export function useUndoToast() {
  const toast = useToast()

  // Meta+Z only undoes while the toast is still showing. The toast's own button skips that check,
  // because the toast starts closing on the click before the button's handler runs.
  function undo(fromToast = false) {
    const current = latest
    if (!current || (!fromToast && !toast.toasts.value.some(t => t.id === current.id && t.open))) return
    latest = undefined
    toast.remove(current.id)
    current.undo()
  }

  function add(options: Omit<Partial<Toast>, 'actions' | 'description' | 'duration'>, onUndo: () => void) {
    if (latest) toast.remove(latest.id)
    const { id } = toast.add({
      ...options,
      description: () => h('span', { class: 'inline-flex items-center gap-1' }, [
        'Press',
        h(UKbd, { value: 'meta', size: 'sm' }),
        h(UKbd, { value: 'z', size: 'sm' }),
        'to undo'
      ]),
      duration: 0,
      actions: [{ label: 'Undo', color: 'neutral', variant: 'outline', onClick: () => undo(true) }]
    })
    latest = { id, undo: onUndo }
  }

  return { add, undo }
}
