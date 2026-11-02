<script setup lang="ts">
import type { Form, FormSubmitEvent } from '@nuxt/ui'
import { getLocalTimeZone, today, type CalendarDate } from '@internationalized/date'
import { z } from 'zod'
import {
  calculateInvoice,
  discountTypes,
  invoiceParties,
  invoiceProducts,
  lineAmount,
  paymentModes,
  rowTaxes,
  taxTypes,
  type InvoiceRow
} from '~/composables/useExampleInvoices'

definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'New invoice example' })

const toast = useToast()

// Row fields are optional in the state (a new row starts empty), so the required
// checks run on the whole row: Zod skips refinements on missing optional values.
const rowSchema = z.object({
  key: z.number(),
  item: z.string().optional(),
  description: z.string().optional(),
  unit: z.string().optional(),
  tax: z.enum(['VAT', 'None']),
  quantity: z.number().optional(),
  rate: z.number().optional(),
  discount: z.number().min(0, 'Cannot be negative').max(100, 'Cannot be more than 100%').optional()
}).superRefine((row, ctx) => {
  if (!row.item) ctx.addIssue({ code: 'custom', path: ['item'], message: 'Select an item' })
  if (row.quantity === undefined) ctx.addIssue({ code: 'custom', path: ['quantity'], message: 'Enter a quantity' })
  else if (row.quantity <= 0) ctx.addIssue({ code: 'custom', path: ['quantity'], message: 'Must be more than 0' })
  if (row.rate === undefined) ctx.addIssue({ code: 'custom', path: ['rate'], message: 'Enter a rate' })
  else if (row.rate < 0) ctx.addIssue({ code: 'custom', path: ['rate'], message: 'Cannot be negative' })
})

const schema = z.object({
  party: z.string({ error: 'Select a party' }).min(1, 'Select a party'),
  address: z.string().optional(),
  date: z.custom<CalendarDate>(value => !!value, 'Pick the invoice date'),
  dueDate: z.custom<CalendarDate>().optional(),
  paymentMode: z.enum(paymentModes),
  taxType: z.enum(taxTypes),
  reference: z.string().optional(),
  discountType: z.enum(discountTypes),
  discountValue: z.number().min(0, 'Cannot be negative').optional(),
  rows: z.array(rowSchema).min(1, 'Add at least one item'),
  remarks: z.string().max(500, 'Keep remarks under 500 characters').optional()
}).refine(data => !data.dueDate || !data.date || data.dueDate.compare(data.date) >= 0, {
  path: ['dueDate'],
  message: 'Due date cannot be before the invoice date'
})
type Schema = z.output<typeof schema>

let nextRowKey = 1
function emptyRow(): InvoiceRow {
  return { key: nextRowKey++, tax: 'VAT' }
}

// Shallow at the top so CalendarDate values are stored as-is (Vue proxies break
// their private fields); the rows array is reactive so line edits update totals.
function initialState() {
  return {
    party: undefined as string | undefined,
    address: '',
    date: today(getLocalTimeZone()) as CalendarDate | undefined,
    dueDate: undefined as CalendarDate | undefined,
    paymentMode: 'Credit' as typeof paymentModes[number],
    taxType: 'Tax exclusive' as typeof taxTypes[number],
    reference: '',
    discountType: 'Percent' as typeof discountTypes[number],
    discountValue: undefined as number | undefined,
    rows: reactive([emptyRow()]) as InvoiceRow[],
    remarks: ''
  }
}

const form = useTemplateRef<Form<typeof schema>>('form')
const state = shallowReactive(initialState())

// Parties live in page state so new ones created from the popup can be picked.
const parties = ref([...invoiceParties])

// Picking a party fills in their address; it stays editable.
watch(() => state.party, (value) => {
  state.address = parties.value.find(p => p.value === value)?.address ?? ''
})

// Picking an item fills in its unit, default rate, and VAT treatment.
function onItemChange(row: InvoiceRow, value: string) {
  const product = invoiceProducts.find(p => p.value === value)
  if (!product) return
  row.unit = product.unit
  row.rate = product.rate
  row.tax = product.tax
  row.quantity ??= 1
}

// New party popup. Fields follow Awecount's party form.
const partySchema = z.object({
  name: z.string().trim().min(1, 'Enter the party name'),
  address: z.string().optional(),
  contact: z.string().optional(),
  email: z.union([z.email('Enter a valid email address'), z.literal('')]).optional(),
  taxId: z.string().regex(/^\d{9}$/, 'PAN is 9 digits').or(z.literal('')).optional()
})
type PartySchema = z.output<typeof partySchema>

