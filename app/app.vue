<script setup>
useHead({
  link: [
    { rel: 'icon', href: `${useRuntimeConfig().app.baseURL}favicon.ico` }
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
  twitterCard: 'summary_large_image'
})

// Meta+Z runs the latest Undo on any page, outside text fields.
const { undo } = useUndoToast()
defineShortcuts({ meta_z: () => undo() })
</script>

<template>
  <UApp :toaster="{ position: 'top-right' }">
    <!-- Tells screen reader users the new page title after each client-side navigation. -->
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
