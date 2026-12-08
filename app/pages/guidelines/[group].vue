<script setup lang="ts">
import type { Component } from 'vue'
import type { ContentSurroundLink } from '@nuxt/ui'

const route = useRoute()
const page = guidelinePages.find(item => item.slug === route.params.group)
if (!page) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

usePageSeo({ title: page.title, description: page.description })

// Each page loads only its own guideline files.
const sections: Record<string, Component> = {
  core: defineAsyncComponent(() => import('~/components/guidelines/core.vue')),
  layout: defineAsyncComponent(() => import('~/components/guidelines/layout.vue')),
  formatting: defineAsyncComponent(() => import('~/components/guidelines/formatting.vue')),
  naming: defineAsyncComponent(() => import('~/components/guidelines/naming.vue')),
  interaction: defineAsyncComponent(() => import('~/components/guidelines/interaction.vue')),
  buttons: defineAsyncComponent(() => import('~/components/guidelines/buttons.vue')),
  patterns: defineAsyncComponent(() => import('~/components/guidelines/patterns.vue')),
  feedback: defineAsyncComponent(() => import('~/components/guidelines/feedback.vue')),
  data: defineAsyncComponent(() => import('~/components/guidelines/data.vue')),
  accessibility: defineAsyncComponent(() => import('~/components/guidelines/accessibility.vue')),
  technology: defineAsyncComponent(() => import('~/components/guidelines/technology.vue'))
}

// Built on the server from the headings, so the list is there on the first paint.
const toc = useState(`guideline-toc-${page.slug}`, () => readGuidelineToc(page))

const index = guidelinePages.indexOf(page)
const surround = [guidelinePages[index - 1], guidelinePages[index + 1]].map(item => item
  ? { title: item.title, description: item.description, path: `/guidelines/${item.slug}` }
  : undefined) as ContentSurroundLink[]
</script>

<template>
  <UContainer>
    <UPage>
      <template #left>
        <UPageAside>
          <GuidelinesNav />
        </UPageAside>
      </template>

      <UPageHeader
        :title="page!.title"
        :description="page!.description"
      />

      <UPageBody>
        <div class="space-y-16">
          <component
            :is="sections[section]"
            v-for="section in page!.sections"
            :key="section"
          />
        </div>

        <USeparator />

        <UContentSurround :surround="surround" />
      </UPageBody>

      <template #right>
        <UContentToc
          :links="toc"
          title="On this page"
          highlight
          :ui="{ linkText: 'whitespace-normal' }"
        />
      </template>
    </UPage>
  </UContainer>
</template>