const partyOpen = ref(false)
const partyMenuOpen = ref(false)
const partyState = reactive<PartySchema>({ name: '', address: '', contact: '', email: '', taxId: '' })

// Opened from the + button or from "Create …" in the party search, which prefills the name.
function openNewParty(name = '') {
  Object.assign(partyState, { name, address: '', contact: '', email: '', taxId: '' })
  partyMenuOpen.value = false
  partyOpen.value = true
}

function createParty(event: FormSubmitEvent<PartySchema>) {
  const value = `${event.data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`
  parties.value.push({ value, label: event.data.name, address: event.data.address ?? '' })
  state.party = value
  partyOpen.value = false
  toast.add({ title: 'Party created', description: event.data.name, color: 'success', icon: 'i-lucide-check-circle' })
}

function addRow() {
  state.rows.push(emptyRow())
}

function removeRow(index: number) {
  state.rows.splice(index, 1)
}

const totals = computed(() => calculateInvoice(state.rows, state.taxType, state.discountType, state.discountValue))
const showTax = computed(() => state.taxType !== 'No tax')

// Two ways to save: issue (primary) or keep as a draft.
const saving = ref<'issue' | 'draft'>()
let saveMode: 'issue' | 'draft' = 'issue'

function saveDraft() {
  saveMode = 'draft'
  form.value?.submit()
}

async function onSubmit(_event: FormSubmitEvent<Schema>) {
  saving.value = saveMode
  await new Promise(resolve => setTimeout(resolve, 1000))
  const total = formatCurrency(totals.value.total, 'NPR')
  toast.add({
    title: saveMode === 'issue' ? 'Invoice issued' : 'Draft saved',
    description: `${parties.value.find(p => p.value === state.party)?.label} · ${total}`,
    color: 'success',
    icon: 'i-lucide-check-circle'
  })
  saving.value = undefined
  saveMode = 'issue'
  Object.assign(state, initialState())
  form.value?.clear()
}

// ⌘↵ issues the invoice from any field, per the Keyboard First guideline.
defineShortcuts({
  meta_enter: {
    usingInput: true,
    handler: () => {
      if (!saving.value) form.value?.submit()
    }
  }
})
</script>

