// The head script in nuxt.config.ts has already set data-theme. Read it back so menus show the right theme.
export default defineNuxtPlugin(() => {
  const value = document.documentElement.dataset.theme
  if (themes.some(theme => theme.value === value)) useTheme().theme.value = value as Theme
})
