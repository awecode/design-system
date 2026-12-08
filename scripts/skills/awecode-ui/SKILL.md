---
name: awecode-ui
description: Build and change back-office user interfaces (dashboards, tables, forms, detail pages, settings, imports, sign-in and error pages) that follow the Awecode design system. Use when creating or editing pages, components, copy, or layouts in an app that uses the Awecode design system, or when the user mentions Awecode UI, guidelines, or design system.
---

# Awecode UI

The Awecode design system is a set of guidelines and working examples for back-office apps. Follow it for every interface change.

## How to work

1. Read `references/guidelines/overview.md`, then the guideline pages that apply to the task. Writing copy: `writing.md`. Shortcuts, menus, status and motion: `interaction.md`. Layout and colors: `foundations.md`. Buttons, tables, forms: `components.md`. Toasts, empty and loading states, dashboards: `feedback.md`. Always check `accessibility.md`.
2. Find the closest example in `references/examples.md` and read its source files under `references/source/`. Reuse its structure and patterns instead of inventing new ones. The examples are written in Vue; in another framework, follow what they do, not their code.
3. Use the app's component library with its default look. Do not restyle components unless a guideline requires it.
4. Before you finish, check the change against each rule in the guideline pages you read, and fix anything that does not follow them.

## Notes

- The example sources are complete files from a working app. Their data is sample data held in composables; replace it with the app's real data source.
- If the app is not set up yet (theme colors, fonts, app config), use the `awecode-setup` skill first.
- If a guideline conflicts with a user request, follow the user and say which rule the change departs from.
