<script setup lang="ts">
import type { Form, FormError, FormSubmitEvent } from '@nuxt/ui'
import { getLocalTimeZone, today, type CalendarDate } from '@internationalized/date'
import { z } from 'zod'
import {
  calculateInvoice,
  discountTypes,
  invoiceParties,
  invoiceProducts,
  lineAmount,
  invoicePaymentMethods,
  productUnits,
  rowTaxes,
  type InvoiceRow
} from '~/composables/useExampleInvoices'

definePageMeta({ layout: 'dashboard' })
usePageSeo({
  title: 'New invoice example',
  description: 'Invoice with editable line items, VAT, invoice discount, live totals, and draft or issue actions.'
})

const toast = useToast()
const route = useRoute()
const { invoices, create } = useExampleInvoices()
// Rates and amounts in this form are in the business currency. Saving stores them in US dollars.
const { symbol, locale, toDisplay, fromDisplay, formatDisplay } = useExampleCurrency()

// Duplicate: /examples/invoices/new?from=INV-0025 starts from that invoice's party and lines.
const source = invoices.value.find(i => i.id === route.query.from)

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
  discount: z.number().min(0, 'Discount cannot be negative').max(100, 'Discount cannot be more than 100%').optional()
}).superRefine((row, ctx) => {
  if (!row.item) ctx.addIssue({ code: 'custom', path: ['item'], message: 'Select an item' })
  if (row.quantity === undefined) ctx.addIssue({ code: 'custom', path: ['quantity'], message: 'Enter a quantity' })
  else if (row.quantity <= 0) ctx.addIssue({ code: 'custom', path: ['quantity'], message: 'Quantity must be more than 0' })
  if (row.rate === undefined) ctx.addIssue({ code: 'custom', path: ['rate'], message: 'Enter a rate' })
  else if (row.rate < 0) ctx.addIssue({ code: 'custom', path: ['rate'], message: 'Rate cannot be negative' })
})

const schema = z.object({
  party: z.string({ error: 'Select a party' }).min(1, 'Select a party'),
  address: z.string().optional(),
  date: z.custom<CalendarDate>(value => !!value, 'Pick the invoice date'),
  paymentMethod: z.enum(invoicePaymentMethods),
  discountType: z.enum(discountTypes),
  discountValue: z.number().min(0, 'Discount cannot be negative').optional(),
  rows: z.array(rowSchema).min(1, 'Add at least one item'),
  remarks: z.string().max(500, 'Remarks must be 500 characters or fewer').optional()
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
    party: source ? invoiceParties.find(p => p.label === source.partyName)?.value : undefined as string | undefined,
    address: source?.address ?? '',
    date: today(getLocalTimeZone()) as CalendarDate | undefined,
    paymentMethod: source?.paymentMethod ?? 'Pay later' as typeof invoicePaymentMethods[number],
    discountType: source?.discountType ?? 'Percent' as typeof discountTypes[number],
    discountValue: (source?.discountType === 'Amount' && source.discountValue !== undefined ? toDisplay(source.discountValue) : source?.discountValue) as number | undefined,
    rows: reactive(source ? source.rows.map(r => ({ ...r, rate: r.rate === undefined ? undefined : toDisplay(r.rate), key: nextRowKey++ })) : [emptyRow()]) as InvoiceRow[],
    remarks: source?.remarks ?? ''
  }
}

const form = useTemplateRef<Form<typeof schema>>('form')
const state = shallowReactive(initialState())

// Unsaved changes: compare against the state the form opened with.
const snapshot = ref(JSON.stringify(state))
const isDirty = computed(() => JSON.stringify(state) !== snapshot.value)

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
  row.rate = toDisplay(product.rate)
  row.tax = product.tax
  row.quantity ??= 1
}

// Items sold in packs, such as rice by the sack, let you pick the unit. The rate follows it.
function onUnitChange(row: InvoiceRow, unit: string) {
  row.unit = unit
  const rate = productUnits(row.item).find(u => u.value === unit)?.rate
  row.rate = rate === undefined ? undefined : toDisplay(rate)
}

