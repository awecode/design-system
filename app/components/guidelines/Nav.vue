<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

// The guideline pages, shown beside every guideline page on larger screens.
// Labels wrap instead of being cut off, since the side column is narrow.
const items: NavigationMenuItem[] = [
  { label: 'Overview', icon: 'i-lucide-book-open', to: '/guidelines', exact: true },
  ...guidelinePages.map(page => ({ label: page.title, icon: page.icon, to: `/guidelines/${page.slug}` }))
]
</script>

<template>
  <UNavigationMenu
    :items="items"
    orientation="vertical"
    aria-label="Guidelines"
    :ui="{ linkLabel: 'whitespace-normal' }"
  />
</template>
