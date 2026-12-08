<template>
  <div class="min-h-svh flex flex-col items-center justify-center gap-6 px-4 py-12">
    <!-- Signed-out pages: the store name and one form, centered. -->
    <NuxtLink
      to="/examples/auth/sign-in"
      class="flex items-center gap-2 font-semibold text-highlighted"
    >
      <UIcon
        name="i-lucide-store"
        class="size-6 text-primary"
      />
      Acme Store
    </NuxtLink>

    <main class="w-full max-w-sm">
      <UPageCard variant="subtle">
        <slot />
      </UPageCard>
    </main>

    <ULink
      to="/examples"
      class="text-sm text-muted hover:text-default"
    >
      All examples
    </ULink>
  </div>
</template>
