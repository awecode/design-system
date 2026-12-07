<script setup lang="ts">
import type { StepperItem, TableColumn, TabsItem } from '@nuxt/ui'
import {
  autoMatch,
  MAX_ROWS,
  parseRate,
  parseVat,
  productFields,
  sampleHeaders,
  sampleRows,
  templateRows,
  validateRows,
  type ProductField,
  type ProductRow
} from '~/composables/useExampleProductImport'

definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'Import wizard example' })

// Steps: 0 upload, 1 match columns, 2 review, 3 done. The stepper takes the step's index.
const step = ref(0)
const steps = computed<StepperItem[]>(() => [
  { title: 'Upload', icon: 'i-lucide-upload' },
  { title: 'Match columns', icon: 'i-lucide-columns-3' },
  { title: 'Review', icon: 'i-lucide-list-checks' },
  { title: 'Done', icon: 'i-lucide-check' }
].map((item, index) => ({ ...item, disabled: index > step.value || step.value === 3 })))

// 1. Upload. A demo: the chosen file is never read, any choice loads the sample.
const file = ref<File | null>(null)
const fileName = ref('')
const headers = ref<string[]>([])
const dataRows = ref<string[][]>([])

watch(file, (value) => {
  if (value) loadSample(value.name)
})

function loadSample(name = 'products-sample.csv') {
  fileName.value = name
  headers.value = sampleHeaders
  dataRows.value = sampleRows
  Object.assign(mapping, autoMatch(headers.value))
  step.value = 1
}

// 2. Match columns. -1 means the field is not imported.
const mapping = reactive({} as Record<ProductField, number | undefined>)

const columnItems = computed(() => [
  { value: -1, label: 'Don\'t import' },
  ...headers.value.map((header, index) => ({ value: index, label: header || `Column ${index + 1}` }))
])

function sampleValue(index: number | undefined) {
  if (index === undefined || index < 0) return ''
  return dataRows.value.map(row => row[index]?.trim()).find(Boolean) ?? ''
}

const missingFields = computed(() => productFields.filter(f => f.required && (mapping[f.key] ?? -1) < 0).map(f => f.label))
const unusedColumns = computed(() => headers.value.filter((_, index) => !Object.values(mapping).includes(index)))

// 3. Review. Cells that had an error when review began stay editable, so fixing one doesn't
// turn the field back into text while typing.
const rows = ref<ProductRow[]>([])
const editable = ref(new Set<string>())
const errors = computed(() => validateRows(rows.value))

function startReview() {
  rows.value = dataRows.value.map((row, index) => {
    const values = Object.fromEntries(productFields.map(f => [f.key, (mapping[f.key] ?? -1) < 0 ? '' : (row[mapping[f.key]!] ?? '').trim()]))
    return { line: index + 2, ...values } as ProductRow
  })
  editable.value = new Set([...validateRows(rows.value)].flatMap(([line, rowErrors]) => Object.keys(rowErrors).map(key => `${line}:${key}`)))
  errorLines.value = new Set(errors.value.keys())
  view.value = errors.value.size ? 'errors' : 'all'
  step.value = 2
}

const view = ref<'all' | 'errors'>('all')
const viewTabs = computed<TabsItem[]>(() => [
  { label: 'All rows', value: 'all', count: rows.value.length },
  { label: 'With errors', value: 'errors', count: errors.value.size }
])
// The errors list is a snapshot, so a row stays in place while it is being fixed.
// It refreshes when the tab is opened again.
const errorLines = ref(new Set<number>())
watch(view, (value) => {
  if (value === 'errors') errorLines.value = new Set(errors.value.keys())
})
const visibleRows = computed(() => view.value === 'errors' ? rows.value.filter(r => errorLines.value.has(r.line)) : rows.value)

const columns: TableColumn<ProductRow>[] = [
  { accessorKey: 'line', header: 'Row', meta: { class: { td: 'text-muted tabular-nums w-12' } } },
  ...productFields.map(f => ({ accessorKey: f.key, header: f.label }))
]

const validCount = computed(() => rows.value.length - errors.value.size)

const importing = ref(false)
const skipped = ref<ProductRow[]>([])

async function runImport() {
  importing.value = true
  await new Promise(resolve => setTimeout(resolve, 1200))
  skipped.value = rows.value.filter(r => errors.value.has(r.line))
  importing.value = false
  step.value = 3
}

// 4. Done
function downloadSkipped() {
  downloadCsv('skipped-products.csv', [
    [...productFields.map(f => f.label), 'Error'],
    ...skipped.value.map(row => [
      ...productFields.map(f => row[f.key]),
      Object.values(errors.value.get(row.line) ?? {}).join('; ')
    ])
  ])
}

