<script setup lang="ts">
import { useClipboard } from '@vueuse/core'

usePageSeo({
  title: 'Configuration',
  description: 'Copy these configuration files to use the Awecode design system in your Nuxt project.'
})

const nuxtCss = `@import "tailwindcss";
@import "@nuxt/ui";

/*
 * Awecode Design System Theme
 * Primary: Warm terracotta/copper (hue ~39)
 * Neutral: Warm stone grays (mapped to Tailwind 'stone')
 */

@theme static {
--color-primary-50: oklch(0.958 0.009 34.44);
  --color-primary-100: oklch(0.924 0.017 31.16);
  --color-primary-200: oklch(0.841 0.041 33.45);
  --color-primary-300: oklch(0.766 0.067 33.93);
  --color-primary-400: oklch(0.69 0.096 36.79);
  --color-primary-500: oklch(0.607 0.084 36.93);
  --color-primary-600: oklch(0.517 0.072 37.14);
  --color-primary-700: oklch(0.419 0.059 36.12);
  --color-primary-800: oklch(0.323 0.046 36.17);
  --color-primary-900: oklch(0.237 0.033 38.28);
  --color-primary-950: oklch(0.178 0.025 32.76);

  /* Fonts */
  --font-sans: 'Fira Sans', 'Mukta', ui-sans-serif, sans-serif, system-ui;
  --font-serif: 'Source Serif 4', ui-serif, serif;
  --font-mono: 'Fira Code', ui-monospace, monospace;
}

/* Nuxt UI CSS variable overrides */
:root {
  --ui-radius: 0.2rem;

  /* Light mode: one shade darker than the Nuxt UI defaults so colored text and white text on colored buttons reach 4.5:1 (WCAG AA). */
  --ui-primary: var(--ui-color-primary-600);
  --ui-success: var(--ui-color-success-700);
  --ui-info: var(--ui-color-info-700);
  --ui-warning: var(--ui-color-warning-700);
  --ui-error: var(--ui-color-error-700);
  --ui-text-dimmed: var(--ui-color-neutral-500);
  /* Input, checkbox and radio borders: a stone gray at exactly 3:1 on white, the WCAG 1.4.11 minimum (the default is 1.49:1). */
  --ui-border-accented: oklch(67% 0.013 58.071);

  --shadow-2xs: 0 1px 3px 0px hsl(0 0% 0% / 0.05);
  --shadow-xs: 0 1px 3px 0px hsl(0 0% 0% / 0.05);
  --shadow-sm: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --shadow: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --shadow-md: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 2px 4px -1px hsl(0 0% 0% / 0.10);
  --shadow-lg: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 4px 6px -1px hsl(0 0% 0% / 0.10);
  --shadow-xl: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 8px 10px -1px hsl(0 0% 0% / 0.10);
  --shadow-2xl: 0 1px 3px 0px hsl(0 0% 0% / 0.25);
}

/*
 * App interfaces use the sans font for everything, headings included.
 * Serif headings are reserved for docs and marketing pages: add the
 * .serif-headings class to their layout wrapper. They use semibold, the
 * only serif weight loaded, which sits closest to the sans semibold.
 */
.serif-headings :is(h1, h2, h3) {
  @apply font-serif font-semibold;
}

/* Dark mode: keep the Nuxt UI default colors (repeated so the light overrides above don't leak in), but dimmed text one shade lighter to reach 4.5:1, and control borders at 3:1. */
.dark {
  --ui-primary: var(--ui-color-primary-400);
  --ui-success: var(--ui-color-success-400);
  --ui-info: var(--ui-color-info-400);
  --ui-warning: var(--ui-color-warning-400);
  --ui-error: var(--ui-color-error-400);
  --ui-text-dimmed: var(--ui-color-neutral-400);
  /* Control borders at exactly 3:1 on the dark background (the default is 1.70:1). */
  --ui-border-accented: oklch(50.8% 0.013 58.071);
}

/*
 * Links use text-link, not text-primary, so a theme can give links their own color.
 * By default they match the primary color.
 */
@theme inline {
  --color-link: var(--ui-link);
}

:root {
  --ui-link: var(--ui-primary);
}

/*
 * Themes. Awecode Terracotta is the default above. The other two change only the
 * primary, link and info colors, set by data-theme on <html>. Light mode uses the
 * 600 or 700 shade and dark mode the 400 shade, as the defaults above do.
 */

/* Balanced Blue: info moves to violet so status badges do not look like the primary color. */
:root[data-theme="blue"] {
  --ui-primary: var(--color-blue-600);
  --ui-info: var(--color-violet-700);
}

:root.dark[data-theme="blue"] {
  --ui-primary: var(--color-blue-400);
  --ui-info: var(--color-violet-400);
}

/* Neutral Black: near-black main actions (white in dark mode) and blue links. */
:root[data-theme="neutral"] {
  --ui-primary: var(--ui-color-neutral-900);
  --ui-link: var(--color-blue-600);
}

:root.dark[data-theme="neutral"] {
  --ui-primary: var(--ui-color-neutral-100);
  --ui-link: var(--color-blue-400);
}`

