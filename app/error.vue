<script setup lang="ts">
import type { ButtonProps, CommandPaletteGroup, CommandPaletteItem } from '@nuxt/ui'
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
// Unknown addresses get "Page not found: /path" (the server capitalizes it), which becomes the plain title.
const title = computed(() => {
  if (!notFound.value) return 'Something went wrong'
  const message = props.error.statusMessage
  return message && !message.toLowerCase().startsWith('page not found') ? message : 'Page not found'
})
const message = computed(() => {
  if (!notFound.value) return 'We could not load this page. It is not something you did. Try again in a moment, and if it keeps happening, contact support.'
  return inExamples.value
    ? 'This page does not exist, or it was moved or deleted. Search for what you were looking for, or go back to the dashboard.'
    : 'This page does not exist, or it was moved or deleted. Search for what you were looking for, or go to the design system home.'
})

useSeoMeta({ title })
// The error page renders without app.vue, so it repeats the site's title template.
useHead({ titleTemplate: value => value ? `${value} | ${siteName}` : siteName })

// The 404 search starts with the last segment's words, so a renamed or deleted record finds its neighbours.
const searchTerm = ref(route.path.split('/').filter(Boolean).pop()?.replace(/[-_+]+/g, ' ') ?? '')
const { groups: exampleGroups } = useExampleSearch()

// The design system site has no search of its own, so its 404 searches the site's pages and the examples.
const siteGroups: CommandPaletteGroup<CommandPaletteItem>[] = [{
  id: 'site',
  label: 'Design system',
  items: [
    { label: 'Home', icon: 'i-lucide-house', to: '/' },
    { label: 'Guidelines', icon: 'i-lucide-book-open', to: '/guidelines' },
    { label: 'Skills', icon: 'i-lucide-lightbulb', to: '/skills' },
    { label: 'Configuration', icon: 'i-lucide-settings', to: '/config' },
    { label: 'Examples', icon: 'i-lucide-layers', to: '/examples' }
  ]
}, {
  id: 'guidelines',
  label: 'Guidelines',
  items: guidelinePages.map(page => ({ label: page.title, icon: page.icon, to: `/guidelines/${page.slug}` }))
}, {
  id: 'examples',
  label: 'Examples',
  items: [
    { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', to: '/examples/overview' },
    { label: 'Orders', icon: 'i-lucide-shopping-cart', to: '/examples/orders' },
    { label: 'Invoices', icon: 'i-lucide-file-text', to: '/examples/invoices' },
    { label: 'Settings', icon: 'i-lucide-settings', to: '/examples/settings' },
    { label: 'Import wizard', icon: 'i-lucide-file-up', to: '/examples/import' },
    { label: 'Sign-in', icon: 'i-lucide-log-in', to: '/examples/auth/sign-in' },
    { label: 'Error pages', icon: 'i-lucide-triangle-alert', to: '/examples/errors/404' },
    { label: 'Kitchen sink', icon: 'i-lucide-layout-grid', to: '/kitchen-sink' }
  ]
}]
const groups = computed(() => inExamples.value ? exampleGroups.value : siteGroups)

const actions = computed<ButtonProps[]>(() => {
  // No reference code: the site has no error logging, and a code nobody can look up would mislead.
  if (!notFound.value) {
    return [
      { label: 'Try again', onClick: () => reloadNuxtApp() },
      { label: 'Contact support', color: 'neutral', variant: 'outline', to: 'https://github.com/awecode/design-system/issues/new', target: '_blank' }
    ]
  }
  const home: ButtonProps = inExamples.value
    ? { label: 'Go to dashboard', to: '/examples/overview' }
    : { label: 'Go to design system home', to: '/' }
  return [home, { label: 'Go back', color: 'neutral', variant: 'outline', onClick: () => router.back() }]
})
</script>

<template>
  <UApp>
    <DefineContent>
      <!-- In the panel it fills the body. On the site it keeps its own height, the screen below the header. -->
      <UError
        :error="{ statusMessage: title, message }"
        :class="inExamples ? 'flex-1 min-h-0 py-12' : 'py-12 px-4'"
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
            <template v-if="notFound">
              <label
                for="not-found-search"
                class="sr-only"
              >Search</label>
              <UCommandPalette
                v-model:search-term="searchTerm"
                :groups="groups"
                :input="{ id: 'not-found-search' }"
                :placeholder="inExamples ? 'Search pages, orders and invoices…' : 'Search pages…'"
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