function startOver() {
  file.value = null
  fileName.value = ''
  rows.value = []
  skipped.value = []
  step.value = 0
}

// Each step replaces the last, so move focus to the new step's heading. Otherwise focus
// falls back to the top of the page and screen reader users lose their place.
const stepHeadingIds = ['upload-title', 'match-title', 'review-title', 'done-title']
watch(step, async (value) => {
  await nextTick()
  document.getElementById(stepHeadingIds[value]!)?.focus()
})

// Leaving after a file is loaded but before importing asks first.
const inProgress = computed(() => step.value === 1 || step.value === 2)

// Previews in the review table: the parsed value the import will use.
function preview(field: ProductField, value: string) {
  if (field === 'rate') {
    const rate = parseRate(value)
    return rate === undefined ? value : formatCurrency(rate, 'NPR')
  }
  if (field === 'vat') return parseVat(value) === false ? 'No' : 'Yes'
  return value
}
</script>

<template>
  <UDashboardPanel
    id="import"
    role="main"
  >
    <template #header>
      <UDashboardNavbar title="Import products">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="w-full max-w-4xl mx-auto flex flex-col gap-8">
        <!-- Nuxt UI 4.6 gives Reka a 0-based step, so Reka's hidden status says "Step 0 of 4".
             Hide it and announce the right step instead. -->
        <UStepper
          v-model="step"
          :items="steps"
          size="sm"
          class="w-full [&>[role=status]]:hidden"
        />
        <p
          role="status"
          class="sr-only"
        >
          Step {{ step + 1 }} of {{ steps.length }}: {{ steps[step]?.title }}
        </p>

        <!-- 1. Upload -->
        <section
          v-if="step === 0"
          aria-labelledby="upload-title"
          class="flex flex-col gap-4"
        >
          <div>
            <h2
              id="upload-title"
              tabindex="-1"
              class="font-semibold text-highlighted outline-none"
            >
              Upload a file
            </h2>
            <p class="text-sm text-muted">
              A CSV with one product per row and column names in the first row. Column names don't have to match ours: you match them in the next step.
              In this demo, any file you choose loads sample data.
            </p>
          </div>

          <UFileUpload
            v-model="file"
            accept=".csv,text/csv"
            icon="i-lucide-file-spreadsheet"
            label="Drop a CSV file here"
            :description="`or click to choose one. Up to ${MAX_ROWS.toLocaleString()} products.`"
            class="w-full min-h-48"
          />

          <div class="flex flex-wrap gap-2">
            <UButton
              label="Download template"
              icon="i-lucide-download"
              color="neutral"
              variant="outline"
              @click="downloadCsv('products-template.csv', templateRows)"
            />
            <UButton
              label="Use the sample file"
              icon="i-lucide-flask-conical"
              color="neutral"
              variant="ghost"
              @click="loadSample()"
            />
          </div>
        </section>

        <!-- 2. Match columns -->
        <section
          v-else-if="step === 1"
          aria-labelledby="match-title"
          class="flex flex-col gap-4"
        >
          <div>
            <h2
              id="match-title"
              tabindex="-1"
              class="font-semibold text-highlighted outline-none"
            >
              Match columns
            </h2>
            <p class="text-sm text-muted">
              Choose the column in {{ fileName }} for each field. Columns with matching names are already chosen.
            </p>
          </div>

          <UPageCard variant="subtle">
            <template
              v-for="(field, index) in productFields"
              :key="field.key"
            >
              <USeparator v-if="index > 0" />
              <UFormField
                :label="field.label"
                :description="field.help"
                :required="field.required"
                class="flex max-sm:flex-col justify-between items-start gap-4"
              >
                <div class="w-full sm:w-72">
                  <USelect
                    :model-value="mapping[field.key] ?? -1"
                    :items="columnItems"
                    class="w-full"
                    @update:model-value="mapping[field.key] = $event"
                  />
                  <p class="text-xs text-muted mt-1 truncate">
                    <template v-if="sampleValue(mapping[field.key])">
                      For example: {{ sampleValue(mapping[field.key]) }}
                    </template>
                    <template v-else-if="(mapping[field.key] ?? -1) >= 0">
                      This column is empty.
                    </template>
                  </p>
                </div>
              </UFormField>
            </template>
          </UPageCard>

          <p
            v-if="unusedColumns.length"
            class="text-sm text-muted"
          >
            Not imported: {{ unusedColumns.join(', ') }}.
          </p>

          <div class="flex flex-wrap items-center gap-3">
            <UButton
              label="Continue"
              trailing-icon="i-lucide-arrow-right"
              :disabled="missingFields.length > 0"
              @click="startReview"
            />
            <UButton
              label="Choose another file"
              color="neutral"
              variant="ghost"
              @click="startOver"
            />
            <p
              v-if="missingFields.length"
              class="text-sm text-muted"
            >
              Choose a column for {{ missingFields.join(', ') }}.
            </p>
          </div>
        </section>

        <!-- 3. Review -->
        <section
          v-else-if="step === 2"
          aria-labelledby="review-title"
          class="flex flex-col gap-4"
        >
          <div>
            <h2
              id="review-title"
              tabindex="-1"
              class="font-semibold text-highlighted outline-none"
            >
              Review
            </h2>
            <p class="text-sm text-muted">
              <template v-if="errors.size">
                {{ pluralize(errors.size, 'row has', 'rows have') }} errors. Fix them here, or import the rest and skip them.
              </template>
              <template v-else>
                All {{ pluralize(rows.length, 'row is', 'rows are') }} ready to import.
              </template>
            </p>
          </div>

          <UTabs
            v-model="view"
            :items="viewTabs"
            :content="false"
            variant="link"
            color="neutral"
            :ui="{ list: 'border-b-0' }"
          >
            <template #trailing="{ item }">
              <span class="text-dimmed tabular-nums">{{ item.count }}</span>
            </template>
          </UTabs>

          <UTable
            :data="visibleRows"
            :columns="columns"
            class="border border-default rounded-lg"
          >
            <template
              v-for="field in productFields"
              :key="field.key"
              #[`${field.key}-cell`]="{ row }"
            >
              <div
                v-if="editable.has(`${row.original.line}:${field.key}`)"
                class="min-w-32"
              >
                <UInput
                  v-model="row.original[field.key]"
                  size="sm"
                  :color="errors.get(row.original.line)?.[field.key] ? 'error' : 'neutral'"
                  :highlight="!!errors.get(row.original.line)?.[field.key]"
                  :aria-label="`${field.label}, row ${row.original.line}`"
                  :aria-invalid="!!errors.get(row.original.line)?.[field.key]"
                  :aria-describedby="errors.get(row.original.line)?.[field.key] ? `error-${row.original.line}-${field.key}` : undefined"
                  class="w-full"
                />
                <p
                  v-if="errors.get(row.original.line)?.[field.key]"
                  :id="`error-${row.original.line}-${field.key}`"
                  class="text-xs text-error mt-1"
                >
                  {{ errors.get(row.original.line)?.[field.key] }}
                </p>
              </div>
              <span
                v-else
                :class="field.key === 'rate' ? 'tabular-nums' : undefined"
              >{{ preview(field.key, row.original[field.key]) }}</span>
            </template>
            <template #empty>
              <UEmpty
                icon="i-lucide-circle-check"
                title="No rows with errors"
                description="Every row is ready to import."
                variant="naked"
                :actions="[{ label: 'Show all rows', color: 'neutral', variant: 'outline', onClick: () => { view = 'all' } }]"
              />
            </template>
          </UTable>

          <div class="flex flex-wrap items-center gap-3">
            <UButton
              :label="importing ? 'Importing...' : `Import ${pluralize(validCount, 'product', 'products')}`"
              :loading="importing"
              :disabled="validCount === 0"
              @click="runImport"
            />
            <UButton
              label="Back"
              color="neutral"
              variant="ghost"
              :disabled="importing"
              @click="step = 1"
            />
            <p
              v-if="errors.size"
              class="text-sm text-muted"
            >
              {{ pluralize(errors.size, 'row', 'rows') }} with errors will be skipped.
            </p>
          </div>
        </section>

        <!-- 4. Done -->
        <section v-else>
          <h2
            id="done-title"
            tabindex="-1"
            class="sr-only"
          >
            Import complete
          </h2>
          <UEmpty
            icon="i-lucide-circle-check"
            :title="`${pluralize(rows.length - skipped.length, 'product', 'products')} imported`"
            :description="skipped.length ? `${pluralize(skipped.length, 'row was', 'rows were')} skipped. Download them with their errors, fix them, and import that file.` : `Everything in ${fileName} was imported.`"
            variant="naked"
            :actions="[
              ...(skipped.length ? [{ label: 'Download skipped rows', icon: 'i-lucide-download', color: 'neutral' as const, variant: 'outline' as const, onClick: downloadSkipped }] : []),
              { label: 'Import another file', icon: 'i-lucide-upload', color: 'neutral' as const, variant: 'ghost' as const, onClick: startOver }
            ]"
          />
        </section>
      </div>

      <ExamplesUnsavedChangesModal :dirty="inProgress" />
    </template>
  </UDashboardPanel>
</template>