// New party popup. Fields follow Awecount's party form.
const partySchema = z.object({
  name: z.string().trim().min(1, 'Enter the party name'),
  address: z.string().optional(),
  contact: z.string().optional(),
  email: z.union([z.email('Enter an email address like name@example.com'), z.literal('')]).optional(),
  // Spaces and dashes are removed before the check, as on the settings page.
  taxId: z.string().transform(value => value.replace(/[\s-]/g, '')).pipe(z.string().regex(/^\d{9}$/, 'PAN is 9 digits').or(z.literal(''))).optional()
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

// Focus follows the change: a new row's item select, or after a removal, the remove
// button now in that place (the item select when only one row is left).
function focusRow(label: string) {
  nextTick(() => document.querySelector<HTMLElement>(`[aria-label="${label}"]`)?.focus())
}

function addRow() {
  state.rows.push(emptyRow())
  focusRow(`Item ${state.rows.length}`)
}

function removeRow(index: number) {
  state.rows.splice(index, 1)
  const next = Math.min(index, state.rows.length - 1) + 1
  focusRow(state.rows.length > 1 ? `Remove item ${next}` : `Item ${next}`)
}

const totals = computed(() => calculateInvoice(state.rows, state.discountType, state.discountValue))

// Two ways to save: issue (primary) or keep as a draft.
const saving = ref<'issue' | 'draft'>()
let saveMode: 'issue' | 'draft' = 'issue'

function saveDraft() {
  saveMode = 'draft'
  form.value?.submit()
}

// An issued invoice cannot be edited or deleted, so issuing asks first. Drafts save at once.
const issueOpen = ref(false)
let pending: FormSubmitEvent<Schema> | undefined
function onSubmit(event: FormSubmitEvent<Schema>) {
  if (saveMode === 'draft') return save(event)
  pending = event
  issueOpen.value = true
}
function confirmIssue() {
  issueOpen.value = false
  if (pending) save(pending)
}

// Saving opens the new invoice's page.
async function save(event: FormSubmitEvent<Schema>) {
  saving.value = saveMode
  await new Promise(resolve => setTimeout(resolve, 1000))
  const invoice = create({
    status: saveMode === 'issue' ? 'Issued' : 'Draft',
    partyName: parties.value.find(p => p.value === event.data.party)?.label ?? '',
    address: event.data.address,
    date: event.data.date.toString(),
    paymentMethod: event.data.paymentMethod,
    discountType: event.data.discountType,
    discountValue: event.data.discountType === 'Amount' && event.data.discountValue !== undefined ? fromDisplay(event.data.discountValue) : event.data.discountValue,
    rows: state.rows.map(r => ({ ...r, rate: r.rate === undefined ? undefined : fromDisplay(r.rate) })),
    remarks: event.data.remarks
  })
  toast.add({
    title: saveMode === 'issue' ? 'Invoice issued' : 'Draft saved',
    description: `${invoice.id} · ${invoice.partyName} · ${formatDisplay(totals.value.total)}`,
    color: 'success',
    icon: 'i-lucide-check-circle'
  })
  // Saved, so leaving for the new invoice must not ask about unsaved changes.
  snapshot.value = JSON.stringify(state)
  await navigateTo(`/examples/invoices/${invoice.id}`)
}

// A long form: after a failed submit, a summary at the top lists every error and takes focus.
// It follows the live errors, so it shrinks as fields are fixed and goes once all are.
const summaryShown = ref(false)
const summaryRef = useTemplateRef<HTMLElement>('summary')
async function onError() {
  saveMode = 'issue'
  summaryShown.value = true
  // UForm re-enables its fields only after @error returns, so focus on the next task.
  await new Promise(resolve => setTimeout(resolve))
  summaryRef.value?.focus()
}
// Line item messages repeat on every row, so the summary says which item.
const errors = computed(() => form.value?.getErrors() ?? [])
function summaryMessage(error: FormError) {
  const row = error.name?.match(/^rows\.(\d+)\./)?.[1]
  return row === undefined ? error.message : `Item ${Number(row) + 1}: ${error.message}`
}
function goToField(id: string) {
  const field = document.getElementById(id)
  field?.scrollIntoView({ block: 'center' })
  field?.focus({ preventScroll: true })
}

// ⌘↵ issues the invoice from any field, per the "Keyboard first" guideline.
// WCAG 3.3.4 is met: the form is validated first, then a dialog asks before issuing.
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
  <UDashboardPanel
    id="invoice-form"
    role="main"
  >
    <template #header>
      <!-- The breadcrumb is navigation, so the title is a plain div. The page's h1 is in the body. -->
      <UDashboardNavbar :as="{ title: 'div' }">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #title>
          <UBreadcrumb :items="[{ label: 'Invoices', to: '/examples/invoices' }, { label: 'New invoice' }]" />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <!-- The top bar already shows the page name, so the heading is for screen readers only. -->
      <h1 class="sr-only">
        New invoice
      </h1>
      <!-- Wider than other forms (max-w-3xl): the line items table needs the room. -->
      <UForm
        ref="form"
        novalidate
        :schema="schema"
        :state="state"
        :validate-on="['change', 'input']"
        class="w-full max-w-5xl space-y-6"
        @submit="onSubmit"
        @error="onError"
      >
        <div
          v-if="summaryShown && errors.length"
          ref="summary"
          tabindex="-1"
          class="outline-none"
        >
          <UAlert
            color="error"
            variant="subtle"
            icon="i-lucide-circle-alert"
            :title="`Fix ${pluralize(errors.length, 'error', 'errors')} to save the invoice`"
          >
            <template #description>
              <ul class="mt-1 space-y-1">
                <li
                  v-for="error in errors"
                  :key="error.id ?? error.name"
                >
                  <a
                    v-if="error.id"
                    :href="`#${error.id}`"
                    class="underline underline-offset-2"
                    @click.prevent="goToField(error.id)"
                  >{{ summaryMessage(error) }}</a>
                  <span v-else>{{ summaryMessage(error) }}</span>
                </li>
              </ul>
            </template>
          </UAlert>
        </div>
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
                aria-required="true"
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
            <DatePicker
              v-model="state.date"
              required
            />
          </UFormField>
          <UFormField
            label="Payment method"
            name="paymentMethod"
            required
          >
            <USelect
              v-model="state.paymentMethod"
              required
              :items="[...invoicePaymentMethods]"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Address"
            name="address"
            hint="Optional"
            class="sm:col-span-2"
          >
            <UInput
              v-model="state.address"
              class="w-full"
            />
          </UFormField>
        </div>

        <!-- Line items -->
        <!-- Not wrapped in a UFormField: it would give every input inside the same id.
             The required columns copy the field label asterisk. -->
        <section aria-labelledby="items-heading">
          <h2
            id="items-heading"
            class="text-sm font-medium text-highlighted mb-2"
          >
            Items
          </h2>
          <div class="overflow-x-auto -mx-1 px-1 mb-3">
            <table class="w-full min-w-3xl text-sm">
              <thead>
                <tr class="text-left text-muted">
                  <th class="font-medium pb-2 pe-2">
                    <span class="after:content-['*'] after:ms-0.5 after:text-error">Item</span>
                  </th>
                  <th class="font-medium pb-2 pe-2 w-40">
                    <span class="after:content-['*'] after:ms-0.5 after:text-error">Qty</span>
                  </th>
                  <th class="font-medium pb-2 pe-2 w-36">
                    <span class="after:content-['*'] after:ms-0.5 after:text-error">Rate ({{ symbol }})</span>
                  </th>
                  <th class="font-medium pb-2 pe-2 w-24">
                    Disc. %
                  </th>
                  <th
                    class="font-medium pb-2 pe-2 w-32"
                  >
                    <span class="after:content-['*'] after:ms-0.5 after:text-error">Tax</span>
                  </th>
                  <th class="font-medium pb-2 pe-2 w-32 text-right">
                    Amount
                  </th>
                  <th class="pb-2 w-10">
                    <span class="sr-only">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                <!-- Each item takes two rows: its fields, then a full-width description, as on the printed invoice. -->
                <template
                  v-for="(row, index) in state.rows"
                  :key="row.key"
                >
                  <tr class="group/item align-top">
                    <td class="pt-3 group-first/item:pt-0 pb-1 pe-2">
                      <UFormField :name="`rows.${index}.item`">
                        <USelectMenu
                          v-model="row.item"
                          :items="invoiceProducts"
                          value-key="value"
                          placeholder="Select an item"
                          aria-required="true"
                          :aria-label="`Item ${index + 1}`"
                          class="w-full"
                          @update:model-value="value => onItemChange(row, value as string)"
                        />
                      </UFormField>
                    </td>
                    <td class="pt-3 group-first/item:pt-0 pb-1 pe-2">
                      <UFormField :name="`rows.${index}.quantity`">
                        <UFieldGroup class="w-full">
                          <UInputNumber
                            v-model="row.quantity"
                            :min="0"
                            :increment="false"
                            :decrement="false"
                            aria-required="true"
                            :aria-label="row.unit ? `Quantity for item ${index + 1} in ${row.unit}` : `Quantity for item ${index + 1}`"
                            class="w-full"
                          />
                          <USelect
                            v-if="productUnits(row.item).length > 1"
                            :model-value="row.unit"
                            :items="productUnits(row.item)"
                            :aria-label="`Unit for item ${index + 1}`"
                            :content="{ align: 'end' }"
                            :ui="{ content: 'min-w-36' }"
                            class="shrink-0"
                            @update:model-value="onUnitChange(row, $event as string)"
                          />
                          <UBadge
                            v-else-if="row.unit"
                            :label="row.unit"
                            color="neutral"
                            variant="outline"
                            size="lg"
                          />
                        </UFieldGroup>
                      </UFormField>
                    </td>
                    <td class="pt-3 group-first/item:pt-0 pb-1 pe-2">
                      <UFormField :name="`rows.${index}.rate`">
                        <UInputNumber
                          v-model="row.rate"
                          :min="0"
                          :increment="false"
                          :decrement="false"
                          :format-options="{ minimumFractionDigits: 2, maximumFractionDigits: 2 }"
                          :locale="locale"
                          aria-required="true"
                          :aria-label="`Rate for item ${index + 1}`"
                          class="w-full"
                        />
                      </UFormField>
                    </td>
                    <td class="pt-3 group-first/item:pt-0 pb-1 pe-2">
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
                      class="pt-3 group-first/item:pt-0 pb-1 pe-2"
                    >
                      <USelect
                        v-model="row.tax"
                        :items="[...rowTaxes]"
                        required
                        :aria-label="`Tax for item ${index + 1}`"
                        class="w-full"
                      />
                    </td>
                    <td class="pt-4.5 group-first/item:pt-1.5 pb-1 pe-2 text-right tabular-nums text-highlighted">
                      {{ formatDisplay(lineAmount(row)) }}
                    </td>
                    <td class="pt-3 group-first/item:pt-0 pb-1">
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
                  <tr :class="{ 'border-b border-muted': index < state.rows.length - 1 }">
                    <td
                      colspan="6"
                      class="pb-3 pe-2"
                    >
                      <UTextarea
                        v-model="row.description"
                        placeholder="Add a description"
                        :aria-label="`Description for item ${index + 1}`"
                        :rows="1"
                        autoresize
                        variant="ghost"
                        size="sm"
                        class="w-full"
                      />
                    </td>
                    <td />
                  </tr>
                </template>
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
              <div class="flex items-center justify-between gap-1 text-sm mb-1">
                <label
                  for="discount-value"
                  class="font-medium text-default"
                >Discount</label>
                <span class="text-muted">Optional</span>
              </div>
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
                  :locale="locale"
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
              hint="Optional"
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
                {{ formatDisplay(totals.subtotal) }}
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
                −{{ formatDisplay(totals.discount) }}
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted">
                Taxable amount
              </dt>
              <dd class="tabular-nums">
                {{ formatDisplay(totals.taxable) }}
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
                {{ formatDisplay(totals.nonTaxable) }}
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted">
                VAT (13%)
              </dt>
              <dd class="tabular-nums">
                {{ formatDisplay(totals.vat) }}
              </dd>
            </div>
            <div class="flex justify-between border-t border-default pt-2 font-semibold text-highlighted">
              <dt>Total</dt>
              <dd class="tabular-nums">
                {{ formatDisplay(totals.total) }}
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
              :label="saving === 'issue' ? 'Issuing…' : 'Issue invoice'"
              :loading="saving === 'issue'"
              :disabled="!!saving"
            />
          </UTooltip>
          <UButton
            :label="saving === 'draft' ? 'Saving…' : 'Save draft'"
            color="neutral"
            variant="outline"
            :loading="saving === 'draft'"
            :disabled="!!saving"
            @click="saveDraft"
          />
          <UButton
            :to="source ? `/examples/invoices/${source.id}` : '/examples/invoices'"
            label="Cancel"
            color="neutral"
            variant="ghost"
            :disabled="!!saving"
          />
        </div>
      </UForm>

      <UModal
        v-model:open="issueOpen"
        title="Issue this invoice?"
        description="Once issued, it cannot be edited or deleted, only voided."
      >
        <template #footer>
          <div class="flex justify-end gap-2 w-full">
            <UButton
              label="Keep editing"
              color="neutral"
              variant="ghost"
              @click="issueOpen = false"
            />
            <UButton
              label="Issue invoice"
              icon="i-lucide-send"
              @click="confirmIssue"
            />
          </div>
        </template>
      </UModal>

      <UModal
        v-model:open="partyOpen"
        title="New party"
      >
        <template #body>
          <!-- Autofill is off: these are another business's details, so the browser shouldn't offer the user's own. -->
          <UForm
            id="new-party-form"
            novalidate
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
                aria-required="true"
                autofocus
                autocomplete="off"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Address"
              name="address"
              hint="Optional"
            >
              <UInput
                v-model="partyState.address"
                autocomplete="off"
                class="w-full"
              />
            </UFormField>
            <div class="grid sm:grid-cols-2 gap-4">
              <UFormField
                label="Contact number"
                name="contact"
                hint="Optional"
              >
                <UInput
                  v-model="partyState.contact"
                  type="tel"
                  autocomplete="off"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Email"
                name="email"
                hint="Optional"
              >
                <UInput
                  v-model="partyState.email"
                  type="email"
                  autocomplete="off"
                  class="w-full"
                />
              </UFormField>
            </div>
            <UFormField
              label="Tax identification number"
              name="taxId"
              hint="Optional"
              :ui="{ labelWrapper: 'justify-start gap-2' }"
              help="PAN or VAT number"
            >
              <UInput
                v-model="partyState.taxId"
                inputmode="numeric"
                autocomplete="off"
                class="w-full sm:w-40 tabular-nums"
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

      <ExamplesUnsavedChangesModal :dirty="isDirty" />
    </template>
  </UDashboardPanel>
</template>
