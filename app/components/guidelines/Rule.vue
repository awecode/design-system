<script setup lang="ts">
// One guideline: its heading, the rule in readable line lengths, then any live example.
// Rules sit under a group heading (level 3), or directly under the page title on pages without groups (level 2).
withDefaults(defineProps<{ title: string, level?: 2 | 3 }>(), { level: 3 })
</script>

<template>
  <section class="space-y-3 [&>p]:max-w-prose [&>ul]:max-w-prose">
    <GuidelinesHeading
      :level="level"
      in-rule
      :title="title"
    />
    <slot />
  </section>
</template>