const tailwindThemeCss = `@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

:root {
  --background: oklch(0.9793 0.0029 84.5589);
  --foreground: oklch(0.3355 0.0171 97.8686);
  --card: oklch(0.9793 0.0029 84.5589);
  --card-foreground: oklch(0.2174 0.0019 106.5582);
  --popover: oklch(1.0000 0 0);
  --popover-foreground: oklch(0.2593 0.0110 99.3258);
  --primary: oklch(0.517 0.072 37.14);
  --primary-foreground: oklch(1.0000 0 0);
  --secondary: oklch(0.9210 0.0081 98.8864);
  --secondary-foreground: oklch(0.4266 0.0098 99.0797);
  --muted: oklch(0.9306 0.0096 93.5734);
  --muted-foreground: oklch(0.6032 0.0046 91.4759);
  --accent: oklch(0.9210 0.0081 98.8864);
  --accent-foreground: oklch(0.2593 0.0110 99.3258);
  --destructive: oklch(50.5% 0.213 27.518);
  --destructive-foreground: oklch(1.0000 0 0);
  --border: oklch(0.8822 0.0042 91.4510);
  --input: oklch(0.6530 0.0085 98.9207);
  --ring: oklch(0.517 0.072 37.14);
  --chart-1: oklch(0.5446 0.0775 44.1554);
  --chart-2: oklch(0.7314 0.0952 292.9291);
  --chart-3: oklch(0.8729 0.0168 91.5683);
  --chart-4: oklch(0.8943 0.0236 299.3317);
  --chart-5: oklch(0.5461 0.0829 43.4630);
  --sidebar: oklch(0.9638 0.0054 95.1000);
  --sidebar-foreground: oklch(0.3558 0.0017 106.4855);
  --sidebar-primary: oklch(0.6082 0.0835 38.9098);
  --sidebar-primary-foreground: oklch(0.9881 0 0);
  --sidebar-accent: oklch(0.9210 0.0081 98.8864);
  --sidebar-accent-foreground: oklch(0.3250 0 0);
  --sidebar-border: oklch(0.9401 0 0);
  --sidebar-ring: oklch(0.7731 0 0);
  --font-sans: Fira Sans, Mukta, ui-sans-serif, sans-serif, system-ui;
  --font-serif: Source Serif 4, ui-serif, serif;
  --font-mono: Fira Code, ui-monospace, monospace;
  --radius: 0.5rem;
  --shadow-x: 0;
  --shadow-y: 1px;
  --shadow-blur: 3px;
  --shadow-spread: 0px;
  --shadow-opacity: 0.1;
  --shadow-color: oklch(0 0 0);
  --shadow-2xs: 0 1px 3px 0px hsl(0 0% 0% / 0.05);
  --shadow-xs: 0 1px 3px 0px hsl(0 0% 0% / 0.05);
  --shadow-sm: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --shadow: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --shadow-md: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 2px 4px -1px hsl(0 0% 0% / 0.10);
  --shadow-lg: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 4px 6px -1px hsl(0 0% 0% / 0.10);
  --shadow-xl: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 8px 10px -1px hsl(0 0% 0% / 0.10);
  --shadow-2xl: 0 1px 3px 0px hsl(0 0% 0% / 0.25);
  --tracking-normal: 0em;
  --spacing: 0.25rem;
}

.dark {
  --background: oklch(0.2679 0.0036 106.6427);
  --foreground: oklch(0.8037 0.0084 98.9092);
  --card: oklch(0.2679 0.0036 106.6427);
  --card-foreground: oklch(0.9793 0.0029 84.5589);
  --popover: oklch(0.3085 0.0035 106.6039);
  --popover-foreground: oklch(0.9186 0.0013 106.4256);
  --primary: oklch(0.6678 0.0785 38.6005);
  --primary-foreground: oklch(0.2174 0.0019 106.5582);
  --secondary: oklch(0.9793 0.0029 84.5589);
  --secondary-foreground: oklch(0.3085 0.0035 106.6039);
  --muted: oklch(0.2213 0.0038 106.7070);
  --muted-foreground: oklch(0.7655 0.0099 100.0317);
  --accent: oklch(0.2181 0.0041 84.5884);
  --accent-foreground: oklch(0.9638 0.0054 95.1000);
  --destructive: oklch(70.4% 0.191 22.216);
  --destructive-foreground: oklch(0.2174 0.0019 106.5582);
  --border: oklch(0.3586 0.0068 106.7353);
  --input: oklch(0.5410 0.0065 106.6683);
  --ring: oklch(0.6678 0.0785 38.6005);
  --chart-1: oklch(0.5446 0.0775 44.1554);
  --chart-2: oklch(0.7314 0.0952 292.9291);
  --chart-3: oklch(0.2181 0.0041 84.5884);
  --chart-4: oklch(0.3225 0.0300 289.9959);
  --chart-5: oklch(0.5461 0.0829 43.4630);
  --sidebar: oklch(0.2357 0.0024 67.7077);
  --sidebar-foreground: oklch(0.8037 0.0084 98.9092);
  --sidebar-primary: oklch(0.3250 0 0);
  --sidebar-primary-foreground: oklch(0.9881 0 0);
  --sidebar-accent: oklch(0.2174 0.0019 106.5582);
  --sidebar-accent-foreground: oklch(0.8037 0.0084 98.9092);
  --sidebar-border: oklch(0.9401 0 0);
  --sidebar-ring: oklch(0.7731 0 0);
  --font-sans: Fira Sans, Mukta, ui-sans-serif, sans-serif, system-ui;
  --font-serif: Source Serif 4, ui-serif, serif;
  --font-mono: Fira Code, ui-monospace, monospace;
  --radius: 0.5rem;
  --shadow-x: 0;
  --shadow-y: 1px;
  --shadow-blur: 3px;
  --shadow-spread: 0px;
  --shadow-opacity: 0.1;
  --shadow-color: oklch(0 0 0);
  --shadow-2xs: 0 1px 3px 0px hsl(0 0% 0% / 0.05);
  --shadow-xs: 0 1px 3px 0px hsl(0 0% 0% / 0.05);
  --shadow-sm: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --shadow: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --shadow-md: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 2px 4px -1px hsl(0 0% 0% / 0.10);
  --shadow-lg: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 4px 6px -1px hsl(0 0% 0% / 0.10);
  --shadow-xl: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 8px 10px -1px hsl(0 0% 0% / 0.10);
  --shadow-2xl: 0 1px 3px 0px hsl(0 0% 0% / 0.25);
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-link: var(--link);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);

  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);
  --font-serif: var(--font-serif);

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);

  --shadow-2xs: var(--shadow-2xs);
  --shadow-xs: var(--shadow-xs);
  --shadow-sm: var(--shadow-sm);
  --shadow: var(--shadow);
  --shadow-md: var(--shadow-md);
  --shadow-lg: var(--shadow-lg);
  --shadow-xl: var(--shadow-xl);
  --shadow-2xl: var(--shadow-2xl);
}

/*
 * Links use text-link, not text-primary, so a theme can give links their own color.
 * By default they match the primary color.
 */
:root {
  --link: var(--primary);
}

/*
 * Themes. Awecode Terracotta is the default above. The other two change only the
 * primary and link colors, set by data-theme on <html>. Balanced Blue: if you show
 * an info status in blue, make it violet so it does not look like the primary color.
 */
:root[data-theme="blue"] {
  --primary: oklch(54.6% 0.245 262.881);
  --ring: oklch(54.6% 0.245 262.881);
}

:root.dark[data-theme="blue"] {
  --primary: oklch(70.7% 0.165 254.624);
  --ring: oklch(70.7% 0.165 254.624);
}

/* Neutral Black: near-black main actions (white in dark mode) and blue links. */
:root[data-theme="neutral"] {
  --primary: oklch(21.6% 0.006 56.043);
  --ring: oklch(21.6% 0.006 56.043);
  --link: oklch(54.6% 0.245 262.881);
}

:root.dark[data-theme="neutral"] {
  --primary: oklch(97% 0.001 106.424);
  --ring: oklch(97% 0.001 106.424);
  --link: oklch(70.7% 0.165 254.624);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}

/*
 * App interfaces use the sans font for everything, headings included.
 * Serif headings are reserved for docs and marketing pages: add the
 * .serif-headings class to their layout wrapper. They use semibold, the
 * only serif weight loaded, which sits closest to the sans semibold.
 */
.serif-headings :is(h1, h2, h3) {
  @apply font-serif font-semibold;
}`

