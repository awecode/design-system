<script setup lang="ts">
// Date field that shows the value as an ISO date (YYYY-MM-DD) and opens a
// calendar to pick it. Follows Nuxt UI's documented date picker pattern.
import type { CalendarDate } from '@internationalized/date'

const props = defineProps<{
  placeholder?: string
}>()

const model = defineModel<CalendarDate | undefined>()
const open = ref(false)

// Connect to the surrounding UFormField like a stock input: its label points at
// the button, and error and help text are announced with it.
const { id, color, ariaAttrs, emitFormChange, emitFormBlur } = useFormField()
const valueId = useId()

function select(value: unknown) {
  model.value = value as CalendarDate | undefined
  open.value = false
  emitFormChange()
}
</script>

<template>
  <UPopover
    v-model:open="open"
    @update:open="value => !value && emitFormBlur()"
  >
    <UButton
      :id="id"
      color="neutral"
      variant="outline"
      icon="i-lucide-calendar"
      block
      :class="[!model && 'text-dimmed', color === 'error' && 'ring-error']"
      :ui="{ base: 'justify-start tabular-nums' }"
      v-bind="ariaAttrs"
      :aria-describedby="[valueId, ariaAttrs?.['aria-describedby']].filter(Boolean).join(' ')"
    >
      <!-- The label names the button; the value is read as its description. -->
      <span :id="valueId">{{ model ? model.toString() : (props.placeholder ?? 'Select a date') }}</span>
    </UButton>

    <template #content>
      <UCalendar
        :model-value="model"
        class="p-2"
        @update:model-value="select"
      />
    </template>
  </UPopover>
</template>
