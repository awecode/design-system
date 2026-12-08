<script setup lang="ts">
import type { ButtonProps } from '@nuxt/ui'
import { createReusableTemplate, useClipboard } from '@vueuse/core'

// Demo of full-page error states. Each one says what happened, whether it is the person's fault,
// and what they can do next. The real app would render these from error.vue.
// 404, 403 and 500 keep the app around them so people can carry on. Offline and maintenance
// stand alone, because the app itself can't load.
const bareTypes = ['offline', 'maintenance']
definePageMeta({
  layout: 'dashboard',
  validate: route => ['404', '403', '500', 'offline', 'maintenance'].includes(String(route.params.type)),
  middleware: to => setPageLayout(['offline', 'maintenance'].includes(String(to.params.type)) ? false : 'dashboard')
})

// The same content renders inside the dashboard panel or on a bare page.
const [DefineContent, ReuseContent] = createReusableTemplate()

const route = useRoute()
const router = useRouter()
const toast = useToast()
const { copy } = useClipboard()

const reference = 'ERR-7F3K2'
const retrying = ref(false)
const accessRequested = ref(false)

// `retry` is what Try again says in this demo, where retrying always fails.
const pages = [
  {
    key: '404',
    label: '404',
    title: 'Page not found',
    message: 'This page does not exist, or it was moved or deleted. Search for what you were looking for, or go back to the dashboard.'
  },
  {
    key: '403',
    label: '403',
    title: 'You do not have access to this page',
    message: 'You\'re signed in as gita@example.com, a member. Ask an owner or admin to give you access.'
  },
  {
    key: '500',
    label: '500',
    title: 'Something went wrong',
    message: 'We could not load this page. It is not something you did. Try again in a moment, and if it keeps happening, contact support with the reference below.',
    retry: 'Still not working. We\'ve been notified and are looking into it.'
  },
  {
    key: 'offline',
    label: 'Offline',
    title: 'You\'re offline',
    message: 'Check your Wi-Fi or mobile data, then try again. Anything you already saved is safe.',
    retry: 'Still offline. Check your connection and try again.'
  },
  {
    key: 'maintenance',
    label: 'Maintenance',
    title: 'We\'ll be back soon',
    message: 'Acme Store is down for scheduled maintenance. We expect to be back by 2:00 PM Nepal time. Your data is safe.',
    retry: 'Maintenance is not finished yet. Try again after 2:00 PM.'
  }
]

// Demo: an old link to the unbuilt Customers page. The real app reads route.path.
// The 404 search starts with the last segment's words, so a renamed or deleted record finds its neighbours.
const missingPath = '/examples/customers/olivia-martin'
const searchTerm = ref(missingPath.split('/').filter(Boolean).pop()!.replace(/[-_+]+/g, ' '))
const { groups } = useExampleSearch()

// The route's validate guarantees a match.
const page = computed(() => pages.find(p => p.key === route.params.type)!)
// The page root wraps both shapes. On the dashboard it is "contents", so the panel sits in the layout as if unwrapped.
const bare = computed(() => bareTypes.includes(page.value.key))

usePageSeo({
  title: () => `${page.value.title} example`,
  description: 'Full-page 404, 403, 500, offline, and maintenance states that say what happened and what to do next.'
})

async function retry() {
  retrying.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  retrying.value = false
  toast.add({ title: page.value.retry, color: 'neutral', icon: 'i-lucide-info' })
}

async function requestAccess() {
  retrying.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  retrying.value = false
  accessRequested.value = true
  toast.add({ title: 'Access requested', description: 'Sita Sharma, the owner, will get an email.', color: 'success', icon: 'i-lucide-check-circle' })
}

function copyReference() {
  copy(reference)
  toast.add({ id: 'reference-copied', title: 'Reference copied', color: 'success', icon: 'i-lucide-check-circle' })
}

