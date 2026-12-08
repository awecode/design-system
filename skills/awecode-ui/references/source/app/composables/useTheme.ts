// The color theme: Awecode Terracotta by default, or Balanced Blue or Neutral Black.
// main.css holds each theme's colors. The choice is stored in this browser, and a script
// in nuxt.config.ts applies it before the page paints, so a reload never flashes terracotta.
export const themes = [
  { value: 'terracotta', label: 'Awecode Terracotta' },
  { value: 'blue', label: 'Balanced Blue' },
  { value: 'neutral', label: 'Neutral Black' }
] as const

export type Theme = typeof themes[number]['value']

export const themeStorageKey = 'awecode-theme'

export function useTheme() {
  const theme = useState<Theme>('theme', () => 'terracotta')

  function setTheme(value: Theme) {
    theme.value = value
    if (value === 'terracotta') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = value
    try {
      localStorage.setItem(themeStorageKey, value)
    } catch {
      // Storage can be blocked. The theme still applies until the page reloads.
    }
  }

  return { theme, setTheme }
}
