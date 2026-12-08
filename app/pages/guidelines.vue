<script setup lang="ts">
usePageSeo({
  title: 'Guidelines',
  description: 'The official standards for creating consistent interfaces.'
})
</script>

<template>
  <div class="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-16">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold">
        Design Guidelines
      </h1>
      <p class="mt-2 text-lg text-muted">
        The official standards for creating consistent interfaces.
      </p>
    </div>

    <GuidelinesCore />

    <!-- Design System Rules & Best Practices -->
    <section>
      <h2 class="text-2xl font-bold flex items-center gap-2 mb-4">
        <UIcon
          name="i-lucide-ruler"
          class="size-6 text-muted"
        />
        Design system & best practices
      </h2>

      <p class="text-sm text-muted max-w-4xl mb-4">
        These guidelines are base recommendations for consistency and predictability. You can use custom styling for application-specific requirements. If something fits logically in a place and helps people there, put it there, even if no guideline here asks for it.
      </p>

      <div class="space-y-12">
        <GuidelinesInteraction />
        <GuidelinesInterface />
        <GuidelinesData />
      </div>
    </section>

    <GuidelinesFormatting />
    <GuidelinesAccessibility />
    <GuidelinesTechnology />
    <GuidelinesNaming />
  </div>
</template>
