import type { LocationQueryValue } from 'vue-router'

// Keeps a list's search, filters, sort and page in the URL, so Back and shared links bring
// them back. Read the starting values with `param`, then, once the state exists, pass `sync`
// a getter for the current values; return undefined for a default so the URL stays short.
// Changes replace the history entry, so typing a search doesn't add a Back step per letter.
export function useListQuery() {
  const route = useRoute()
  const router = useRouter()

  function param(key: string) {
    const value: LocationQueryValue | LocationQueryValue[] | undefined = route.query[key]
    return typeof value === 'string' ? value : undefined
  }

  function sync(current: () => Record<string, string | undefined>) {
    watch(current, values => router.replace({ query: { ...route.query, ...values } }))
  }

  return { param, sync }
}
