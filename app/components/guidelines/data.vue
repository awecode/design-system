<script setup>
import { ref } from 'vue'

// Search & Debounce example state
const searchQuery = ref('')
const isSearching = ref(false)
let searchTimeout = null

const handleSearchInput = () => {
  // Clear the timeout on every keystroke
  if (searchTimeout) clearTimeout(searchTimeout)

  // Set the 300ms debounce timeout
  searchTimeout = setTimeout(async () => {
    // Only show loading indicator once the debounce delay has passed
    isSearching.value = true

    // Simulate a server query slow enough to need a spinner (over 1 second)
    await new Promise(resolve => setTimeout(resolve, 2000))

    isSearching.value = false
  }, 300)
}

// Action Feedback example state
const isActionLoading = ref(false)

const simulateAction = async () => {
  isActionLoading.value = true
  await new Promise(resolve => setTimeout(resolve, 1500))
  isActionLoading.value = false
}

// Asynchronous Modal example state
const isAsyncModalOpen = ref(false)
const isModalDataLoading = ref(true)

const openAsyncModal = () => {
  // UModal automatically handles the open state when the trigger is clicked.
  // We just need to reset and handle the data loading state here.
  isModalDataLoading.value = true
  // Simulate network request for modal content
  setTimeout(() => {
    isModalDataLoading.value = false
  }, 2000)
}
</script>