const nuxtAppConfig = `export default defineAppConfig({
  ui: {
    colors: {
      primary: 'primary',
      neutral: 'stone'
    },
    // Compact table rows: the default padding leaves only a few rows per screen.
    table: {
      slots: {
        td: 'py-2'
      }
    }
  }
})`

// The snippets follow the theme chosen in the header. The server renders the default, so the
// chosen theme applies after mounting, which keeps hydration consistent.
const { theme } = useTheme()
const mounted = ref(false)
onMounted(() => mounted.value = true)
const activeTheme = computed(() => themes.find(option => option.value === (mounted.value ? theme.value : 'terracotta'))!)
const isDefaultTheme = computed(() => activeTheme.value.value === 'terracotta')

// Awecode Terracotta is the default, so it needs no theme line.
const themeConfig = computed(() => isDefaultTheme.value
  ? ''
  : `  // Color theme: ${activeTheme.value.label}. Leave this out for Awecode Terracotta.
  app: { head: { htmlAttrs: { 'data-theme': '${activeTheme.value.value}' } } },

`)

// Nuxt Fonts loads only weights 400 and 700 by default, but Nuxt UI also uses 500 and 600.
const nuxtConfig = computed(() => `export default defineNuxtConfig({
${themeConfig.value}  fonts: {
    families: [
      { name: 'Fira Sans', weights: [400, 500, 600, 700] },
      // Docs and marketing headings only, always semibold.
      { name: 'Source Serif 4', weights: [600] },
      // Devanagari only, so Latin text always uses Fira Sans. Global, because Nuxt Fonts
      // only fetches the first font in a font-family list and Mukta comes second.
      { name: 'Mukta', weights: [400, 500, 600, 700], subsets: ['devanagari'], global: true }
    ]
  }
})`)

