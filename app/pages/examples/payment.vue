<script setup lang="ts">
useSeoMeta({ title: 'Payment example' })
</script>

<template>
  <div class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-8">
    <UButton
      to="/examples"
      icon="i-lucide-arrow-left"
      label="Back to examples"
      color="neutral"
      variant="ghost"
    />
    <h1 class="sr-only">
      Payment example
    </h1>
    <ExamplesPayment />
  </div>
</template>
