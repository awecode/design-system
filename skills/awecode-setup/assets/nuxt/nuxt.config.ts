export default defineNuxtConfig({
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
