<script setup lang="ts">
import type { FormError } from '@nuxt/ui'

const isDeleteModalOpen = ref(false)
const isArchived = ref(false)
const signUpState = reactive({ agreed: false })
const isSigningUp = ref(false)
const toast = useToast()
const undoToast = useUndoToast()
const demoRangePreset = ref<DateRangePreset>('last-30-days')
const demoRange = ref<{ start: string, end: string }>()
const demoToday = new Date().toISOString().slice(0, 10)
const demoPeople = [
  { name: 'Sita Sharma', email: 'sita@example.com', role: 'Admin' },
  { name: 'Ram Thapa', email: 'ram@example.com', role: 'Member' }
]

function archiveProject() {
  isArchived.value = true
  undoToast.add({ title: 'Project archived', icon: 'i-lucide-archive' }, () => {
    isArchived.value = false
  })
}

// Submit stays enabled. A failed submit shows the error and focuses the field.
const validateSignUp = (state: typeof signUpState): FormError[] =>
  state.agreed ? [] : [{ name: 'agreed', message: 'Agree to the terms to sign up' }]

const handleSignUp = () => {
  if (isSigningUp.value) return
  isSigningUp.value = true
  setTimeout(() => {
    isSigningUp.value = false
    signUpState.agreed = false
    toast.add({
      title: 'Account created',
      description: 'You have signed up.',
      color: 'success',
      icon: 'i-lucide-check-circle'
    })
  }, 2000)
}
</script>

