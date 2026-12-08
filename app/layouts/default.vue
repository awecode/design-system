<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

const navLinks = [
  { label: 'Guidelines', to: '/guidelines' },
  { label: 'Examples', to: '/examples' },
  { label: 'Configuration', to: '/config' }
]

// On phones, the menu also lists the guideline pages under Guidelines.
const mobileLinks = navLinks.map(link => link.to === '/guidelines'
  ? { ...link, defaultOpen: true, children: [{ label: 'Overview', to: '/guidelines', exact: true }, ...guidelinePages.map(page => ({ label: page.title, to: `/guidelines/${page.slug}` }))] }
  : link)

// The same theme setting as the example app's user menu, for the docs pages and the kitchen sink.
const { theme, setTheme } = useTheme()
const themeItems = computed<DropdownMenuItem[]>(() => themes.map(option => ({
  label: option.label,
  type: 'checkbox' as const,
  checked: theme.value === option.value,
  onSelect(event: Event) {
    // Keep the menu open so the change can be seen and undone.
    event.preventDefault()
    setTheme(option.value)
  }
})))
</script>

<template>
  <div class="serif-headings">
    <UHeader>
      <template #left>
        <NuxtLink
          to="https://awecode.com"
          target="_blank"
        >
          <AppLogo class="w-auto h-6 shrink-0" />
        </NuxtLink>

        <USeparator
          orientation="vertical"
          class="h-6 mx-2"
        />
        <NuxtLink
          to="/"
          aria-label="Design System"
        >
          <span class="text-sm font-medium text-muted hidden sm:inline-block">Design System</span>
        </NuxtLink>
      </template>

      <UNavigationMenu
        :items="navLinks"
        aria-label="Main"
      />

      <template #right>
        <UDropdownMenu :items="themeItems">
          <UTooltip text="Theme">
            <UButton
              icon="i-lucide-palette"
              aria-label="Theme"
              color="neutral"
              variant="ghost"
            />
          </UTooltip>
        </UDropdownMenu>

        <UColorModeButton />

        <UButton
          to="https://github.com/awecode/design-system"
          target="_blank"
          icon="i-simple-icons-github"
          aria-label="GitHub"
          color="neutral"
          variant="ghost"
        />

        <UButton
          to="https://awecode.com"
          target="_blank"
          label="awecode.com"
          color="neutral"
          variant="ghost"
          trailing-icon="i-lucide-external-link"
          size="sm"
          class="hidden sm:inline-flex"
        />
      </template>

      <template #body>
        <UNavigationMenu
          :items="mobileLinks"
          orientation="vertical"
          aria-label="Main"
          class="-mx-2.5"
        />
      </template>
    </UHeader>

    <UMain>
      <slot />
    </UMain>

    <USeparator />

    <UFooter>
      <template #left>
        <p class="text-sm text-muted">
          © {{ new Date().getFullYear() }} Awecode
        </p>
      </template>

      <template #center>
        <p class="text-sm text-muted">
          Built with
          <UButton
            to="https://ui.nuxt.com"
            target="_blank"
            variant="link"
            class="text-link"
          >
            Nuxt UI
          </UButton>
        </p>
      </template>

      <template #right>
        <UButton
          to="https://awecode.com"
          target="_blank"
          label="awecode.com"
          color="neutral"
          variant="ghost"
          size="sm"
        />
        <UButton
          to="https://github.com/awecode/design-system"
          target="_blank"
          icon="i-simple-icons-github"
          aria-label="GitHub"
          color="neutral"
          variant="ghost"
        />
      </template>
    </UFooter>
  </div>
</template>