const tabs = [
  {
    slot: 'nuxtui',
    label: 'Nuxt UI',
    icon: 'i-simple-icons-nuxtdotjs'
  },
  {
    slot: 'tailwind',
    label: 'Tailwind (v4)',
    icon: 'i-simple-icons-tailwindcss'
  }
]

const configs = computed<Record<string, any[]>>(() => ({
  tailwind: [
    {
      file: 'main.css',
      description: 'CSS file with Tailwind v4 theme tokens',
      content: tailwindThemeCss,
      instructions: isDefaultTheme.value
        ? 'Apply the following Awecode Design System tokens to your main CSS file.'
        : `Apply the following Awecode Design System tokens to your main CSS file. Add data-theme="${activeTheme.value.value}" to the <html> tag for the ${activeTheme.value.label} theme.`
    }
  ],
  nuxtui: [
    {
      file: 'assets/css/main.css',
      description: 'Main CSS file with Tailwind v4 and Nuxt UI theme tokens',
      content: nuxtCss,
      instructions: 'Apply the following Awecode Design System tokens to main Nuxt CSS file.'
    },
    {
      file: 'nuxt.config.ts',
      description: isDefaultTheme.value ? 'Font weights and the Devanagari subset' : 'Font weights, the Devanagari subset, and the color theme',
      content: nuxtConfig.value,
      instructions: isDefaultTheme.value
        ? 'Merge the fonts option into nuxt.config.ts.'
        : 'Merge the app and fonts options into nuxt.config.ts.'
    },
    {
      file: 'app.config.ts',
      description: 'Nuxt UI application configuration',
      content: nuxtAppConfig,
      instructions: 'Create or update app.config.ts with the attached configuration.'
    }
  ]
}))