<template>
  <!-- Data Loading & Processing -->
  <section class="space-y-6">
    <div>
      <h3 class="text-xl font-bold mb-4 pb-2">
        Data loading & processing
      </h3>
      <p class="text-sm text-muted max-w-4xl mb-2">
        Match the feedback to how long the wait usually is on a slow connection, not on your own machine:
      </p>
      <ul class="text-sm text-muted max-w-4xl list-disc ps-5 space-y-1">
        <li><strong>Under about 1 second:</strong> no indicator. The result itself is the feedback, and a spinner would only flash.</li>
        <li><strong>1 to 10 seconds:</strong> show where the work is happening, with a skeleton for a first load or a spinner in the busy area.</li>
        <li><strong>Over 10 seconds:</strong> show how far along it is (percent done or steps) and offer a way to cancel.</li>
      </ul>
    </div>

    <div class="grid md:grid-cols-2 gap-6">
      <!-- SWR & Caching -->
      <UCard
        class="flex flex-col"
      >
        <h4 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-database-zap"
            class="text-muted size-5"
          />
          Optimistic updates & cached data
        </h4>
        <p class="text-sm text-muted mb-2 flex-grow">
          When a change almost always succeeds, such as a toggle, a rename or a status change, show it at once and save in the background. If the save fails, put the old value back, say what was not saved ("Could not turn on email alerts"), and offer <strong>Retry</strong> in the toast. Like Undo, a toast with Retry stays until it is dismissed.
        </p>
        <p class="text-sm text-muted mb-0">
          Keep data people see on many pages, such as assignees and tags, in a local cache. Show the cached copy at once and refresh it quietly in the background.
        </p>
      </UCard>

      <!-- Skeleton & Initial Load -->
      <UCard
        class="flex flex-col"
      >
        <h4 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-loader"
            class="text-muted size-5"
          />
          Skeletons & initial load states
        </h4>
        <p class="text-sm text-muted mb-4 flex-grow">
          Show skeletons shaped like the content while a page or panel loads its data for the first time. <strong>Never display an empty "No Data" state while a request is still pending</strong>, as this confuses users and creates visual jarring when data finally populates.
        </p>
        <div class="border-t border-default pt-4 flex flex-col gap-3">
          <div class="flex items-center gap-4">
            <USkeleton class="h-10 w-10 rounded-full" />
            <div class="space-y-2 flex-grow">
              <USkeleton class="h-4 w-3/4" />
              <USkeleton class="h-4 w-1/2" />
            </div>
          </div>
        </div>
      </UCard>

      <!-- Action Feedback -->
      <UCard
        class="flex flex-col"
      >
        <h4 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-mouse-pointer-click"
            class="text-muted size-5"
          />
          Action feedback
        </h4>
        <p class="text-sm text-muted mb-4 flex-grow">
          Show the <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">loading</code> state on the button that started a request, straight away, so it cannot be clicked twice. During this state, disable alternative actions (like cancel buttons) to prevent interrupted or orphaned requests. Jobs over 10 seconds are the exception: keep a way to cancel, and show progress.
        </p>
        <div class="border-t border-default pt-4 flex gap-3">
          <UButton
            label="Save changes"
            :loading="isActionLoading"
            @click="simulateAction"
          />
          <UButton
            label="Cancel"
            color="neutral"
            variant="ghost"
            :disabled="isActionLoading"
          />
        </div>
      </UCard>

      <!-- Asynchronous Modals -->
      <UCard
        class="flex flex-col"
      >
        <h4 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-app-window"
            class="text-muted size-5"
          />
          Asynchronous modals
        </h4>
        <p class="text-sm text-muted mb-4 flex-grow">
          Always render modals and slide-overs immediately upon user interaction. If the component requires remote data, display internal loading states (such as skeletons) within the modal instead of delaying its appearance. Delaying the render causes unresponsive UI feedback and confuses users.
        </p>
        <div class="border-t border-default pt-4">
          <UModal v-model:open="isAsyncModalOpen">
            <!-- The trigger button goes in the default slot -->
            <UButton
              label="View details"
              color="neutral"
              variant="outline"
              @click="openAsyncModal"
            />

            <!-- The modal body goes in the #content slot -->
            <template #content>
              <UCard :ui="{ ring: '', divide: 'divide-y divide-default' }">
                <template #header>
                  <div class="flex items-center justify-between">
                    <h3 class="font-bold">
                      Record details
                    </h3>
                    <UButton
                      color="neutral"
                      variant="ghost"
                      icon="i-lucide-x"
                      aria-label="Close"
                      class="-my-1"
                      @click="isAsyncModalOpen = false"
                    />
                  </div>
                </template>

                <!-- Internal Loading State -->
                <div
                  v-if="isModalDataLoading"
                  class="space-y-3 py-2"
                >
                  <USkeleton class="h-4 w-full" />
                  <USkeleton class="h-4 w-5/6" />
                  <USkeleton class="h-4 w-4/6" />
                </div>

                <!-- Loaded Content -->
                <div
                  v-else
                  class="text-sm py-2"
                >
                  <p>Here is the dynamically loaded data for this specific record. The modal opened instantly, providing immediate feedback before the data arrived.</p>
                </div>
              </UCard>
            </template>
          </UModal>
        </div>
      </UCard>

      <!-- Debouncing -->
      <UCard
        class="col-span-1 md:col-span-2 flex flex-col"
      >
        <h4 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-keyboard"
            class="text-muted size-5"
          />
          Search & input debouncing
        </h4>
        <p class="text-sm text-muted mb-4 flex-grow">
          Enforce a <strong>300ms debounce</strong> delay on all text inputs that trigger server-side queries. This standardizes API performance across the application, prevents race conditions, and ensures the UI remains responsive while the user is actively typing. Show a spinner in the field only while a slow query runs after the debounce, never during the debounce itself. When the results are filtered on the page, show none.
        </p>
        <div class="border-t border-default pt-4">
          <UInput
            v-model="searchQuery"
            icon="i-lucide-search"
            placeholder="Search records…"
            :loading="isSearching"
            class="w-full max-w-sm"
            @input="handleSearchInput"
          />
        </div>
      </UCard>

      <!-- Bulk Actions -->
      <UCard
        class="col-span-1 md:col-span-2 flex flex-col"
      >
        <h4 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-list-checks"
            class="text-muted size-5"
          />
          Bulk actions
        </h4>
        <p class="text-sm text-muted mb-4">
          Lists that support actions on many records show a checkbox on every row, using the table's built-in row selection. When anything is selected, a floating bar appears at the bottom of the list with the count and the available actions.
        </p>
        <ul class="text-sm text-muted space-y-2 list-disc pl-5 mb-4">
          <li>The header checkbox selects the current page only. The bar then offers <strong>Select all N</strong> to extend the selection to every record matching the current filters.</li>
          <li>Shift-click selects a range. <kbd class="font-mono text-xs">X</kbd> toggles the hovered row and <kbd class="font-mono text-xs">Esc</kbd> clears the selection.</li>
          <li>Keep the selection across pages, but drop records that leave the results (filtered out or deleted).</li>
          <li>Apply actions immediately and offer <strong>Undo</strong> in the toast instead of a confirmation dialog, since putting each record back by hand is hard. Confirm in a dialog only when the action cannot be undone. Skip records that already have the chosen value so the toast count is accurate.</li>
          <li>Reserve space below the list while the bar is visible so it never covers the pagination. On small screens, show actions as icons with accessible labels, and shorten <strong>Select all N</strong> to <strong>All N</strong> rather than hiding it.</li>
        </ul>
        <div class="border-t border-default pt-4">
          <UButton
            to="/examples/orders"
            label="See it in the orders list"
            color="neutral"
            variant="outline"
            trailing-icon="i-lucide-arrow-right"
          />
        </div>
      </UCard>

      <UCard class="md:col-span-2">
        <h4 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-chart-line"
            class="text-muted size-5"
          />
          Dashboards
        </h4>
        <ul class="text-sm text-muted space-y-2 list-disc pl-5">
          <li><strong>Color follows good or bad, not up or down.</strong> A rise in sales is green, but a rise in refunds or overdue invoices is red.</li>
          <li><strong>Prefer line and bar charts.</strong> Avoid pie, donut and gauge charts, because people compare lengths far more accurately than angles or areas.</li>
          <li><strong>Every chart has a table view</strong> with a caption, and the chart image itself is hidden from screen readers, which read the table instead.</li>
          <li><strong>Show what a trend is compared with.</strong> Draw the previous period as a muted second line, name both lines in a legend, and add the previous period to the table view.</li>
          <li><strong>Never show a percent change from zero.</strong> Say the earlier period had none instead.</li>
          <li><strong>Point to the next step.</strong> A list such as "Overdue invoices" links to the matching filtered list.</li>
          <li>If a chart tends to slow the request, load it lazily and/or on its own.</li>
        </ul>
      </UCard>
    </div>
  </section>
</template>
