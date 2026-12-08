<script setup lang="ts">
import type { ButtonProps } from '@nuxt/ui'
import type { NuxtError } from '#app'
import { createReusableTemplate } from '@vueuse/core'

// The site's real error page. It follows the example error pages (examples/errors/[type].vue):
// plain words first, the next step as the main button, the status code as small text below.
// It keeps the app around the error: the example app's sidebar under /examples, the site's header elsewhere.
const props = defineProps<{ error: NuxtError }>()

// The same content renders inside the example app's panel or on a site page.
const [DefineContent, ReuseContent] = createReusableTemplate()

const route = useRoute()
const router = useRouter()
const inExamples = computed(() => route.path.startsWith('/examples'))
const notFound = computed(() => props.error.statusCode === 404)

// A record page says which record is missing, such as "Invoice INV-9999 not found".
// Unknown addresses get Nuxt's "Page not found: /path", which becomes the plain title.
const title = computed(() => {
  if (!notFound.value) return 'Something went wrong'
  const message = props.error.statusMessage
  return message && !message.startsWith('Page not found') ? message : 'Page not found'
})
const message = computed(() => {
  if (!notFound.value) return 'We could not load this page. It is not something you did. Try again in a moment.'
  return inExamples.value
    ? 'This page does not exist, or it was moved or deleted. Search for what you were looking for, or go back to the dashboard.'
    : 'This page does not exist, or it was moved or deleted. Go back, or start from the home page.'
})

useSeoMeta({ title })

// The 404 search starts with the last segment's words, so a renamed or deleted record finds its neighbours.
const searchTerm = ref(route.path.split('/').filter(Boolean).pop()?.replace(/[-_+]+/g, ' ') ?? '')
const { groups } = useExampleSearch()

const actions = computed<ButtonProps[]>(() => {
  if (!notFound.value) return [{ label: 'Try again', onClick: () => reloadNuxtApp() }]
  const home: ButtonProps = inExamples.value
    ? { label: 'Go to dashboard', to: '/examples/overview' }
    : { label: 'Go to home page', to: '/' }
  return [home, { label: 'Go back', color: 'neutral', variant: 'outline', onClick: () => router.back() }]
})
</script>

<template>
  <UApp>
    <DefineContent>
      <UError
        :error="{ statusMessage: title, message }"
        class="flex-1 min-h-0 py-12"
        :ui="{ message: 'max-w-xl', links: 'w-full' }"
      >
        <template
          v-if="notFound"
          #message
        >
          {{ message }}
          <span class="mt-3 block text-sm">
            Address: <code class="text-default break-all">{{ route.path }}</code>
          </span>
        </template>

        <template #links>
          <div class="w-full flex flex-col items-center gap-6">
            <template v-if="notFound && inExamples">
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
            <p class="text-xs text-muted">
              Error {{ error.statusCode }}
            </p>
          </div>
        </template>
      </UError>
    </DefineContent>

    <NuxtLayout :name="inExamples ? 'dashboard' : 'default'">
      <UDashboardPanel
        v-if="inExamples"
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

      <ReuseContent v-else />
    </NuxtLayout>
  </UApp>
</template>
