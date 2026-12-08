# Foundations

Color, typography, spacing, layers, widths, the app shell, radii and surfaces.

Source: https://awecode.com/design-system/guidelines/foundations

## Core visual identity

### Color palette

Our primary UI color is a warm terracotta/copper (hue ~39), in the default Awecode Terracotta theme. Two other themes change it: Balanced Blue (with info in violet, so it does not match the primary) and Neutral Black (near-black, with blue links). Three themes are available in the design system examples at [awecode.com/design-system/examples](https://awecode.com/design-system/examples). Neutral colors map exclusively to warm stone grays. Semantic colors (success, warning, error, info) communicate system state.

### Typography

Our typographic scale is designed for readability and clear hierarchy, using three primary font families:

- **UI, content & app headings:** [Fira Sans](https://fonts.google.com/specimen/Fira+Sans) (Sans-serif), with [Mukta](https://fonts.google.com/specimen/Mukta) for Nepali (Devanagari)
- **Docs & marketing headings:** [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4) (Serif, semibold)
- **Data & Code:** [Fira Code](https://fonts.google.com/specimen/Fira+Code) (Monospace)

In app interfaces, body text is `14px` and headings are sans-serif in semibold (600). Docs and marketing pages use a `16px` base with a `1.5` line height and semibold serif headings.

Need to apply these brand colors and fonts to your Nuxt or Tailwind project? Grab the ready-to-use theme tokens and configuration files.

[View configuration](https://awecode.com/design-system/config)

## Layout & structural foundations

### Spacing scale

All layouts use the **4px/8px** grid system (Tailwind's default). Maintain visual rhythm by using consistent even-numbered gaps like `gap-4` (16px) or `gap-6` (24px) for component spacing. This 4px multiplier strictly applies to internal padding (`p-*`) and external margins (`m-*`) as well. Avoid odd numbers.

### Z-index hierarchy

The following standardized z-index scale is strictly enforced to prevent overlapping components and visual bugs:

- `z-40` Dropdowns
- `z-50` Sticky headers
- `z-[100]` Modals
- `z-[200]` Toasts

### Max widths

Use the following standardized container widths based on the content context:

- **Prose/reading** Use `max-w-3xl` (768px) to maintain an optimal reading line length.
- **Dashboards** Use `max-w-7xl` (1280px) or full fluid width for dense data tables and metrics.
- **Forms** Use `max-w-3xl` (768px), aligned to the start of the content area rather than centered, so the form shares its left edge with the list it came from. Use `max-w-5xl` (1024px) only when the form contains a line-items table, which needs the extra room for its columns.

### App shell

Apps have a sidebar on the left and one panel per page.

- The sidebar holds the app name, the search button for the command menu, the main pages in groups, settings at the bottom, and the user menu in the footer.
- Sidebar labels are visible by default. Icons alone are only for the collapsed state.
- It collapses to icons, with tooltips that show each page's name and shortcut. The collapse button sits at the start of each page's top bar.
- It can be resized by dragging its edge. Because the collapse button changes it without dragging, this meets the accessibility rule on dragging.
- Each page's top bar shows its title. Detail pages show a breadcrumb back to their list, such as "Orders > ORD-1048". The breadcrumb is navigation, never part of a heading, so the page's main heading, such as the record's name, sits below the top bar. When the top bar already shows that name, the heading can be visually hidden, for screen readers only. On small screens the sidebar opens as a menu.
- **Page header:** the title or breadcrumb, then the record's status, then the actions on the right: outline or ghost buttons, then at most one solid main action, such as Record payment, then the "…" menu last. The menu holds whatever did not fit before it. This keeps the status in view on arrival at any width, and the next step too on larger screens. Any action, button or link, can also appear in the page where it fits, such as Record payment under the balance due. On tablets, the buttons shrink to icons with accessible labels. On phones, keep only the title, the status and the "…" menu, and move every action into the menu.
- Tabs and section links sit in one row. When they do not fit on small screens, show them as a select instead of a row that scrolls sideways, because people miss the links hidden past the edge.

### Border radii

Use a constrained border-radius scale to maintain a professional yet approachable aesthetic. With Nuxt UI configuration, the global default is `0.2rem` via the `--ui-radius` variable. Ensure consistency across cards, inputs, and modals.

### Surfaces & elevation

Keep page surfaces flat. Separate regions with borders (`border-default`) and background shifts (`bg-elevated`) rather than adding shadows or nesting cards. Menus, popovers, modals, and toasts already carry their own elevation in Nuxt UI, so leave those as they are.
