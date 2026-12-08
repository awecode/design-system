<script setup lang="ts">
// Secondary destinations, shown small under the two main buttons.
const moreLinks = [
  { label: 'Skills', to: '/skills', icon: 'i-lucide-lightbulb' },
  { label: 'Configuration', to: '/config', icon: 'i-lucide-settings' },
  { label: 'Brand assets', to: 'https://awecode.com/brand-guidelines', icon: 'i-lucide-palette', external: true }
]
</script>

<template>
  <div>
    <div class="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
      <h1 class="text-4xl font-bold tracking-tight sm:text-5xl">
        Awecode Design System
      </h1>
      <p class="mt-4 text-xl text-muted max-w-3xl mx-auto">
        Human interface guidelines, patterns and working examples for building Awecode apps, plus the configuration and agent skills to apply them.
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-4">
        <UButton
          to="/guidelines"
          label="Guidelines"
          trailing-icon="i-lucide-arrow-right"
          icon="i-lucide-book-open"
          size="lg"
        />
        <UButton
          to="/examples"
          label="Examples"
          icon="i-lucide-layers"
          size="lg"
          color="neutral"
          variant="outline"
        />
      </div>

      <div class="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3">
        <ULink
          v-for="link in moreLinks"
          :key="link.to"
          :to="link.to"
          :target="link.external ? '_blank' : undefined"
          class="text-sm font-medium text-muted hover:text-primary flex items-center gap-2 transition-colors group"
        >
          <UIcon
            :name="link.icon"
            class="size-4 opacity-50 group-hover:opacity-100"
          />
          {{ link.label }}
          <span
            v-if="link.external"
            class="sr-only"
          >(opens in a new tab)</span>
        </ULink>
      </div>
    </div>

    <UPageSection>
      <UPageCTA
        title="Built for projects that outlast trends"
        description="This design system powers all internal and client-facing products at Awecode. Consistent experiences, faster development, better products."
        variant="subtle"
        :links="[
          {
            label: 'Start a Project with Awecode',
            to: 'https://awecode.com/contact',
            target: '_blank',
            icon: 'i-lucide-message-circle',
            color: 'neutral',
            variant: 'outline'
          }]"
      />

      <UPageCTA
        title="Built on research"
        description="Every guideline and example was checked against published usability research, the WCAG accessibility standard, and the practices of established design systems and style guides."
        variant="subtle"
      />
    </UPageSection>
  </div>
</template>
