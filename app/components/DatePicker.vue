<script setup lang="ts">
// Date field people can type into, with a calendar as a helper. Follows Nuxt UI's
// documented input date pattern. The en-CA locale shows ISO dates (YYYY-MM-DD).
import type { CalendarDate } from '@internationalized/date'

const model = defineModel<CalendarDate | undefined>()
const open = ref(false)

// A pick from the calendar is a change like typing, so the form validates it the same way.
const { emitFormChange } = useFormField()

function select(value: unknown) {
  model.value = value as CalendarDate | undefined
  open.value = false
  emitFormChange()
}
</script>

<template>
  <UInputDate
    v-model="model"
    locale="en-CA"
    class="w-full"
  >
    <template #trailing>
      <UPopover v-model:open="open">
        <UButton
          color="neutral"
          variant="link"
          size="sm"
          icon="i-lucide-calendar"
          aria-label="Choose from calendar"
          class="px-0"
        />

        <template #content>
          <UCalendar
            :model-value="model"
            class="p-2"
            @update:model-value="select"
          />
        </template>
      </UPopover>
    </template>
  </UInputDate>
</template>
