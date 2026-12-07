import type { FormErrorEvent } from '@nuxt/ui'

// After a failed submit, move focus to the first field with an error, in page order,
// so keyboard and screen reader users land on what needs fixing. Use as UForm's @error.
export async function focusFirstError(event: FormErrorEvent) {
  // UForm disables its fields while submitting and enables them only after @error returns,
  // so wait for the next task, when they are enabled again.
  await new Promise(resolve => setTimeout(resolve))
  const fields = event.errors
    .map(error => error.id && document.getElementById(error.id))
    .filter((field): field is HTMLElement => !!field)
  fields.sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
  fields[0]?.focus()
}
