<script setup lang="ts">
// Date range filter: the standard presets in groups, plus a calendar for a custom range.
// See the "Date range filters" guideline. Custom dates are ISO strings (YYYY-MM-DD).
import { parseDate, type DateValue } from '@internationalized/date'
import { useMediaQuery } from '@vueuse/core'

const props = defineProps<{
  // Earliest and latest dates a custom range can use, e.g. the first record and today.
  min?: string
  max?: string
}>()

const preset = defineModel<DateRangePreset>({ required: true })
const range = defineModel<{ start: string, end: string } | undefined>('range')

const open = ref(false)

// Choosing Custom opens the calendar right away. It opens when the dropdown has closed,
// in place of the dropdown handing focus back to its trigger, which would close the calendar again.
let openCalendarOnClose = false

function selectPreset(value: DateRangePreset) {
  preset.value = value
  openCalendarOnClose = value === 'custom'
}

function onDropdownClosed(event: Event) {
  if (!openCalendarOnClose) return
  openCalendarOnClose = false
  event.preventDefault()
  open.value = true
}

const calendarValue = computed(() => range.value
  ? { start: parseDate(range.value.start), end: parseDate(range.value.end) }
  : undefined)

function selectRange(value: { start?: DateValue, end?: DateValue } | null | undefined) {
  if (!value?.start || !value.end) return
  range.value = { start: value.start.toString(), end: value.end.toString() }
  open.value = false
}

const rangeLabel = computed(() => range.value ? formatDateRange(range.value.start, range.value.end, ' – ') : 'Pick dates')

// Two months side by side only where they fit.
const twoMonths = useMediaQuery('(min-width: 640px)')

// Open on the chosen range, or else so the last month shown is the latest one allowed:
// with two months that is the month before and the current month, not the current and the next.
const calendarStart = computed(() => {
  if (range.value) return parseDate(range.value.start)
  const latest = props.max ? parseDate(props.max) : undefined
  return latest && twoMonths.value ? latest.subtract({ months: 1 }) : latest
})
</script>

<template>
  <div class="flex items-center gap-2">
    <USelect
      :model-value="preset"
      :items="dateRangePresetGroups"
      icon="i-lucide-calendar"
      aria-label="Date range"
      class="w-40"
      :content="{ onCloseAutoFocus: onDropdownClosed }"
      @update:model-value="selectPreset"
    />
    <UPopover
      v-if="preset === 'custom'"
      v-model:open="open"
    >
      <!-- Small screens: icon only, so the filter fits in the top bar next to the page title. -->
      <UButton
        icon="i-lucide-calendar-range"
        color="neutral"
        variant="outline"
        :aria-label="`Custom range: ${rangeLabel}`"
        class="tabular-nums"
      >
        <span class="hidden sm:inline">{{ rangeLabel }}</span>
      </UButton>
      <template #content>
        <UCalendar
          range
          :model-value="calendarValue"
          :number-of-months="twoMonths ? 2 : 1"
          :default-placeholder="calendarStart"
          :min-value="props.min ? parseDate(props.min) : undefined"
          :max-value="props.max ? parseDate(props.max) : undefined"
          class="p-2"
          @update:model-value="selectRange"
        />
      </template>
    </UPopover>
  </div>
</template>
