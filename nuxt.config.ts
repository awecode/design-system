// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui'
  ],

  devtools: {
    enabled: false
  },

  app: {
    baseURL: '/design-system/',
    head: {
      // Applies the stored color theme before the page paints (see composables/useTheme.ts).
      script: [{
        innerHTML: `try{var t=localStorage.getItem('awecode-theme');if(t==='blue'||t==='neutral')document.documentElement.dataset.theme=t}catch(e){}`
      }]
    }
  },

  css: ['~/assets/css/main.css'],

  // The content components (the guidelines' "On this page" list and previous and next links) without Nuxt Content.
  ui: {
    content: true,
    prose: false
  },

  // The public address. Canonical links and the sitemap use it, so search engines index
  // awecode.com/design-system and never the worker's own address.
  runtimeConfig: {
    public: {
      siteUrl: 'https://awecode.com'
    }
  },

  routeRules: {
    '/': { prerender: true }
  },

  compatibilityDate: '2025-01-15',

  // Served at awecode.com/design-system by its own worker. The route sends that path here.
  nitro: {
    cloudflare: {
      deployConfig: true,
      wrangler: {
        name: 'design-system',
        workers_dev: false,
        routes: [{ pattern: 'awecode.com/design-system*', zone_name: 'awecode.com' }]
      }
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  // Nuxt Fonts loads only weights 400 and 700 by default, but Nuxt UI also uses 500 and 600.
  fonts: {
    families: [
      { name: 'Fira Sans', weights: [400, 500, 600, 700] },
      // Docs and marketing headings only, always semibold.
      { name: 'Source Serif 4', weights: [600] },
      // Devanagari only, so Latin text always uses Fira Sans. Global, because Nuxt Fonts
      // only fetches the first font in a font-family list and Mukta comes second.
      { name: 'Mukta', weights: [400, 500, 600, 700], subsets: ['devanagari'], global: true }
    ]
  }
})