const { copy } = useClipboard()
const toast = useToast()

function copyToClipboard(text: string) {
  copy(text)
  toast.add({ title: 'Copied to clipboard', color: 'success' })
}

function copyForAgent(content: string, instructions: string) {
  const text = `${content}\n\n---\nINSTRUCTIONS FOR AGENT:\n${instructions}`
  copy(text)
  toast.add({ title: 'Copied for Agent', description: 'Included code and instructions.' })
}
</script>

<template>
  <div class="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
    <h1 class="text-3xl font-bold tracking-tight sm:text-4xl mb-2">
      Configuration
    </h1>
    <p class="text-lg text-muted mb-3">
      Copy these configuration files to use the Awecode design system in your Nuxt project.
    </p>
    <p
      class="text-sm text-muted mb-8"
      role="status"
    >
      Showing the configuration for <strong class="text-highlighted">{{ activeTheme.label }}</strong>{{ isDefaultTheme ? ', the default' : '' }}.
      Change the theme from the palette button in the header.
      <template v-if="!isDefaultTheme">
        Without Nuxt, add <code class="font-mono text-xs bg-muted/20 px-1 py-0.5 rounded">data-theme="{{ activeTheme.value }}"</code> to the <code class="font-mono text-xs bg-muted/20 px-1 py-0.5 rounded">&lt;html&gt;</code> tag.
      </template>
    </p>

    <UTabs
      :items="tabs"
      class="w-full"
    >
      <template
        v-for="tab in tabs"
        :key="tab.slot"
        #[tab.slot]
      >
        <div class="space-y-6 mt-4">
          <div
            v-for="config in configs[tab.slot]"
            :key="config.file"
            class="rounded-xl border border-default bg-elevated overflow-hidden"
          >
            <div class="flex items-center justify-between px-4 py-3 border-b border-default bg-muted/50">
              <div class="flex flex-col">
                <span class="font-mono text-sm font-medium">{{ config.file }}</span>
                <span class="text-xs text-muted">{{ config.description }}</span>
              </div>
              <div class="flex gap-2">
                <UButton
                  icon="i-lucide-bot"
                  size="sm"
                  variant="subtle"
                  label="Copy for Agent"
                  @click="copyForAgent(config.content, config.instructions)"
                />
                <UButton
                  icon="i-lucide-copy"
                  size="sm"
                  color="neutral"
                  variant="subtle"
                  label="Copy Code"
                  @click="copyToClipboard(config.content)"
                />
              </div>
            </div>
            <div
              class="p-4 overflow-auto max-h-[600px] bg-zinc-950 dark:bg-zinc-950/50"
              tabindex="0"
              :aria-label="`${config.file} source`"
              role="region"
            >
              <pre class="text-sm font-mono text-gray-300 whitespace-pre"><code>{{ config.content }}</code></pre>
            </div>
          </div>
        </div>
      </template>
    </UTabs>
  </div>
</template>
