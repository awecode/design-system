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
    baseURL: '/design-system/'
  },

  css: ['~/assets/css/main.css'],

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
  }
})
