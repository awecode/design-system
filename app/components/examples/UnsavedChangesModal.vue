<script setup lang="ts">
import { useEventListener } from '@vueuse/core'

// Asks before leaving a form with unsaved changes, both for in-app navigation and tab close.
// Pages that are not forms pass their own wording, naming what is lost.
const props = withDefaults(defineProps<{
  dirty: boolean
  title?: string
  description?: string
  stayLabel?: string
  leaveLabel?: string
}>(), {
  title: 'Discard unsaved changes?',
  description: 'You have changes that haven\'t been saved. If you leave now, they will be lost.',
  stayLabel: 'Keep editing',
  leaveLabel: 'Discard changes'
})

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
    :title="title"
    :description="description"
  >
    <template #footer>
      <div class="flex justify-end gap-2 w-full">
        <UButton
          :label="stayLabel"
          color="neutral"
          variant="ghost"
          @click="open = false"
        />
        <UButton
          :label="leaveLabel"
          color="error"
          @click="discard"
        />
      </div>
    </template>
  </UModal>
</template>
