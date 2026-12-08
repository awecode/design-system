<script setup lang="ts">
// A guideline heading with its own anchor, so any rule can be linked to directly.
// A group heading gets space below it. A rule's heading does not, since the rule spaces its own content.
const props = defineProps<{ title: string, level: 2 | 3, inRule?: boolean }>()

const id = computed(() => guidelineId(props.title))
</script>

<template>
  <component
    :is="`h${level}`"
    :id="id"
    class="group scroll-mt-[calc(var(--ui-header-height)+1.5rem)] text-highlighted"
    :class="level === 2 ? ['text-2xl', { 'mb-6': !inRule }] : 'text-lg'"
  >
    <a
      :href="`#${id}`"
      class="inline-flex items-center gap-2"
    >
      {{ title }}
      <UIcon
        name="i-lucide-link"
        class="size-4 text-dimmed opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
      />
    </a>
  </component>
</template>
