<script setup lang="ts">
import type { DropdownMenuItem, Form, FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'
import { orderStatuses, orderStatusMeta, paymentMethods, paymentStatuses } from '~/composables/useExampleOrders'

// One form for create and edit, used by the /examples/orders/new and /examples/orders/[id]/edit pages.
// It creates an order when the route has no id.
const route = useRoute()
const router = useRouter()
const toast = useToast()
const { orders, save } = useExampleOrders()

const id = route.params.id as string | undefined
const isNew = !id
const existing = isNew ? undefined : orders.value.find(o => o.id === id)
if (!isNew && !existing) {
  throw createError({ statusCode: 404, statusMessage: `Order ${id} not found`, fatal: true })
}

const title = isNew ? 'Create order' : `Edit ${id}`
usePageSeo({
  title: `${title} example`,
  description: 'Order form with validation, split save button, saving state, and an unsaved-changes warning.'
})

// The total is entered in the business currency and stored in US dollars.
const { symbol, toDisplay, fromDisplay, money, formatOptions, locale } = useExampleCurrency()

const schema = z.object({
  customer: z.string().trim().min(1, 'Enter the customer name'),
  email: z.email('Enter an email address like name@example.com'),
  status: z.enum(orderStatuses),
  paymentStatus: z.enum(paymentStatuses),
  total: z.number({ error: 'Enter the order total' }).positive(`Total must be more than ${money(0)}`),
  paymentMethod: z.enum(['card', 'bank', 'cash'], { error: 'Choose a payment method' }),
  notes: z.string().max(500, 'Notes must be 500 characters or fewer').optional(),
  sendConfirmation: z.boolean()
})
type Schema = z.output<typeof schema>

function initialState(): Partial<Schema> {
  return {
    customer: existing?.customer ?? '',
    email: existing?.email ?? '',
    status: existing?.status ?? 'Pending',
    paymentStatus: existing?.paymentStatus ?? 'Unpaid',
    total: existing?.total === undefined ? undefined : toDisplay(existing.total),
    // No method is right for most orders, so a new order starts with none and asks for it.
    // Pending and Unpaid above are right for almost every new order, so they are preselected.
    paymentMethod: existing?.paymentMethod,
    notes: existing?.notes ?? '',
    sendConfirmation: isNew
  }
}

const form = useTemplateRef<Form<typeof schema>>('form')
const state = reactive(initialState())

const { message: notesCount, announcement: notesAnnouncement } = useCharacterCount(() => state.notes, 500)

// Unsaved changes: compare against the last saved snapshot.
const snapshot = ref(JSON.stringify(state))
const isDirty = computed(() => JSON.stringify(state) !== snapshot.value)

const saving = ref(false)
const addAnother = ref(false)

const saveMenu: DropdownMenuItem[][] = [[
  { label: 'Save and add another', icon: 'i-lucide-plus', onSelect: submitAndAddAnother }
]]

function submitAndAddAnother() {
  addAnother.value = true
  form.value?.submit()
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  saving.value = true
  await new Promise(resolve => setTimeout(resolve, 1000))
  const { sendConfirmation, ...data } = event.data
  const order = save({ ...data, total: fromDisplay(data.total), id: existing?.id })
  saving.value = false

  toast.add({
    title: isNew ? 'Order created' : 'Changes saved',
    description: sendConfirmation ? `${order.id} saved. A confirmation email is on its way to ${order.email}.` : `${order.id} saved.`,
    color: 'success',
    icon: 'i-lucide-check-circle'
  })

  if (addAnother.value) {
    Object.assign(state, initialState())
    snapshot.value = JSON.stringify(state)
    form.value?.clear()
    addAnother.value = false
    return
  }
  snapshot.value = JSON.stringify(state)
  router.push(`/examples/orders/${order.id}`)
}

// ⌘↵ submits from any field, per the "Keyboard first" guideline.
defineShortcuts({
  meta_enter: {
    usingInput: true,
    handler: () => {
      if (!saving.value) form.value?.submit()
    }
  }
})

const statusItems = orderStatuses.map(s => ({ label: s, value: s, icon: orderStatusMeta[s].icon }))
</script>

<template>
  <UDashboardPanel
    id="order-form"
    role="main"
  >
    <template #header>
      <!-- The breadcrumb is navigation, so the title is a plain div. The page's h1 is in the body. -->
      <UDashboardNavbar :as="{ title: 'div' }">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #title>
          <UBreadcrumb :items="existing ? [{ label: 'Orders', to: '/examples/orders' }, { label: existing.id, to: `/examples/orders/${existing.id}` }, { label: 'Edit' }] : [{ label: 'Orders', to: '/examples/orders' }, { label: title }]" />
        </template>
        <template
          v-if="existing"
          #right
        >
          <span class="text-xs text-muted">Placed on {{ formatDate(existing.date) }}</span>
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <!-- The top bar already shows the page name, so the heading is for screen readers only. -->
      <h1 class="sr-only">
        {{ title }}
      </h1>
      <UForm
        ref="form"
        novalidate
        :schema="schema"
        :state="state"
        :validate-on="['change', 'input']"
        class="w-full max-w-xl space-y-6"
        @submit="onSubmit"
        @error="addAnother = false; focusFirstError($event)"
      >
        <!-- One field per row, except the two status selects, which belong together. -->
        <UFormField
          label="Full name"
          name="customer"
          required
        >
          <UInput
            v-model="state.customer"
            aria-required="true"
            autofocus
            autocomplete="off"
            class="w-full"
          />
        </UFormField>
        <UFormField
          label="Email"
          name="email"
          required
        >
          <UInput
            v-model="state.email"
            aria-required="true"
            type="email"
            autocomplete="off"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="`Total (${symbol})`"
          name="total"
          required
        >
          <UInputNumber
            v-model="state.total"
            aria-required="true"
            :min="0"
            :step="0.01"
            :increment="false"
            :decrement="false"
            :format-options="formatOptions"
            :locale="locale"
            class="w-full"
          />
        </UFormField>

        <div class="grid sm:grid-cols-2 gap-4">
          <UFormField
            label="Order status"
            name="status"
            required
          >
            <USelect
              v-model="state.status"
              required
              :items="statusItems"
              :icon="state.status ? orderStatusMeta[state.status].icon : undefined"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Payment status"
            name="paymentStatus"
            required
          >
            <USelect
              v-model="state.paymentStatus"
              required
              :items="[...paymentStatuses]"
              class="w-full"
            />
          </UFormField>
        </div>

        <UFormField
          label="Payment method"
          name="paymentMethod"
          required
        >
          <URadioGroup
            v-model="state.paymentMethod"
            required
            :items="[...paymentMethods]"
            orientation="horizontal"
          />
        </UFormField>

        <UFormField
          label="Notes"
          name="notes"
          hint="Optional"
          :help="notesCount"
        >
          <UTextarea
            v-model="state.notes"
            :rows="3"
            autoresize
            placeholder="Delivery instructions, gift message, and so on"
            class="w-full"
          />
          <!-- The error replaces the help, so it carries the count too. -->
          <template #error="{ error }">
            {{ error }}
            <span class="block">{{ notesCount }}</span>
          </template>
        </UFormField>
        <span
          role="status"
          class="sr-only"
        >{{ notesAnnouncement }}</span>

        <USwitch
          v-model="state.sendConfirmation"
          label="Send confirmation email"
          description="The customer gets an email with the order summary."
        />

        <div class="flex items-center gap-2">
          <!-- Split button: the group joins the two buttons; the thin border keeps the menu part visibly separate. -->
          <UFieldGroup v-if="isNew">
            <UTooltip
              text="Create order"
              :kbds="['meta', 'enter']"
            >
              <UButton
                type="submit"
                :label="saving ? 'Creating…' : 'Create order'"
                :loading="saving"
              />
            </UTooltip>
            <UDropdownMenu
              :items="saveMenu"
              :disabled="saving"
            >
              <UButton
                icon="i-lucide-chevron-down"
                aria-label="More save options"
                :disabled="saving"
                class="border-l border-white/20"
              />
            </UDropdownMenu>
          </UFieldGroup>
          <UTooltip
            v-else
            text="Save changes"
            :kbds="['meta', 'enter']"
          >
            <UButton
              type="submit"
              :label="saving ? 'Saving…' : 'Save changes'"
              :loading="saving"
            />
          </UTooltip>
          <UButton
            :to="existing ? `/examples/orders/${existing.id}` : '/examples/orders'"
            label="Cancel"
            color="neutral"
            variant="ghost"
            :disabled="saving"
          />
        </div>
      </UForm>

      <!-- Leaving with unsaved changes asks first, both for in-app navigation and tab close. -->
      <ExamplesUnsavedChangesModal :dirty="isDirty" />
    </template>
  </UDashboardPanel>
</template>