<template>
  <UDashboardPanel id="invoice-form">
    <template #header>
      <UDashboardNavbar title="New invoice">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <!-- Wider than other forms (max-w-3xl): the line items table needs the room. -->
      <UForm
        ref="form"
        :schema="schema"
        :state="state"
        :validate-on="['change', 'input']"
        class="w-full max-w-5xl space-y-6"
        @submit="onSubmit"
        @error="saveMode = 'issue'"
      >
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <UFormField
            label="Party"
            name="party"
            required
            class="sm:col-span-2"
          >
            <div class="flex gap-2">
              <USelectMenu
                v-model="state.party"
                v-model:open="partyMenuOpen"
                :items="parties"
                value-key="value"
                placeholder="Select a party"
                create-item
                class="flex-1"
                @create="openNewParty"
              />
              <UTooltip text="New party">
                <UButton
                  icon="i-lucide-plus"
                  color="neutral"
                  variant="outline"
                  aria-label="New party"
                  @click="openNewParty()"
                />
              </UTooltip>
            </div>
          </UFormField>
          <UFormField
            label="Invoice date"
            name="date"
            required
          >
            <DatePicker v-model="state.date" />
          </UFormField>
          <UFormField
            label="Due date"
            name="dueDate"
          >
            <DatePicker
              v-model="state.dueDate"
              :min-value="state.date"
              clearable
            />
          </UFormField>

          <UFormField
            label="Address"
            name="address"
            class="sm:col-span-2"
          >
            <UInput
              v-model="state.address"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Payment mode"
            name="paymentMode"
            required
          >
            <USelect
              v-model="state.paymentMode"
              :items="[...paymentModes]"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Tax type"
            name="taxType"
            required
          >
            <USelect
              v-model="state.taxType"
              :items="[...taxTypes]"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Reference"
            name="reference"
            help="Purchase order or quotation number"
            class="sm:col-span-2"
          >
            <UInput
              v-model="state.reference"
              class="w-full"
            />
          </UFormField>
        </div>

        <!-- Line items -->
        <!-- Not wrapped in a UFormField: it would give every input inside the same id. -->
        <section aria-labelledby="items-heading">
          <h2
            id="items-heading"
            class="text-sm font-medium text-highlighted mb-2"
          >
            Items
          </h2>
          <div class="overflow-x-auto">
            <table class="w-full min-w-3xl text-sm">
              <thead>
                <tr class="text-left text-muted">
                  <th class="font-medium pb-2 pe-2">
                    Item
                  </th>
                  <th class="font-medium pb-2 pe-2 w-24">
                    Qty
                  </th>
                  <th class="font-medium pb-2 pe-2 w-36">
                    Rate (Rs)
                  </th>
                  <th class="font-medium pb-2 pe-2 w-24">
                    Disc. %
                  </th>
                  <th
                    v-if="showTax"
                    class="font-medium pb-2 pe-2 w-32"
                  >
                    Tax
                  </th>
                  <th class="font-medium pb-2 pe-2 w-32 text-right">
                    Amount
                  </th>
                  <th class="pb-2 w-10" />
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, index) in state.rows"
                  :key="row.key"
                  class="align-top"
                >
                  <td class="pb-3 pe-2">
                    <UFormField :name="`rows.${index}.item`">
                      <USelectMenu
                        v-model="row.item"
                        :items="invoiceProducts"
                        value-key="value"
                        placeholder="Select an item"
                        :aria-label="`Item ${index + 1}`"
                        class="w-full"
                        @update:model-value="value => onItemChange(row, value as string)"
                      />
                    </UFormField>
                    <UInput
                      v-model="row.description"
                      placeholder="Description"
                      :aria-label="`Description for item ${index + 1}`"
                      variant="ghost"
                      size="sm"
                      class="w-full mt-1"
                    />
                  </td>
                  <td class="pb-3 pe-2">
                    <UFormField
                      :name="`rows.${index}.quantity`"
                      :help="row.unit"
                    >
                      <UInputNumber
                        v-model="row.quantity"
                        :min="0"
                        :increment="false"
                        :decrement="false"
                        :aria-label="`Quantity for item ${index + 1}`"
                        class="w-full"
                      />
                    </UFormField>
                  </td>
                  <td class="pb-3 pe-2">
                    <UFormField :name="`rows.${index}.rate`">
                      <UInputNumber
                        v-model="row.rate"
                        :min="0"
                        :increment="false"
                        :decrement="false"
                        :format-options="{ minimumFractionDigits: 2, maximumFractionDigits: 2 }"
                        :aria-label="`Rate for item ${index + 1}`"
                        class="w-full"
                      />
                    </UFormField>
                  </td>
                  <td class="pb-3 pe-2">
                    <UFormField :name="`rows.${index}.discount`">
                      <UInputNumber
                        v-model="row.discount"
                        :min="0"
                        :max="100"
                        :increment="false"
                        :decrement="false"
                        placeholder="0"
                        :aria-label="`Discount for item ${index + 1}`"
                        class="w-full"
                      />
                    </UFormField>
                  </td>
                  <td
                    v-if="showTax"
                    class="pb-3 pe-2"
                  >
                    <USelect
                      v-model="row.tax"
                      :items="[...rowTaxes]"
                      :aria-label="`Tax for item ${index + 1}`"
                      class="w-full"
                    />
                  </td>
                  <td class="pb-3 pe-2 pt-1.5 text-right tabular-nums text-highlighted">
                    {{ formatCurrency(lineAmount(row), 'NPR') }}
                  </td>
                  <td class="pb-3">
                    <UTooltip text="Remove item">
                      <UButton
                        icon="i-lucide-x"
                        color="neutral"
                        variant="ghost"
                        :aria-label="`Remove item ${index + 1}`"
                        :disabled="state.rows.length === 1"
                        @click="removeRow(index)"
                      />
                    </UTooltip>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <UButton
            icon="i-lucide-plus"
            label="Add item"
            color="neutral"
            variant="outline"
            @click="addRow"
          />
        </section>

        <!-- Remarks and invoice discount on the left, totals on the right -->
        <div class="grid md:grid-cols-2 gap-6">
          <div class="space-y-4">
            <!-- Plain label: a UFormField would give both grouped controls the same id. -->
            <div>
              <label
                for="discount-value"
                class="block text-sm font-medium text-default mb-1"
              >Discount</label>
              <UFieldGroup class="w-full max-w-xs">
                <USelect
                  id="discount-type"
                  v-model="state.discountType"
                  :items="[...discountTypes]"
                  aria-label="Discount type"
                  class="w-32"
                />
                <UInputNumber
                  id="discount-value"
                  v-model="state.discountValue"
                  :min="0"
                  :increment="false"
                  :decrement="false"
                  placeholder="0"
                  class="flex-1"
                />
              </UFieldGroup>
            </div>
            <UFormField
              label="Remarks"
              name="remarks"
            >
              <UTextarea
                v-model="state.remarks"
                :rows="3"
                autoresize
                placeholder="Shown on the printed invoice"
                class="w-full"
              />
            </UFormField>
          </div>

          <dl class="text-sm space-y-2 md:justify-self-end md:w-80">
            <div class="flex justify-between">
              <dt class="text-muted">
                Subtotal
              </dt>
              <dd class="tabular-nums">
                {{ formatCurrency(totals.subtotal, 'NPR') }}
              </dd>
            </div>
            <div
              v-if="totals.discount > 0"
              class="flex justify-between"
            >
              <dt class="text-muted">
                Discount
              </dt>
              <dd class="tabular-nums">
                −{{ formatCurrency(totals.discount, 'NPR') }}
              </dd>
            </div>
            <template v-if="showTax">
              <div class="flex justify-between">
                <dt class="text-muted">
                  Taxable amount
                </dt>
                <dd class="tabular-nums">
                  {{ formatCurrency(totals.taxable, 'NPR') }}
                </dd>
              </div>
              <div
                v-if="totals.nonTaxable > 0"
                class="flex justify-between"
              >
                <dt class="text-muted">
                  Non-taxable amount
                </dt>
                <dd class="tabular-nums">
                  {{ formatCurrency(totals.nonTaxable, 'NPR') }}
                </dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-muted">
                  VAT (13%)
                </dt>
                <dd class="tabular-nums">
                  {{ formatCurrency(totals.vat, 'NPR') }}
                </dd>
              </div>
            </template>
            <div class="flex justify-between border-t border-default pt-2 font-semibold text-highlighted">
              <dt>Total</dt>
              <dd class="tabular-nums">
                {{ formatCurrency(totals.total, 'NPR') }}
              </dd>
            </div>
          </dl>
        </div>

        <div class="flex items-center gap-2">
          <UTooltip
            text="Issue invoice"
            :kbds="['meta', 'enter']"
          >
            <UButton
              type="submit"
              :label="saving === 'issue' ? 'Issuing...' : 'Issue invoice'"
              :loading="saving === 'issue'"
              :disabled="!!saving"
            />
          </UTooltip>
          <UButton
            :label="saving === 'draft' ? 'Saving...' : 'Save draft'"
            color="neutral"
            variant="outline"
            :loading="saving === 'draft'"
            :disabled="!!saving"
            @click="saveDraft"
          />
          <UButton
            to="/examples"
            label="Cancel"
            color="neutral"
            variant="ghost"
            :disabled="!!saving"
          />
        </div>
      </UForm>

      <UModal
        v-model:open="partyOpen"
        title="New party"
      >
        <template #body>
          <UForm
            id="new-party-form"
            :schema="partySchema"
            :state="partyState"
            class="space-y-4"
            @submit="createParty"
          >
            <UFormField
              label="Name"
              name="name"
              required
            >
              <UInput
                v-model="partyState.name"
                autofocus
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Address"
              name="address"
            >
              <UInput
                v-model="partyState.address"
                class="w-full"
              />
            </UFormField>
            <div class="grid sm:grid-cols-2 gap-4">
              <UFormField
                label="Contact number"
                name="contact"
              >
                <UInput
                  v-model="partyState.contact"
                  type="tel"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Email"
                name="email"
              >
                <UInput
                  v-model="partyState.email"
                  type="email"
                  class="w-full"
                />
              </UFormField>
            </div>
            <UFormField
              label="Tax identification number"
              name="taxId"
              help="PAN or VAT number"
            >
              <UInput
                v-model="partyState.taxId"
                inputmode="numeric"
                class="w-full"
              />
            </UFormField>
          </UForm>
        </template>
        <template #footer>
          <div class="flex justify-end gap-2 w-full">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="partyOpen = false"
            />
            <UButton
              type="submit"
              form="new-party-form"
              label="Create party"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
