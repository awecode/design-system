# Examples

Working pages built with the guidelines. Each lists its source files, copied from the design system repository into `source/`. Read the files of the example closest to the task before building a similar page, and keep its patterns.

Every example also uses the app shell and shared helpers: `source/app/layouts/dashboard.vue`, `source/app/components/examples/UserMenu.vue`, `source/app/composables/useExampleSearch.ts`, `source/app/composables/usePageCommands.ts`, `source/app/composables/useSingleKeyShortcuts.ts`, `source/app/composables/useExampleCurrency.ts`, `source/app/composables/useTheme.ts`, `source/app/composables/usePageSeo.ts`, `source/app/plugins/theme.client.ts`, `source/app/utils/format.ts`, `source/app/app.config.ts`, `source/app/assets/css/main.css`.

Besides Nuxt UI, the examples import: `@unovis/ts`, `@unovis/vue`, `@vueuse/core`, `zod`. Sample data lives in the `useExample*` composables; replace it with the app's own data.

## Dashboard overview

Invoice totals for a chosen period with changes, a trend chart with a table view, and lists that need attention.

Live: https://awecode.com/design-system/examples/overview

- `source/app/pages/examples/overview.vue`
- `source/app/components/DateRangeFilter.vue`
- `source/app/utils/dateRange.ts`

## Data table

Orders list with search, status filter, pagination, row actions, loading and empty states.

Live: https://awecode.com/design-system/examples/orders

- `source/app/pages/examples/orders/index.vue`
- `source/app/composables/useListQuery.ts`
- `source/app/composables/useSortableHeader.ts`
- `source/app/composables/useExampleOrders.ts`

## Detail page

Order detail with inline status changes, delete with undo, previous and next navigation, and a dated fulfillment timeline.

Live: https://awecode.com/design-system/examples/orders/ORD-1048

- `source/app/pages/examples/orders/[id]/index.vue`
- `source/app/composables/useUndoToast.ts`

## Create / edit form

Order form with validation, split save button, saving state, and an unsaved-changes warning.

Live: https://awecode.com/design-system/examples/orders/new

- `source/app/pages/examples/orders/new.vue`
- `source/app/pages/examples/orders/[id]/edit.vue`
- `source/app/components/examples/OrderForm.vue`
- `source/app/components/examples/UnsavedChangesModal.vue`
- `source/app/composables/useCharacterCount.ts`
- `source/app/utils/focusFirstError.ts`

## Invoice list

Invoices with status tabs, search, sortable amounts, and links to each invoice and the invoice form.

Live: https://awecode.com/design-system/examples/invoices

- `source/app/pages/examples/invoices/index.vue`

## Invoice form

Invoice with editable line items, VAT, invoice discount, live totals, and draft or issue actions.

Live: https://awecode.com/design-system/examples/invoices/new

- `source/app/pages/examples/invoices/new.vue`
- `source/app/composables/useExampleInvoices.ts`
- `source/app/components/DatePicker.vue`

## Invoice

Read-only invoice that prints cleanly, with payments, balance due, void with a reason, and duplicate.

Live: https://awecode.com/design-system/examples/invoices/INV-0025

- `source/app/pages/examples/invoices/[id].vue`

## Settings

Settings in tabs: forms that save together, switches that save at once, and members with roles and invitations.

Live: https://awecode.com/design-system/examples/settings

- `source/app/pages/examples/settings.vue`
- `source/app/pages/examples/settings/index.vue`
- `source/app/pages/examples/settings/invoicing.vue`
- `source/app/pages/examples/settings/members.vue`
- `source/app/pages/examples/settings/notifications.vue`
- `source/app/composables/useExampleSettings.ts`

## Import wizard

Product import in steps: upload a CSV, match columns, fix or skip rows with errors, and download skipped rows.

Live: https://awecode.com/design-system/examples/import

- `source/app/pages/examples/import.vue`
- `source/app/composables/useExampleProductImport.ts`
- `source/app/utils/csv.ts`

## Sign-in pages

Passwordless sign-in and sign-up with an email link or code, Google, Apple, and a password with reset.

Live: https://awecode.com/design-system/examples/auth/sign-in

- `source/app/pages/examples/auth/sign-in.vue`
- `source/app/pages/examples/auth/forgot-password.vue`
- `source/app/pages/examples/auth/reset-password.vue`
- `source/app/layouts/auth.vue`

## Error pages

Full-page 404, 403, 500, offline, and maintenance states that say what happened and what to do next.

Live: https://awecode.com/design-system/examples/errors/404

- `source/app/pages/examples/errors/[type].vue`

## Kitchen sink

Nuxt UI components with our theme on one page: actions, forms, navigation, tables, overlays, and feedback.

Live: https://awecode.com/design-system/kitchen-sink

- `source/app/pages/kitchen-sink.vue`
