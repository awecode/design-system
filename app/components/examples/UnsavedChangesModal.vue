<script setup lang="ts">
import { useEventListener } from '@vueuse/core'

// Asks before leaving a form with unsaved changes, both for in-app navigation and tab close.
const props = defineProps<{ dirty: boolean }>()

const router = useRouter()
const open = ref(false)
let pendingRoute: string | undefined
let discarding = false

onBeforeRouteLeave((to) => {
  if (!props.dirty || discarding) return true
  pendingRoute = to.fullPath
  open.value = true
  return false
})

function discard() {
  discarding = true
  open.value = false
  if (pendingRoute) router.push(pendingRoute)
}

useEventListener('beforeunload', (event: BeforeUnloadEvent) => {
  if (props.dirty) event.preventDefault()
})
</script>

<template>
  <UModal
    v-model:open="open"
    title="Discard unsaved changes?"
    description="You have changes that haven't been saved. If you leave now, they will be lost."
  >
    <template #footer>
      <div class="flex justify-end gap-2 w-full">
        <UButton
          label="Keep editing"
          color="neutral"
          variant="ghost"
          @click="open = false"
        />
        <UButton
          label="Discard changes"
          color="error"
          @click="discard"
        />
      </div>
    </template>
  </UModal>
</template>
