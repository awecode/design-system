import type { TableColumn } from '@nuxt/ui'
import { UButton } from '#components'

// Sortable column headers: a button with an arrow for the sort direction. Screen readers
// can't see the arrow, and the table header cell can't take aria-sort, so the button's
// label says the direction ("Total, sorted descending").
export function useSortableHeader() {
  return function sortableHeader<T>(label: string, align: 'left' | 'right' = 'left'): TableColumn<T>['header'] {
    return ({ column }) => {
      const sorted = column.getIsSorted()
      return h(UButton, {
        label,
        'color': 'neutral',
        'variant': 'ghost',
        'trailingIcon': sorted === 'asc' ? 'i-lucide-arrow-up' : sorted === 'desc' ? 'i-lucide-arrow-down' : 'i-lucide-arrow-up-down',
        'class': align === 'right' ? '-me-2.5' : '-ms-2.5',
        'aria-label': sorted ? `${label}, sorted ${sorted === 'asc' ? 'ascending' : 'descending'}` : `Sort by ${label.toLowerCase()}`,
        'onClick': () => column.toggleSorting(sorted === 'asc')
      })
    }
  }
}
