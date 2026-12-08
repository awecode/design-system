<script setup lang="ts">
import type { DropdownMenuItem, FormSubmitEvent } from '@nuxt/ui'
import { getLocalTimeZone, today, type CalendarDate } from '@internationalized/date'
import { z } from 'zod'
import { invoiceAmounts, invoiceProducts, invoiceStateColors, lineAmount, receiptMethods, VAT_RATE } from '~/composables/useExampleInvoices'

definePageMeta({ layout: 'dashboard' })

const route = useRoute()
const toast = useToast()
const { invoices } = useExampleInvoices()

const id = route.params.id as string
const invoice = computed(() => invoices.value.find(i => i.id === id))
if (!invoice.value) {
  throw createError({ statusCode: 404, statusMessage: `Invoice ${id} not found`, fatal: true })
}

usePageSeo({
  title: `${id} example`,
  description: 'Read-only invoice that prints cleanly, with payments, balance due, void with a reason, and duplicate.'
})

const amounts = computed(() => invoiceAmounts(invoice.value!))
const { money, toDisplay, fromDisplay, formatOptions, locale } = useExampleCurrency()
const productLabel = (value?: string) => invoiceProducts.find(p => p.value === value)?.label ?? value

// Seller details printed on every invoice.
const seller = { name: 'Acme Store', address: 'Durbar Marg, Kathmandu', pan: '601234567' }

// Drafts become invoices only when issued; until then they print as "Draft invoice".
// An issued invoice cannot be edited or deleted, so issuing asks first.
const issueOpen = ref(false)
function issue() {
  issueOpen.value = true
}
function confirmIssue() {
  issueOpen.value = false
  invoice.value!.status = 'Issued'
  toast.add({ title: `${id} issued`, color: 'success', icon: 'i-lucide-check-circle' })
}

// Record payment: the amount defaults to what is still due and cannot exceed it.
// It is entered in the business currency and stored in US dollars like every amount here.
const paymentOpen = ref(false)
const paymentSchema = computed(() => z.object({
  amount: z.number({ error: 'Enter the amount received' })
    .positive(`Amount must be more than ${money(0)}`)
    .max(toDisplay(amounts.value.due), `Amount cannot be more than the amount due (${money(amounts.value.due)})`),
  date: z.custom<CalendarDate>(value => !!value, 'Pick the payment date'),
  method: z.enum(receiptMethods)
}))
type PaymentSchema = z.output<typeof paymentSchema.value>
const paymentState = shallowReactive<{ amount?: number, date?: CalendarDate, method: typeof receiptMethods[number] }>({ method: 'Cash' })

function openPayment() {
  Object.assign(paymentState, { amount: toDisplay(amounts.value.due), date: today(getLocalTimeZone()), method: 'Cash' })
  paymentOpen.value = true
}

// "Record payment" in the invoices list opens this page with ?action=record-payment.
onMounted(() => {
  if (route.query.action === 'record-payment' && invoice.value?.status === 'Issued' && amounts.value.due > 0) openPayment()
})

function recordPayment(event: FormSubmitEvent<PaymentSchema>) {
  // Paying the whole balance stores the exact amount due, so no fraction of a cent is left over.
  const amount = event.data.amount === toDisplay(amounts.value.due) ? amounts.value.due : fromDisplay(event.data.amount)
  invoice.value!.payments.push({ amount, date: event.data.date.toString(), method: event.data.method })
  paymentOpen.value = false
  toast.add({
    title: 'Payment recorded',
    description: amounts.value.due ? `${money(amounts.value.due)} still due.` : `${id} is fully paid.`,
    color: 'success',
    icon: 'i-lucide-check-circle'
  })
}

// Void: an issued invoice is a legal record, so it is never deleted and voiding has no undo.
// That is why this asks for confirmation and a reason, unlike other destructive actions.
const voidOpen = ref(false)
const voidSchema = z.object({ reason: z.string().trim().min(1, 'Enter why this invoice is being voided') })
const voidState = reactive({ reason: '' })

function openVoid() {
  voidState.reason = ''
  voidOpen.value = true
}

function voidInvoice(event: FormSubmitEvent<z.output<typeof voidSchema>>) {
  invoice.value!.status = 'Void'
  invoice.value!.voidReason = event.data.reason
  voidOpen.value = false
  toast.add({ title: `${id} voided`, icon: 'i-lucide-ban' })
}

