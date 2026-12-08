<script setup lang="ts">
import type { Form, FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'
import { dueDayOptions } from '~/composables/useExampleSettings'

usePageSeo({
  title: 'Invoicing settings example',
  description: 'Settings in tabs: forms that save together, switches that save at once, and members with roles and invitations.'
})

const toast = useToast()
const { invoicing } = useExampleSettings()

const schema = z.object({
  prefix: z.string().max(10, 'Prefix must be 10 characters or fewer'),
  nextNumber: z.number({ error: 'Enter the next number' }).int('Next number must be a whole number').min(1, 'Next number must be 1 or more'),
  dueDays: z.number(),
  terms: z.string().max(500, 'Terms must be 500 characters or fewer')
})
type Schema = z.output<typeof schema>

const form = useTemplateRef<Form<typeof schema>>('form')
const state = reactive<Partial<Schema>>({ ...invoicing.value })
const { message: termsCount, announcement: termsAnnouncement } = useCharacterCount(() => state.terms, 500)

const isDirty = computed(() => JSON.stringify(state) !== JSON.stringify(invoicing.value))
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
      if (isDirty.value && !saving.value) form.value?.submit()
    }
  }
})
</script>

<template>
  <UForm
    ref="form"
    novalidate
    :schema="schema"
    :state="state"
    :validate-on="['change', 'input']"
    @submit="onSubmit"
    @error="focusFirstError"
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
        :label="saving ? 'Saving…' : 'Save changes'"
        :loading="saving"
        :disabled="!isDirty"
        class="w-fit lg:ms-auto"
      />
    </UPageCard>

    <UPageCard variant="subtle">
      <UFormField
        name="prefix"
        label="Number prefix"
        hint="Optional"
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="state.prefix"
          autocomplete="off"
          class="w-full sm:w-40"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="nextNumber"
        label="Next number"
        required
        :description="`The next invoice will be ${nextInvoice}.`"
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInputNumber
          v-model="state.nextNumber"
          aria-required="true"
          :min="1"
          class="w-full sm:w-40"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="dueDays"
        label="Payment due"
        required
        description="Counted from the invoice date."
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <USelect
          v-model="state.dueDays"
          required
          :items="dueDayOptions"
          class="w-full sm:w-72"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="terms"
        label="Terms"
        hint="Optional"
        description="Printed at the bottom of every invoice."
        :help="termsCount"
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UTextarea
          v-model="state.terms"
          :rows="3"
          autoresize
          class="w-full sm:w-72"
        />
        <!-- The error replaces the help, so it carries the count too. -->
        <template #error="{ error }">
          {{ error }}
          <span class="block">{{ termsCount }}</span>
        </template>
      </UFormField>
      <span
        role="status"
        class="sr-only"
      >{{ termsAnnouncement }}</span>
    </UPageCard>

    <ExamplesUnsavedChangesModal :dirty="isDirty" />
  </UForm>
</template>
