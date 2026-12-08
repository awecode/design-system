export default defineAppConfig({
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
})
