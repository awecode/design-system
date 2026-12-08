---
name: awecode-ui
description: Build and change back-office user interfaces (dashboards, tables, forms, detail pages, settings, imports, sign-in and error pages) that follow the Awecode design system on Nuxt UI. Use when creating or editing pages, components, copy, or layouts in a Nuxt or Vue app that uses the Awecode design system, or when the user mentions Awecode UI, guidelines, or design system.
---

# Awecode UI

The Awecode design system is a set of guidelines and working examples for back-office apps built with Nuxt UI. Follow it for every interface change.

## How to work

1. Read `references/guidelines/overview.md`, then the guideline pages that apply to the task. Writing copy: `writing.md`. Shortcuts, menus, status and motion: `interaction.md`. Layout and colors: `foundations.md`. Buttons, tables, forms: `components.md`. Toasts, empty and loading states, dashboards: `feedback.md`. Always check `accessibility.md`.
2. Find the closest example in `references/examples.md` and read its source files under `references/source/`. Reuse its structure and patterns instead of inventing new ones.
3. Use stock Nuxt UI components with their default look. Do not restyle them unless a guideline requires it.
4. Before you finish, check the change against each rule in the guideline pages you read, and fix anything that does not follow them.

## Notes

- The example sources are complete files from a working Nuxt app. Their data is sample data held in composables; replace it with the app's real data source.
- If the app is not set up yet (theme colors, fonts, app config), use the `awecode-setup` skill first.
- If a guideline conflicts with a user request, follow the user and say which rule the change departs from.
