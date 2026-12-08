# Awecode design system

Guidelines, configuration and example pages for back-office apps built with [Nuxt UI](https://ui.nuxt.com).

- [Guidelines](https://awecode.com/design-system/guidelines): color, typography, layout, writing, interaction, components, feedback and accessibility.
- [Examples](https://awecode.com/design-system/examples): working pages, such as a data table, forms, an invoice, settings and an import wizard. Three color themes can be tried there.
- [Configuration](https://awecode.com/design-system/config): theme files for Nuxt UI and Tailwind CSS v4.

## Skills for coding agents

The guidelines, examples and configuration are also available as agent skills for Claude Code, Codex, Cursor, Antigravity and other agents:

```bash
npx skills add awecode/design-system
```

- `awecode-setup` sets up the theme colors, fonts and app config.
- `awecode-ui` builds pages and components that follow the guidelines.
- `awecode-ui-review` checks code and copy against every guideline.

The skills in `skills/` are generated from the site. Do not edit them by hand. After changing the guidelines, examples or configuration, run:

```bash
pnpm skills
```

`pnpm skills:check` fails when `skills/` does not match the site.

## Development

```bash
pnpm install
pnpm dev
```

The site runs at `http://localhost:3000/design-system/`. Before committing, run `pnpm lint`, `pnpm typecheck` and `pnpm skills:check`.

## License

[MIT](LICENSE)
