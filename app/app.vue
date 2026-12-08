<script setup>
// Canonical address of each page, without the query string, so filtered and paged lists count as one page.
const config = useRuntimeConfig()
const route = useRoute()
const canonical = computed(() => config.public.siteUrl + config.app.baseURL + route.path.slice(1))

// Each page sets its own title and description with usePageSeo. The template adds the site name.

useHead({
  titleTemplate: title => title ? `${title} | ${siteName}` : siteName,
  link: [
    { rel: 'icon', href: `${config.app.baseURL}favicon.ico` },
    { rel: 'canonical', href: canonical }
  ],
  htmlAttrs: {
    lang: 'en'
  }
})

// The home page's title and description, and the fallback for any page without its own.
const description = 'The official design system documentation for Awecode. Guidelines, components, and resources for building consistent, beautiful digital experiences.'
useSeoMeta({
  description,
  ogTitle: siteName,
  ogDescription: description,
  twitterCard: 'summary',
  ogSiteName: siteName,
  ogType: 'website',
  ogUrl: canonical
})

// Meta+Z runs the latest Undo on any page, outside text fields.
const { undo } = useUndoToast()
defineShortcuts({ meta_z: () => undo() })
</script>

<template>
  <!-- Toasts sit at the bottom right, away from the page header's buttons. A bar that floats at the
       bottom of the page (data-floating-bar) lifts them above it, so neither covers the other. -->
  <UApp :toaster="{ ui: { viewport: '[body:has([data-floating-bar])_&]:bottom-18' } }">
    <!-- Tells screen reader users the new page title after each client-side navigation. -->
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
