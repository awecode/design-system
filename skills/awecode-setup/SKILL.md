---
name: awecode-setup
description: Set up the Awecode design system theme in a Nuxt UI app or a Tailwind CSS v4 (shadcn) app, including colors, fonts, radius, shadows, and the Terracotta, Blue, and Neutral themes. Use when starting a new app with the Awecode design system, adding its theme to an existing app, or switching its color theme.
---

# Awecode setup

These files match the Configuration page of the design system (https://awecode.com/design-system/config).

## Nuxt UI

1. Install Nuxt UI and Nuxt Fonts if the app does not have them.
2. Copy `assets/nuxt/main.css` to the app's main stylesheet (usually `app/assets/css/main.css`) and make sure `nuxt.config.ts` lists it in `css`.
3. Merge `assets/nuxt/app.config.ts` into the app's `app.config.ts`.
4. Merge `assets/nuxt/nuxt.config.ts` into the app's `nuxt.config.ts`. Keep the app's existing settings.

## Tailwind CSS v4 (shadcn)

Copy the variables and theme blocks from `assets/tailwind/main.css` into the app's main stylesheet, replacing the existing color variables.

## Color themes

Three themes exist: Awecode Terracotta (the default), Balanced Blue (`blue`), and Neutral Black (`neutral`). The stylesheets already contain all three. To use Blue or Neutral, set `data-theme` on the `<html>` element. In Nuxt:

```ts
export default defineNuxtConfig({
  app: { head: { htmlAttrs: { 'data-theme': 'blue' } } }
})
```

Leave it out for Terracotta.

## Links

Text links use the `text-link` class, not `text-primary`, so a theme can give links their own color. Neutral Black uses blue links.

After setup, use the `awecode-ui` skill to build pages.
