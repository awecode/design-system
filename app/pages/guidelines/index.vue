<script setup lang="ts">
usePageSeo({
  title: 'Guidelines',
  description: 'The official standards for creating consistent interfaces.'
})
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
        title="Design Guidelines"
        description="The official standards for creating consistent interfaces."
      />

      <UPageBody>
        <p class="max-w-prose">
          These guidelines are base recommendations for consistency and predictability. You can use custom styling for application-specific requirements. If something fits logically in a place and helps people there, put it there, even if no guideline here asks for it.
        </p>

        <!-- Neutral icons: our color restraint rule keeps the primary color off decoration. -->
        <UPageGrid class="lg:grid-cols-2">
          <UPageCard
            v-for="page in guidelinePages"
            :key="page.slug"
            :title="page.title"
            :description="page.description"
            :icon="page.icon"
            :to="`/guidelines/${page.slug}`"
            :ui="{ leadingIcon: 'text-muted' }"
          />
        </UPageGrid>
      </UPageBody>
    </UPage>
  </UContainer>
</template>