<template>
  <div class="space-y-16">
    <!-- 2. Display & Navigation Patterns -->
    <section>
      <GuidelinesHeading
        :level="2"
        title="Display & navigation patterns"
      />
      <div class="space-y-10">
        <GuidelinesRule title="Modals vs. slideovers">
          <p class="mb-4">
            Use a modal for a quick confirmation or a simple input, such as renaming something. Use a slideover for a longer task tied to the page, such as viewing or editing one record, when keeping the list in view helps people keep their place. Both block the page behind them, so the task must make sense on its own. Use a page for a long or multi-step task. In a multi-step task, going back keeps everything entered. If a change to an earlier step would throw away later work, ask first. Never open a dialog from inside a dialog, and open dialogs only in response to something the person did.
          </p>
          <div class="flex flex-wrap gap-2">
            <UModal
              title="Rename project"
              description="A quick input that blocks the page until it is done."
            >
              <UButton
                label="Rename project"
                color="neutral"
                variant="outline"
              />
              <template #body>
                <p>
                  Modal content goes here. Use it for quick confirmations or simple inputs.
                </p>
              </template>
            </UModal>

            <USlideover
              title="Order details"
              description="A detail view that keeps the list visible behind it."
            >
              <UButton
                label="View order details"
                color="neutral"
                variant="outline"
              />
              <template #body>
                <p>
                  Slideover content goes here. Use it for a record's details or a longer form.
                </p>
              </template>
            </USlideover>
          </div>
        </GuidelinesRule>

        <GuidelinesRule title="Pagination vs. infinite scroll">
          <p>
            Implement traditional pagination for data tables where users need to skip to specific pages or reference exact locations. Reserve infinite scroll for feed-like interfaces or continuous discovery streams where exact positioning is irrelevant. Show 20 rows per page by default. Keep a list's page, search, filters and sort in the URL, so Back from a record returns to the same place and a shared link shows the same list. Update the URL in place as they change, so typing a search does not add a Back step per letter. Previous and next on a record walk the list it was opened from.
          </p>
        </GuidelinesRule>

        <GuidelinesRule title="Expand / collapse components">
          <p class="mb-3">
            For elements that toggle states, use the down chevron when it is collapsed, and the up chevron when it is expanded.
          </p>
          <UAccordion
            :items="[{ label: 'Toggle details', content: 'Here is the expanded content demonstrating the automatic chevron toggle.' }]"
            size="sm"
            color="neutral"
            variant="outline"
          />
        </GuidelinesRule>

        <GuidelinesRule title="Text truncation">
          <p>
            When long text has to fit a small space, such as a table cell or a small card, cut it to one line with an ellipsis. The full text must still be reachable without hovering: on the record's own page, in its preview, or by wrapping where there is room. A tooltip with the full text is a convenience for mouse users, never the only way to read it, because keyboard and touch users cannot open a tooltip on plain text. Wrap text to the next line in detail views and longer prose.
          </p>
        </GuidelinesRule>

        <GuidelinesRule title="Tables">
          <ul class="space-y-2 list-disc pl-5">
            <li><strong>Sorting.</strong> Let people sort by the columns they scan or compare, such as date, name and amount, and sort the whole list, not just the page on screen. State the default sort. A sorted column's header says its direction in words for screen readers ("Total, sorted descending"), not only with an arrow.</li>
            <li><strong>Numbers.</strong> Right-align numbers and their headers, with tabular figures, so digits line up.</li>
            <li><strong>Filters.</strong> Applied filters stay visible, each with its own remove button, plus a <strong>Clear filters</strong> button. On small screens, filters may move behind a <strong>Filters</strong> button. Then show each active filter below it as a chip with its own remove button, not just a count. Filters that apply as they change hide the results behind the panel, so its close button gives the count, such as <strong>Show 24 orders</strong>, or says <strong>No matching orders</strong>.</li>
            <li><strong>Views and filters.</strong> Use tabs for saved views, such as All, To-do and Completed. Use selects for attributes, such as status or payment.</li>
            <li><strong>Row actions.</strong> Show one or two common actions in the row. Put the rest in the row's "…" menu. A menu never holds a single action: show that action as a button instead.</li>
            <li><strong>Empty cells.</strong> Leave a cell blank when the value does not apply, such as the balance due on a draft. Use 0 only for a real zero, and use a word when the absence means something, such as "Not issued".</li>
            <li><strong>Optional columns.</strong> A table with many optional columns may offer a <strong>Columns</strong> menu that says how many are hidden.</li>
            <li><strong>Long tables.</strong> When a table can be taller than the screen, keep its header in view.</li>
            <li><strong>Wide tables.</strong> When a table scrolls sideways, keep the first column (the one that names the row) in place.</li>
          </ul>
        </GuidelinesRule>

        <GuidelinesRule title="First column links to the record">
          <div class="space-y-3 mb-4 max-w-prose">
            <p>
              The first column of a list shows what people call the record, and links to it. Use a name or number people recognize and say out loud: a person's full name in a user list, a product's name, or a document number such as <code class="bg-muted/20 px-1 py-0.5 rounded">INV-0004</code>. Use a machine identifier (a database ID or UUID) only when the record has nothing friendlier.
            </p>
            <p>
              Style that cell as a link: medium weight, primary color, underlined on hover. Link only this cell, not the whole row, so text in other cells stays selectable and other cells can hold their own actions.
            </p>
          </div>
          <UTable
            :data="demoPeople"
            :columns="[{ accessorKey: 'name', header: 'Name' }, { accessorKey: 'email', header: 'Email' }, { accessorKey: 'role', header: 'Role' }]"
          >
            <template #name-cell="{ row }">
              <ULink
                to="#"
                raw
                class="font-medium text-link hover:underline"
                @click.prevent
              >
                {{ row.original.name }}
              </ULink>
            </template>
          </UTable>
        </GuidelinesRule>

        <GuidelinesRule title="Carousels">
          <p class="mb-4">
            Prefer the peek style: make each slide narrower than the carousel (<code class="bg-muted/20 px-1 py-0.5 rounded">:ui="{ item: 'basis-4/5' }"</code> (80% of the width) with <code class="bg-muted/20 px-1 py-0.5 rounded">align="start"</code>) so part of the next slide is always visible. The cut-off slide tells users there is more to the side, which matters most when arrows and dots are small, hidden on touch devices, or left out entirely. Use full-width slides only when each slide must be seen whole, such as a single hero image.
          </p>
          <UCarousel
            v-slot="{ item }"
            :items="[1, 2, 3, 4, 5]"
            :ui="{ item: 'basis-4/5 sm:basis-2/5' }"
            align="start"
          >
            <div class="h-28 rounded-lg bg-elevated flex items-center justify-center text-muted tabular-nums">
              Slide {{ item }}
            </div>
          </UCarousel>
        </GuidelinesRule>

        <GuidelinesRule title="Date range filters">
          <div class="space-y-3 mb-4 max-w-prose">
            <p>
              Every date range filter offers the same presets, in groups: <strong>Custom…</strong> first, so it is always in view; <strong>All time</strong>; <strong>Today</strong> and <strong>Yesterday</strong>; <strong>Last 7 days</strong>, <strong>Last 30 days</strong>, <strong>Last 90 days</strong> and <strong>Last 12 months</strong>; <strong>This week</strong>, <strong>This month</strong> and <strong>This year</strong>. Within a group, put the presets users pick most often first, and leave out presets that do not fit the data (no Today for monthly figures). Default to the most common choice, usually Last 30 days, and keep the choice in the URL. Put the filter at the right of the top bar when it is the page's only filter, and with the other filters in the toolbar when there are more.
            </p>
            <ul class="list-disc ps-5 space-y-1">
              <li><strong>Last N</strong> ranges are rolling and include today. <strong>Last 12 months</strong> is the current month so far plus the 11 whole months before it, so monthly charts show whole months.</li>
              <li><strong>This</strong> ranges run from the start of the week, month or year to today. Weeks start on Sunday.</li>
              <li><strong>Custom…</strong> opens a range calendar right away. Limit it to dates that have data, and never the future.</li>
              <li>Compare like with like, and say what is compared: a rolling range with the same number of days right before it ("vs previous 30 days"), a This range with the same span so far of the period before ("vs same days last month"), and Today with yesterday up to the same time. All time has nothing to compare with, so show where the data starts instead.</li>
              <li>Charts use hours for a single day, days for up to about three months, and months beyond that. Mark the bucket that is still in progress (a dashed line, "to date") so it does not read as a drop.</li>
            </ul>
          </div>
          <DateRangeFilter
            v-model="demoRangePreset"
            v-model:range="demoRange"
            :max="demoToday"
          />
        </GuidelinesRule>
      </div>
    </section>

    <!-- 3. Forms & Actions -->
    <section>
      <GuidelinesHeading
        :level="2"
        title="Forms & actions"
      />
      <div class="space-y-10">
        <GuidelinesRule title="Autofocus">
          <p>
            Use the HTML <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">autofocus</code> attribute on the first field when a modal or slideover opens, and on single-task pages such as sign-in or a create or edit form. On other pages, leave focus at the start of the page so people hear the title and reach the skip link first. Never autofocus a destructive button.
          </p>
        </GuidelinesRule>

        <GuidelinesRule title="Required and optional fields">
          <ul class="space-y-2 list-disc pl-5">
            <li>Mark every required field with an asterisk after its label, including selects and radios that start with a value. The asterisk means the field cannot be left empty. It is only visual, so also mark the control itself as required, so screen readers say so. Keep the browser's own validation bubbles off, so only our messages show.</li>
            <li>It is recommended to mark optional fields with a quiet "Optional" hint on the right of the label. On settings rows, where the label sits beside the field, and above short fields, put it right after the label instead, so it stays next to the label it belongs to.</li>
            <li>In a grid of inputs under column headers, such as invoice line items, mark the column header.</li>
          </ul>
        </GuidelinesRule>

        <GuidelinesRule title="Form layout">
          <ul class="space-y-2 list-disc pl-5">
            <li>One column by default. Put fields side by side only when they describe one thing, are related, or are similar, such as order status and payment status, or contact number and email.</li>
            <li>Labels go above fields. Settings pages are the exception: label on the left, field on the right.</li>
            <li>Make each field about as wide as its expected answer. For example, a PAN field is narrower than an address.</li>
            <li>Preselect only a value that is right for most entries. Otherwise start empty and require a choice.</li>
            <li>A placeholder can hold an example or a light hint. Never use it as the label, for anything people need to answer correctly, or for text that looks like a value, such as "$0.00". People may think the field is already filled in and skip it.</li>
            <li>Button labels are a verb and an object, such as "Create order" or "Send invitation", not "OK" or "Submit". </li>
            <li>Button order depends on where the buttons are. On a page, they sit at the left under the form: the main button first, then secondary buttons, then Cancel. In a dialog, they sit at the right: the safe choice first, such as Cancel or Keep invoice, and the main button last.</li>
          </ul>
        </GuidelinesRule>

        <GuidelinesRule title="Error messages">
          <ul class="space-y-2 list-disc pl-5">
            <li>Check a field when the person leaves it, clear the error as soon as it's fixed, and check everything again on submit.</li>
            <li>Start with what to do and name the field: "Enter the business name", "Select a party".</li>
            <li>Show the expected format instead of saying "valid": "Enter an email address like name@example.com".</li>
            <li>For a length limit, say the limit is allowed: "Notes must be 500 characters or fewer", not "under 500 characters".</li>
            <li>Do not use "invalid", "required", "please" or "sorry".</li>
            <li>On long forms, also show a summary at the top on submit, and move focus to it. List each error as a link to its field, and say which row an error in a repeated row belongs to.</li>
          </ul>
        </GuidelinesRule>

        <GuidelinesRule title="Form submissions">
          <ul class="space-y-2 list-disc pl-5 mb-4">
            <li>Keep submit buttons enabled while there are errors. On submit, show every error next to its field and move focus to the first field with an error, in page order. A disabled button cannot say why it is disabled, and fields not touched yet show no error. Disable it only while saving, or on a settings group with nothing changed yet.</li>
            <li>While saving, disable the button, show a spinner and change the label, such as “Saving…”.</li>
            <li>Leaving a form with unsaved changes asks first, both for links inside the app and for closing the tab. Saving clears the changes, so moving to the saved record does not ask.</li>
          </ul>
          <UForm
            :state="signUpState"
            :validate="validateSignUp"
            :validate-on="['change']"
            class="flex flex-col gap-4 p-4 border border-dashed border-default rounded-lg bg-background/50"
            @submit="handleSignUp"
            @error="focusFirstError"
          >
            <UFormField name="agreed">
              <UCheckbox
                v-model="signUpState.agreed"
                label="I agree to the terms"
              />
            </UFormField>
            <div>
              <UButton
                type="submit"
                :loading="isSigningUp"
                :label="isSigningUp ? 'Signing up…' : 'Sign up'"
              />
            </div>
          </UForm>
        </GuidelinesRule>

        <GuidelinesRule title="Destructive actions">
          <p class="mb-3">
            Do not interrupt people for actions they can take back. Match the safeguard to what can be lost:
          </p>
          <ul class="space-y-2 list-disc pl-5 mb-4">
            <li><strong>Can be undone</strong> (archive, delete with a way to restore): act at once and show a toast with <strong>Undo</strong> that stays until it is dismissed, however many items it affects. The change is saved at once, and Undo sends a second request that reverses it.</li>
            <li><strong>Permanent, one item or a few:</strong> confirm in a dialog that names the item and says what happens ("Delete draft INV-0004? This cannot be undone."). The buttons name the outcome, such as <strong>Delete draft</strong> and <strong>Keep draft</strong>, not OK and Cancel. Creating a legal or financial record that cannot be undone, such as issuing an invoice, also needs this dialog: "Issue INV-0026? Once issued, it cannot be edited or deleted, only voided." Other new records do not.</li>
            <li><strong>Permanent and wide-reaching</strong> (a company, a fiscal year, all data): ask people to type the item's name before the delete button works.</li>
            <li><strong>Sends something</strong> (an email to a customer, a message to a team): Undo cannot take back what was sent, so say what will be sent before the change happens, for example in a confirmation dialog.</li>
            <li><strong>Legal or financial records</strong> (issued invoices, posted entries): never delete. Void or reverse them with a required reason, and keep the record visible as voided.</li>
          </ul>
          <p class="mb-4">
            Destructive buttons use the <code class="bg-muted/20 px-1 py-0.5 rounded">error</code> color and must never be the default focused element.
          </p>
          <div class="flex flex-wrap gap-2">
            <UButton
              :label="isArchived ? 'Archived' : 'Archive project'"
              icon="i-lucide-archive"
              color="neutral"
              variant="outline"
              :disabled="isArchived"
              @click="archiveProject"
            />
            <UModal
              v-model:open="isDeleteModalOpen"
              title="Delete draft INV-0004?"
              description="The draft and its line items will be deleted. This cannot be undone."
            >
              <UButton
                label="Delete draft"
                color="error"
                variant="outline"
                icon="i-lucide-trash-2"
              />
              <template #footer>
                <div class="flex justify-end gap-2 w-full">
                  <UButton
                    label="Keep draft"
                    color="neutral"
                    variant="ghost"
                    @click="isDeleteModalOpen = false"
                  />
                  <UButton
                    label="Delete draft"
                    color="error"
                    @click="isDeleteModalOpen = false"
                  />
                </div>
              </template>
            </UModal>
          </div>
        </GuidelinesRule>

        <GuidelinesRule title="Saving settings">
          <ul class="space-y-2 list-disc pl-5">
            <li><strong>Fields that belong together save together.</strong> A group such as the business details is one form with one <strong>Save changes</strong> button at the top right of the group, including any selects inside it. The button stays disabled until something changes.</li>
            <li><strong>A control that stands alone saves at once.</strong> A notification switch or a member's role applies as soon as it changes and shows a short toast. Add <strong>Undo</strong> to the toast when the change is hard to reverse by hand, such as a role change or removing someone. A switch needs no Undo: flipping it back is the undo.</li>
            <li>Split settings into sections, each on its own route, and link them in the toolbar below the page title.</li>
          </ul>
          <div class="rounded-md border border-default p-4 mt-4">
            <UButton
              to="/examples/settings"
              label="See it in the settings example"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-arrow-right"
            />
          </div>
        </GuidelinesRule>

        <GuidelinesRule title="Inputs">
          <ul class="space-y-2 list-disc pl-5">
            <li>Do not limit length with <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">maxlength</code>. It silently cuts off pasted text, so a wrong value is saved without a warning. Check the length on submit and say what is expected, such as "PAN is 9 digits".</li>
            <li>For long text with a limit, show a count only from 75% of the limit: "125 characters remaining", then "23 characters too many" next to the error. Never stop typing at the limit, and read the count to screen readers only when typing pauses.</li>
            <li>Accept the spaces and dashes people type or paste in numbers and codes, and remove them before checking.</li>
            <li>For numbers that are not amounts, such as PAN or phone numbers, use a text field with <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">inputmode="numeric"</code> so phones show the number keypad.</li>
            <li>Hide increase and decrease arrows on amounts.</li>
            <li><strong>Units and currency go in the label</strong>, such as "Rate (Rs)" or "Disc. %", and also as a prefix or suffix inside the field when there is one. That way the unit is still visible when a screen reader reads the label, or when the field is empty.</li>
            <li><strong>Turn on autofill for the person's own details</strong> with <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">autocomplete</code> (name, email, phone). Turn it off with <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">autocomplete="off"</code> when entering someone else's details, such as a customer on an order. Otherwise the browser fills in your own name.</li>
            <li><strong>Date fields:</strong> always accept typing, in ISO format. A calendar is a helper beside the field, for dates close to today such as an invoice or payment date. Leave it out for dates people already know, such as a date of birth.</li>
          </ul>
        </GuidelinesRule>
      </div>
    </section>
  </div>
</template>
