<script setup lang="ts">
import type { Form, FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'
import { dueDayOptions } from '~/composables/useExampleSettings'

useSeoMeta({ title: 'Invoicing settings example' })

const toast = useToast()
const { invoicing } = useExampleSettings()

const schema = z.object({
  prefix: z.string().max(10, 'Keep the prefix under 10 characters'),
  nextNumber: z.number({ error: 'Enter the next number' }).int('Use a whole number').min(1, 'Must be 1 or more'),
  dueDays: z.number(),
  terms: z.string().max(500, 'Keep the terms under 500 characters')
})
type Schema = z.output<typeof schema>

const form = useTemplateRef<Form<typeof schema>>('form')
const state = reactive<Partial<Schema>>({ ...invoicing.value })

const isDirty = computed(() => JSON.stringify(state) !== JSON.stringify(invoicing.value))
const hasErrors = computed<boolean>(() => (form.value?.getErrors().length ?? 0) > 0)
const saving = ref(false)

const nextInvoice = computed(() => `${state.prefix ?? ''}${String(state.nextNumber ?? 1).padStart(4, '0')}`)

async function onSubmit(event: FormSubmitEvent<Schema>) {
  saving.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  invoicing.value = { ...event.data }
  saving.value = false
  toast.add({ title: 'Invoicing settings saved', color: 'success', icon: 'i-lucide-check-circle' })
}

defineShortcuts({
  meta_enter: {
    usingInput: true,
    handler: () => {
      if (isDirty.value && !saving.value && !hasErrors.value) form.value?.submit()
    }
  }
})
</script>

<template>
  <UForm
    ref="form"
    :schema="schema"
    :state="state"
    :validate-on="['change', 'input']"
    @submit="onSubmit"
  >
    <UPageCard
      title="Invoicing"
      description="Defaults for new invoices. Each invoice can still be changed."
      variant="naked"
      orientation="horizontal"
      class="mb-4"
    >
      <UButton
        type="submit"
        :label="saving ? 'Saving...' : 'Save changes'"
        :loading="saving"
        :disabled="!isDirty || hasErrors"
        class="w-fit lg:ms-auto"
      />
    </UPageCard>

    <UPageCard variant="subtle">
      <UFormField
        name="prefix"
        label="Number prefix"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="state.prefix"
          autocomplete="off"
          class="w-full sm:w-72"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="nextNumber"
        label="Next number"
        :description="`The next invoice will be ${nextInvoice}.`"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInputNumber
          v-model="state.nextNumber"
          :min="1"
          class="w-full sm:w-72"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="dueDays"
        label="Payment due"
        description="Counted from the invoice date."
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <USelect
          v-model="state.dueDays"
          :items="dueDayOptions"
          class="w-full sm:w-72"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="terms"
        label="Terms"
        description="Printed at the bottom of every invoice."
        :help="`${state.terms?.length ?? 0}/500 characters`"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UTextarea
          v-model="state.terms"
          :rows="3"
          autoresize
          class="w-full sm:w-72"
        />
      </UFormField>
    </UPageCard>

    <ExamplesUnsavedChangesModal :dirty="isDirty" />
  </UForm>
</template>
