<script setup lang="ts">
import type { Form, FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'
import { fiscalYearStarts } from '~/composables/useExampleSettings'

usePageSeo({
  title: 'Settings example',
  description: 'Settings in tabs: forms that save together, switches that save at once, and members with roles and invitations.'
})

const toast = useToast()
const { business } = useExampleSettings()

const schema = z.object({
  name: z.string().trim().min(1, 'Enter the business name'),
  logo: z.string(),
  email: z.union([z.email('Enter an email address like name@example.com'), z.literal('')]),
  phone: z.string(),
  address: z.string(),
  // Spaces and dashes from a pasted PAN are removed before the check, not blocked by maxlength.
  pan: z.string().transform(value => value.replace(/[\s-]/g, '')).pipe(z.string().regex(/^\d{9}$/, 'PAN is 9 digits').or(z.literal(''))),
  fiscalYearStart: z.string(),
  currency: z.string()
})
type Schema = z.output<typeof schema>

const form = useTemplateRef<Form<typeof schema>>('form')
const state = reactive({ ...business.value })

// A group of related fields saves together. Save stays off until something changes.
const isDirty = computed(() => JSON.stringify(state) !== JSON.stringify(business.value))
const saving = ref(false)

async function onSubmit(event: FormSubmitEvent<Schema>) {
  saving.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  business.value = { ...event.data }
  Object.assign(state, event.data)
  saving.value = false
  toast.add({ title: 'Business details saved', color: 'success', icon: 'i-lucide-check-circle' })
}

// The logo previews right away and is saved with the rest of the form.
const logoFile = ref<File | null>(null)
watch(logoFile, (file) => {
  if (file) state.logo = URL.createObjectURL(file)
})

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
      title="Business"
      description="Shown on invoices and in emails to your customers."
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
        name="name"
        label="Business name"
        required
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="state.name"
          aria-required="true"
          autocomplete="organization"
          class="w-full sm:w-72"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="logo"
        label="Logo"
        hint="Optional"
        description="PNG or JPG, at least 256 × 256 pixels."
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UFileUpload
          v-slot="{ open }"
          v-model="logoFile"
          accept="image/png,image/jpeg"
        >
          <div class="flex items-center gap-3">
            <UAvatar
              :src="state.logo || undefined"
              :alt="state.name"
              size="lg"
            />
            <UButton
              label="Choose"
              color="neutral"
              variant="outline"
              @click="open()"
            />
          </div>
        </UFileUpload>
      </UFormField>
      <USeparator />
      <UFormField
        name="email"
        label="Email"
        hint="Optional"
        description="Customers reply to this address."
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="state.email"
          type="email"
          autocomplete="email"
          class="w-full sm:w-72"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="phone"
        label="Phone"
        hint="Optional"
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="state.phone"
          type="tel"
          autocomplete="tel"
          class="w-full sm:w-72"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="address"
        label="Address"
        hint="Optional"
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="state.address"
          autocomplete="street-address"
          class="w-full sm:w-72"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="pan"
        label="PAN"
        hint="Optional"
        description="Permanent Account Number, printed on tax invoices."
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="state.pan"
          inputmode="numeric"
          class="w-full sm:w-40 tabular-nums"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="fiscalYearStart"
        label="Fiscal year starts"
        required
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <USelect
          v-model="state.fiscalYearStart"
          required
          :items="fiscalYearStarts"
          class="w-full sm:w-72"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="currency"
        label="Currency"
        description="Amounts in every example show in this currency."
        required
        :ui="{ labelWrapper: 'justify-start gap-2' }"
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <USelect
          v-model="state.currency"
          required
          :items="exampleCurrencies"
          class="w-full sm:w-72"
        />
      </UFormField>
    </UPageCard>

    <ExamplesUnsavedChangesModal :dirty="isDirty" />
  </UForm>
</template>
