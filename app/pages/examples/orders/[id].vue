<script setup lang="ts">
import type { DropdownMenuItem, Form, FormSubmitEvent } from '@nuxt/ui'
import { useEventListener } from '@vueuse/core'
import { z } from 'zod'
import { orderStatuses, orderStatusMeta, paymentMethods, paymentStatuses } from '~/composables/useExampleOrders'

definePageMeta({ layout: 'dashboard' })

const route = useRoute()
const router = useRouter()
const toast = useToast()
const { orders, save } = useExampleOrders()

const id = route.params.id as string
const isNew = id === 'new'
const existing = isNew ? undefined : orders.value.find(o => o.id === id)
if (!isNew && !existing) {
  throw createError({ statusCode: 404, statusMessage: `Order ${id} not found`, fatal: true })
}

const title = isNew ? 'Create order' : `Edit ${id}`
useSeoMeta({ title: `${title} example` })

const schema = z.object({
  customer: z.string().trim().min(1, 'Enter the customer name'),
  email: z.email('Enter a valid email address'),
  status: z.enum(orderStatuses),
  paymentStatus: z.enum(paymentStatuses),
  total: z.number({ error: 'Enter the order total' }).positive('Total must be more than $0.00'),
  paymentMethod: z.enum(['card', 'bank', 'cash']),
  notes: z.string().max(500, 'Keep notes under 500 characters').optional(),
  sendConfirmation: z.boolean()
})
type Schema = z.output<typeof schema>

function initialState(): Partial<Schema> {
  return {
    customer: existing?.customer ?? '',
    email: existing?.email ?? '',
    status: existing?.status ?? 'Pending',
    paymentStatus: existing?.paymentStatus ?? 'Unpaid',
    total: existing?.total,
    paymentMethod: existing?.paymentMethod ?? 'card',
    notes: existing?.notes ?? '',
    sendConfirmation: isNew
  }
}

const form = useTemplateRef<Form<typeof schema>>('form')
const state = reactive(initialState())

// Unsaved changes: compare against the last saved snapshot.
const snapshot = ref(JSON.stringify(state))
const isDirty = computed(() => JSON.stringify(state) !== snapshot.value)

// Disable submit only once errors are visible, per the Form Submissions guideline.
const hasErrors = computed<boolean>(() => (form.value?.getErrors().length ?? 0) > 0)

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
  const order = save({ ...data, id: existing?.id })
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
  router.push('/examples/orders')
}

// Leaving with unsaved changes asks first, both for in-app navigation and tab close.
const leaveOpen = ref(false)
let pendingRoute: string | undefined

onBeforeRouteLeave((to) => {
  if (!isDirty.value || pendingRoute === to.fullPath) return true
  pendingRoute = to.fullPath
  leaveOpen.value = true
  return false
})

let discarding = false
watch(leaveOpen, (open) => {
  if (!open && !discarding) pendingRoute = undefined
})

function discardChanges() {
  discarding = true
  leaveOpen.value = false
  if (pendingRoute) router.push(pendingRoute)
}

// ⌘↵ submits from any field, per the Keyboard First guideline.
defineShortcuts({
  meta_enter: {
    usingInput: true,
    handler: () => {
      if (!saving.value && !hasErrors.value) form.value?.submit()
    }
  }
})

const statusItems = orderStatuses.map(s => ({ label: s, value: s, icon: orderStatusMeta[s].icon }))

useEventListener('beforeunload', (event: BeforeUnloadEvent) => {
  if (isDirty.value) event.preventDefault()
})
</script>

<template>
  <UDashboardPanel id="order-form">
    <template #header>
      <UDashboardNavbar>
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #title>
          <UBreadcrumb :items="[{ label: 'Orders', to: '/examples/orders' }, { label: title }]" />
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
      <UForm
        ref="form"
        :schema="schema"
        :state="state"
        :validate-on="['change', 'input']"
        class="w-full max-w-3xl mx-auto space-y-6"
        @submit="onSubmit"
        @error="addAnother = false"
      >
        <UPageCard
          title="Customer"
          description="Who the order is for."
        >
          <div class="grid sm:grid-cols-2 gap-4">
            <UFormField
              label="Full name"
              name="customer"
              required
            >
              <UInput
                v-model="state.customer"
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
                type="email"
                autocomplete="off"
                class="w-full"
              />
            </UFormField>
          </div>
        </UPageCard>

        <UPageCard
          title="Order details"
          description="Amount, order status, and payment."
        >
          <div class="grid sm:grid-cols-3 gap-4">
            <UFormField
              label="Total"
              name="total"
              required
            >
              <UInputNumber
                v-model="state.total"
                :min="0"
                :step="0.01"
                :format-options="{ style: 'currency', currency: 'USD' }"
                placeholder="$0.00"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Order status"
              name="status"
              required
            >
              <USelect
                v-model="state.status"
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
              :items="[...paymentMethods]"
              orientation="horizontal"
            />
          </UFormField>

          <UFormField
            label="Notes"
            name="notes"
            hint="Optional"
            :help="`${state.notes?.length ?? 0}/500 characters`"
          >
            <UTextarea
              v-model="state.notes"
              :rows="3"
              autoresize
              placeholder="Delivery instructions, gift message, and so on"
              class="w-full"
            />
          </UFormField>

          <USwitch
            v-model="state.sendConfirmation"
            label="Send confirmation email"
            description="The customer gets an email with the order summary."
          />
        </UPageCard>

        <div class="flex items-center gap-2">
          <div
            v-if="isNew"
            class="inline-flex"
          >
            <UTooltip
              text="Create order"
              :kbds="['meta', 'enter']"
            >
              <UButton
                type="submit"
                :label="saving ? 'Creating...' : 'Create order'"
                :loading="saving"
                :disabled="hasErrors"
                class="rounded-r-none"
              />
            </UTooltip>
            <UDropdownMenu
              :items="saveMenu"
              :disabled="saving || hasErrors"
            >
              <UButton
                icon="i-lucide-chevron-down"
                aria-label="More save options"
                :disabled="saving || hasErrors"
                class="rounded-l-none border-l border-white/20"
              />
            </UDropdownMenu>
          </div>
          <UTooltip
            v-else
            text="Save changes"
            :kbds="['meta', 'enter']"
          >
            <UButton
              type="submit"
              :label="saving ? 'Saving...' : 'Save changes'"
              :loading="saving"
              :disabled="hasErrors"
            />
          </UTooltip>
          <UButton
            to="/examples/orders"
            label="Cancel"
            color="neutral"
            variant="ghost"
            :disabled="saving"
          />
        </div>
      </UForm>

      <UModal
        v-model:open="leaveOpen"
        title="Discard unsaved changes?"
        description="You have changes that haven't been saved. If you leave now, they will be lost."
      >
        <template #footer>
          <div class="flex justify-end gap-2 w-full">
            <UButton
              label="Keep editing"
              color="neutral"
              variant="ghost"
              @click="leaveOpen = false"
            />
            <UButton
              label="Discard changes"
              color="error"
              @click="discardChanges"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