const actions = computed<ButtonProps[]>(() => {
  const dashboard: ButtonProps = { label: 'Go to dashboard', to: '/examples/overview' }
  const tryAgain: ButtonProps = { label: retrying.value ? 'Trying again…' : 'Try again', loading: retrying.value, onClick: retry }

  switch (page.value.key) {
    case '404':
      return [dashboard, { label: 'Go back', color: 'neutral', variant: 'outline', onClick: () => router.back() }]
    case '403':
      return [
        accessRequested.value
          ? { label: 'Access requested', icon: 'i-lucide-check', disabled: true }
          : { label: retrying.value ? 'Requesting…' : 'Request access', loading: retrying.value, onClick: requestAccess },
        { label: 'Switch account', color: 'neutral', variant: 'outline', to: '/examples/auth/sign-in' }
      ]
    case '500':
      return [tryAgain, { label: 'Contact support', color: 'neutral', variant: 'outline', to: `mailto:support@example.com?subject=Error ${reference}` }]
    default:
      return [tryAgain]
  }
})
</script>

<template>
  <div :class="bare ? 'min-h-svh flex flex-col px-4' : 'contents'">
    <DefineContent>
      <UError
        :error="{ statusMessage: page.title, message: page.message }"
        class="flex-1 min-h-0 py-12"
        :ui="{ message: 'max-w-xl', links: 'w-full' }"
      >
        <template
          v-if="page.key === '404'"
          #message
        >
          {{ page.message }}
          <span class="mt-3 block text-sm">
            Address: <code class="text-default break-all">{{ missingPath }}</code>
          </span>
        </template>

        <template
          v-else-if="page.key === '500'"
          #message
        >
          {{ page.message }}
          <span class="mt-3 flex items-center justify-center gap-1 text-sm">
            Reference: <code class="text-default">{{ reference }}</code>
            <UTooltip text="Copy reference">
              <UButton
                icon="i-lucide-copy"
                color="neutral"
                variant="ghost"
                size="xs"
                aria-label="Copy reference"
                @click="copyReference"
              />
            </UTooltip>
          </span>
        </template>

        <template #links>
          <div class="w-full flex flex-col items-center gap-6">
            <template v-if="page.key === '404'">
              <label
                for="not-found-search"
                class="sr-only"
              >Search</label>
              <UCommandPalette
                v-model:search-term="searchTerm"
                :groups="groups"
                :input="{ id: 'not-found-search' }"
                placeholder="Search pages, orders and invoices…"
                class="w-full max-w-xl max-h-80 text-left border border-default rounded-lg"
              />
            </template>
            <div class="flex flex-wrap items-center justify-center gap-3">
              <UButton
                v-for="action in actions"
                :key="action.label"
                size="lg"
                v-bind="action"
              />
            </div>
            <!-- The status code stays out of the headline, but people who need it can still find it. -->
            <p
              v-if="!bare"
              class="text-xs text-muted"
            >
              Error {{ page.key }}
            </p>
          </div>
        </template>
      </UError>

      <!-- Demo only: moves between the error states. -->
      <nav
        aria-label="Error page examples"
        class="py-6 flex flex-col items-center gap-3 text-sm"
      >
        <div class="flex flex-wrap justify-center gap-x-4 gap-y-2">
          <ULink
            v-for="item in pages"
            :key="item.key"
            :to="`/examples/errors/${item.key}`"
            :aria-current="item.key === page.key ? 'page' : undefined"
            :class="item.key === page.key ? 'text-highlighted font-medium' : 'text-muted hover:text-default'"
          >
            {{ item.label }}
          </ULink>
        </div>
        <ULink
          to="/examples"
          class="text-muted hover:text-default"
        >
          All examples
        </ULink>
      </nav>
    </DefineContent>

    <ReuseContent v-if="bare" />

    <UDashboardPanel
      v-else
      id="error"
      role="main"
    >
      <template #header>
        <UDashboardNavbar>
          <template #leading>
            <UDashboardSidebarCollapse />
          </template>
        </UDashboardNavbar>
      </template>

      <template #body>
        <ReuseContent />
      </template>
    </UDashboardPanel>
  </div>
</template>
