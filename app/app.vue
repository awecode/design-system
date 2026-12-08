<script setup>
// Canonical address of each page, without the query string, so filtered and paged lists count as one page.
const config = useRuntimeConfig()
const route = useRoute()
const canonical = computed(() => config.public.siteUrl + config.app.baseURL + route.path.slice(1))

useHead({
  link: [
    { rel: 'icon', href: `${config.app.baseURL}favicon.ico` },
    { rel: 'canonical', href: canonical }
  ],
  htmlAttrs: {
    lang: 'en'
  }
})

const title = 'Awecode Design System'
const description = 'The official design system documentation for Awecode. Guidelines, components, and resources for building consistent, beautiful digital experiences.'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogUrl: canonical,
  twitterCard: 'summary_large_image'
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
