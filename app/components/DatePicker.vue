<script setup lang="ts">
// Date field that shows the value as an ISO date (YYYY-MM-DD) and opens a
// calendar to pick it. Follows Nuxt UI's documented date picker pattern.
import type { CalendarDate } from '@internationalized/date'

const props = defineProps<{
  placeholder?: string
  clearable?: boolean
  minValue?: CalendarDate
  maxValue?: CalendarDate
}>()

const model = defineModel<CalendarDate | undefined>()
const open = ref(false)

function select(value: unknown) {
  model.value = value as CalendarDate | undefined
  open.value = false
}
</script>

<template>
  <UPopover v-model:open="open">
    <UButton
      color="neutral"
      variant="outline"
      icon="i-lucide-calendar"
      :label="model ? model.toString() : (props.placeholder ?? 'Select a date')"
      :class="[!model && 'text-dimmed']"
      block
      :ui="{ base: 'justify-start tabular-nums' }"
    />

    <template #content>
      <UCalendar
        :model-value="model"
        :min-value="minValue"
        :max-value="maxValue"
        class="p-2"
        @update:model-value="select"
      />
      <div
        v-if="clearable && model"
        class="px-2 pb-2"
      >
        <UButton
          label="Clear date"
          color="neutral"
          variant="ghost"
          size="sm"
          block
          @click="select(undefined)"
        />
      </div>
    </template>
  </UPopover>
</template>