const moreActions = computed<DropdownMenuItem[][]>(() => [
  // Phones have no room for buttons in the top bar, so the main action and Print are here instead.
  [
    ...(invoice.value?.status === 'Draft' ? [{ label: 'Issue invoice', icon: 'i-lucide-send', class: 'sm:hidden', onSelect: issue }] : []),
    ...(invoice.value?.status === 'Issued' && amounts.value.due > 0 ? [{ label: 'Record payment', icon: 'i-lucide-banknote', class: 'sm:hidden', onSelect: openPayment }] : []),
    { label: 'Print', icon: 'i-lucide-printer', kbds: ['meta', 'p'], class: 'sm:hidden', onSelect: print }
  ],
  [{ label: 'Duplicate', icon: 'i-lucide-copy', to: `/examples/invoices/new?from=${id}` }],
  ...(invoice.value?.status === 'Issued' ? [[{ label: 'Void invoice', icon: 'i-lucide-ban', color: 'error' as const, onSelect: openVoid }]] : [])
])

// Printing outputs only the invoice document (see [data-print-area] in main.css).
function print() {
  window.print()
}
</script>

<template>
  <UDashboardPanel
    id="invoice-detail"
    role="main"
  >
    <template #header>
      <!-- The breadcrumb is navigation, so the title is a plain div. The page's h1 is in the body. -->
      <UDashboardNavbar :as="{ title: 'div' }">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #title>
          <UBreadcrumb :items="[{ label: 'Invoices', to: '/examples/invoices' }, { label: id }]" />
        </template>
        <!-- Status right after the title, and the one main action on the right, so both show on arrival.
             Phones keep only the status and the "…" menu here, and every action moves into the menu. -->
        <template #trailing>
          <UBadge
            v-if="invoice"
            :label="amounts.state"
            :color="invoiceStateColors[amounts.state]"
            variant="subtle"
            class="ms-1.5"
          />
        </template>
        <template #right>
          <UTooltip
            text="Print"
            :kbds="['meta', 'p']"
          >
            <!-- Tablets: icon only. Phones: in the "…" menu. -->
            <UButton
              icon="i-lucide-printer"
              aria-label="Print"
              color="neutral"
              variant="outline"
              class="max-sm:hidden"
              @click="print"
            >
              <span class="hidden md:inline">Print</span>
            </UButton>
          </UTooltip>
          <UButton
            v-if="invoice?.status === 'Draft'"
            icon="i-lucide-send"
            aria-label="Issue invoice"
            class="max-sm:hidden"
            @click="issue"
          >
            <span class="hidden md:inline">Issue invoice</span>
          </UButton>
          <UButton
            v-else-if="invoice?.status === 'Issued' && amounts.due > 0"
            icon="i-lucide-banknote"
            aria-label="Record payment"
            class="max-sm:hidden"
            @click="openPayment"
          >
            <span class="hidden md:inline">Record payment</span>
          </UButton>
          <!-- The "…" menu goes last: it holds whatever did not fit before it. -->
          <UDropdownMenu
            :items="moreActions"
            :content="{ align: 'end' }"
          >
            <UButton
              icon="i-lucide-ellipsis"
              aria-label="More actions"
              color="neutral"
              variant="ghost"
            />
          </UDropdownMenu>
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div
        v-if="invoice"
        class="grid xl:grid-cols-[minmax(0,1fr)_18rem] gap-8 w-full max-w-6xl"
      >
        <!-- The top bar already shows the invoice number, so the heading is for screen readers only. -->
        <h1 class="sr-only">
          Invoice {{ id }}
        </h1>
        <!-- The document: what the customer receives and what Print outputs. -->
        <article
          data-print-area
          class="rounded-lg border border-default p-6 sm:p-10 space-y-8 min-w-0"
          aria-label="Invoice document"
        >
          <div
            v-if="invoice.status === 'Void'"
            class="rounded-md border border-error px-4 py-3 text-sm text-error"
          >
            <p class="font-semibold uppercase tracking-wide">
              Void
            </p>
            <p>{{ invoice.voidReason }}</p>
          </div>

          <header class="flex flex-wrap justify-between gap-6">
            <div class="text-sm">
              <p class="text-base font-semibold text-highlighted">
                {{ seller.name }}
              </p>
              <p class="text-muted">
                {{ seller.address }}
              </p>
              <p class="text-muted">
                PAN {{ seller.pan }}
              </p>
            </div>
            <div class="sm:text-right">
              <h2 class="text-xl font-semibold text-highlighted">
                {{ invoice.status === 'Draft' ? 'Draft invoice' : 'Tax invoice' }}
              </h2>
              <dl class="mt-2 grid grid-cols-[auto_auto] sm:justify-end gap-x-4 gap-y-1 text-sm">
                <dt class="text-muted">
                  Invoice no.
                </dt>
                <dd class="tabular-nums">
                  {{ invoice.status === 'Draft' ? 'Not issued' : invoice.id }}
                </dd>
                <dt class="text-muted">
                  Date
                </dt>
                <dd>{{ formatDate(invoice.date) }}</dd>
                <dt class="text-muted">
                  Payment method
                </dt>
                <dd>{{ invoice.paymentMethod }}</dd>
              </dl>
            </div>
          </header>

          <div class="text-sm">
            <p class="text-muted">
              Bill to
            </p>
            <p class="mt-1 font-medium text-highlighted">
              {{ invoice.partyName }}
            </p>
            <p
              v-if="invoice.address"
              class="text-muted"
            >
              {{ invoice.address }}
            </p>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full min-w-xl text-sm">
              <thead>
                <tr class="border-b border-default text-left text-muted">
                  <th class="font-medium py-2 pe-3 w-8">
                    #
                  </th>
                  <th class="font-medium py-2 pe-3">
                    Item
                  </th>
                  <th class="font-medium py-2 pe-3 text-right">
                    Qty
                  </th>
                  <th class="font-medium py-2 pe-3 text-right">
                    Rate
                  </th>
                  <th class="font-medium py-2 pe-3 text-right">
                    Disc.
                  </th>
                  <th class="font-medium py-2 text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, index) in invoice.rows"
                  :key="row.key"
                  class="border-b border-default align-top"
                >
                  <td class="py-2 pe-3 text-muted tabular-nums">
                    {{ index + 1 }}
                  </td>
                  <td class="py-2 pe-3">
                    <p class="text-highlighted">
                      {{ productLabel(row.item) }}
                    </p>
                    <p
                      v-if="row.description || row.tax === 'None'"
                      class="text-xs text-muted"
                    >
                      {{ [row.description, row.tax === 'None' ? 'No VAT' : ''].filter(Boolean).join(' · ') }}
                    </p>
                  </td>
                  <td class="py-2 pe-3 text-right tabular-nums whitespace-nowrap">
                    {{ row.quantity }} {{ row.unit }}
                  </td>
                  <td class="py-2 pe-3 text-right tabular-nums whitespace-nowrap">
                    {{ money(row.rate ?? 0) }}
                  </td>
                  <td class="py-2 pe-3 text-right tabular-nums">
                    {{ row.discount ? `${row.discount}%` : '' }}
                  </td>
                  <td class="py-2 text-right tabular-nums whitespace-nowrap">
                    {{ money(lineAmount(row)) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <dl class="ms-auto w-full max-w-xs grid grid-cols-2 gap-y-1.5 text-sm tabular-nums">
            <dt class="text-muted">
              Subtotal
            </dt>
            <dd class="text-right">
              {{ money(amounts.subtotal) }}
            </dd>
            <template v-if="amounts.discount">
              <dt class="text-muted">
                Discount
              </dt>
              <dd class="text-right">
                -{{ money(amounts.discount) }}
              </dd>
            </template>
            <dt class="text-muted">
              Taxable amount
            </dt>
            <dd class="text-right">
              {{ money(amounts.taxable) }}
            </dd>
            <template v-if="amounts.nonTaxable">
              <dt class="text-muted">
                Non-taxable amount
              </dt>
              <dd class="text-right">
                {{ money(amounts.nonTaxable) }}
              </dd>
            </template>
            <dt class="text-muted">
              VAT {{ VAT_RATE * 100 }}%
            </dt>
            <dd class="text-right">
              {{ money(amounts.vat) }}
            </dd>
            <dt class="pt-2 border-t border-default font-semibold text-highlighted">
              Total
            </dt>
            <dd class="pt-2 border-t border-default text-right font-semibold text-highlighted">
              {{ money(amounts.total) }}
            </dd>
            <template v-if="amounts.paid">
              <dt class="text-muted">
                Paid
              </dt>
              <dd class="text-right">
                -{{ money(amounts.paid) }}
              </dd>
              <dt class="font-medium text-highlighted">
                Balance due
              </dt>
              <dd class="text-right font-medium text-highlighted">
                {{ money(amounts.due) }}
              </dd>
            </template>
          </dl>

          <div
            v-if="invoice.remarks"
            class="text-sm"
          >
            <p class="text-muted">
              Remarks
            </p>
            <p class="mt-1 whitespace-pre-line">
              {{ invoice.remarks }}
            </p>
          </div>

          <p class="text-xs text-muted">
            This is a computer-generated invoice.
          </p>
        </article>

        <aside
          aria-label="Payment summary"
          class="space-y-6"
        >
          <div class="space-y-3">
            <dl class="grid grid-cols-2 gap-y-1.5 text-sm tabular-nums">
              <dt class="text-muted">
                Total
              </dt>
              <dd class="text-right">
                {{ money(amounts.total) }}
              </dd>
              <dt class="text-muted">
                Paid
              </dt>
              <dd class="text-right">
                {{ money(amounts.paid) }}
              </dd>
              <dt class="font-medium text-highlighted">
                Balance due
              </dt>
              <dd class="text-right font-medium text-highlighted">
                {{ invoice.status === 'Void' ? money(0) : money(amounts.due) }}
              </dd>
            </dl>
            <!-- Also in the top bar: here it sits next to the balance it pays. -->
            <UButton
              v-if="invoice.status === 'Draft'"
              label="Issue invoice"
              icon="i-lucide-send"
              block
              @click="issue"
            />
            <UButton
              v-else-if="invoice.status === 'Issued' && amounts.due > 0"
              label="Record payment"
              icon="i-lucide-banknote"
              block
              @click="openPayment"
            />
          </div>

          <template v-if="invoice.payments.length">
            <USeparator />
            <div>
              <h2 class="text-sm font-medium text-highlighted mb-3">
                Payments
              </h2>
              <ul class="space-y-2 text-sm">
                <li
                  v-for="(payment, index) in invoice.payments"
                  :key="index"
                  class="flex justify-between gap-4"
                >
                  <span>
                    {{ formatDate(payment.date) }}
                    <span class="text-muted">· {{ payment.method }}</span>
                  </span>
                  <span class="tabular-nums">{{ money(payment.amount) }}</span>
                </li>
              </ul>
            </div>
          </template>
        </aside>
      </div>

      <UModal
        v-model:open="paymentOpen"
        :title="`Record payment for ${id}`"
        :description="`${money(amounts.due)} is due.`"
      >
        <template #body>
          <UForm
            id="payment-form"
            novalidate
            :schema="paymentSchema"
            :state="paymentState"
            class="space-y-4"
            @submit="recordPayment"
          >
            <UFormField
              label="Amount received"
              name="amount"
              required
            >
              <UInputNumber
                v-model="paymentState.amount"
                aria-required="true"
                :min="0"
                :step="0.01"
                :increment="false"
                :decrement="false"
                :format-options="formatOptions"
                :locale="locale"
                autofocus
                class="w-full"
              />
            </UFormField>
            <div class="grid sm:grid-cols-2 gap-4">
              <UFormField
                label="Date"
                name="date"
                required
              >
                <DatePicker
                  v-model="paymentState.date"
                  required
                />
              </UFormField>
              <UFormField
                label="Payment method"
                name="method"
                required
              >
                <USelect
                  v-model="paymentState.method"
                  required
                  :items="[...receiptMethods]"
                  class="w-full"
                />
              </UFormField>
            </div>
          </UForm>
        </template>
        <template #footer>
          <div class="flex justify-end gap-2 w-full">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="paymentOpen = false"
            />
            <UButton
              type="submit"
              form="payment-form"
              label="Record payment"
            />
          </div>
        </template>
      </UModal>

      <UModal
        v-model:open="issueOpen"
        :title="`Issue ${id}?`"
        description="Once issued, it cannot be edited or deleted, only voided."
      >
        <template #footer>
          <div class="flex justify-end gap-2 w-full">
            <UButton
              label="Keep as draft"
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
        v-model:open="voidOpen"
        :title="`Void ${id}?`"
        description="The invoice stays on record marked as void and cannot be paid or changed. This cannot be undone."
      >
        <template #body>
          <!-- Money received can't disappear with the invoice: payments are refunded first. -->
          <UAlert
            v-if="amounts.paid"
            color="warning"
            variant="subtle"
            icon="i-lucide-triangle-alert"
            title="This invoice has payments"
            :description="`Refund the ${money(amounts.paid)} received before voiding it.`"
          />
          <UForm
            v-else
            id="void-form"
            novalidate
            :schema="voidSchema"
            :state="voidState"
            @submit="voidInvoice"
          >
            <UFormField
              label="Reason"
              name="reason"
              required
            >
              <UTextarea
                v-model="voidState.reason"
                aria-required="true"
                :rows="2"
                autoresize
                autofocus
                placeholder="For example: issued to the wrong party"
                class="w-full"
              />
            </UFormField>
          </UForm>
        </template>
        <template #footer>
          <div class="flex justify-end gap-2 w-full">
            <UButton
              label="Keep invoice"
              color="neutral"
              variant="ghost"
              @click="voidOpen = false"
            />
            <UButton
              type="submit"
              form="void-form"
              label="Void invoice"
              color="error"
              :disabled="amounts.paid > 0"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
