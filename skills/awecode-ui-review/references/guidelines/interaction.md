# Interaction

Density, color restraint, status, motion, keyboard shortcuts, and menus.

Source: https://awecode.com/design-system/guidelines/interaction

## Density & restraint

### Information density

Keep screens compact by how you lay them out, not by resizing components. Use Nuxt UI's default component sizes (tables use the compact row padding from the shared `app.config.ts`), and get density from layout choices: single-line table rows, secondary details in `text-muted` next to the main value instead of on a new line, no cards nested inside cards, and no large heading above app content when the top bar already shows the page title.

### Color restraint

Interface chrome is neutral: backgrounds, borders, navigation, and icons use the neutral scale. Color is reserved for meaning: the one primary action in a view, status, priority, and errors. Do not tint whole sections, and do not use the primary color for decoration such as heading icons or borders.

### Status indicators

Show a status as an outlined badge with a leading icon, so it reads without relying on color. Use the same icon for the same stage across every workflow: dashed circle for not started, empty circle for to do, dotted circle for in progress, check for done, and cross for canceled.

### Motion

Interactions should feel instant. Rely on the transitions built into Nuxt UI components and do not add custom animations on top of them. Never hold back a response, navigation, or toast to let an animation finish.

## Keyboard first

### Shortcuts for frequent actions

Every frequent action gets a shortcut. Use single keys for global actions and a `G`-then-key sequence for navigation. Shortcuts never fire while the user is typing in a field. People can turn single-key shortcuts off in the user menu, because speech input users dictate words that would trigger them (WCAG 2.1.4). While they are off, hide their hints too. Shortcuts with `Ctrl or ⌘` always work. Give every single-key shortcut a matching command in the command menu, so it stays reachable when single keys are off. In a real app, save the on/off choice with the user's preferences so it follows them to every device. A shortcut is never the only way to do something: every shortcut also has a button, a menu item or a command menu entry.

- Command menu: `Ctrl or ⌘` `K`
- Create in the current view: `C`
- Focus search: `/`
- Go to a page: `G` then `O`
- Submit form from any field: `Ctrl or ⌘` `Enter`
- Close the top layer: `Esc`

### Discoverable shortcuts

Show the shortcut wherever the action appears: in button tooltips, in menu items, and in the command menu. People learn shortcuts by seeing them next to the action they already use.

### Command menu

Every app has a command menu on `Ctrl or ⌘` `K` that searches pages and actions. List actions for the current page and selection first, then navigation.

### Context menus

Right-clicking a row or card opens the same actions as its "…" menu, in the same order and with the same shortcuts. Never put an action only in the context menu: it must also be reachable by keyboard and touch.
