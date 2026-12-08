import { refDebounced } from '@vueuse/core'

// Count for a text field with a length limit, following GOV.UK's tested character count:
// nothing until 75% of the limit, then what is left, then how many too many. Typing is never blocked.
export function useCharacterCount(text: () => string | undefined, limit: number) {
  const message = computed(() => {
    const length = text()?.length ?? 0
    if (length < limit * 0.75) return undefined
    const left = limit - length
    return left >= 0
      ? `${pluralize(left, 'character', 'characters')} remaining`
      : `${pluralize(-left, 'character', 'characters')} too many`
  })
  // For a polite live region: read out once typing pauses, not on every keystroke.
  const announcement = refDebounced(message, 1000)
  return { message, announcement }
}
