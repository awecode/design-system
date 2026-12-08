<script setup lang="ts">
import type { BadgeProps, ContextMenuItem, DropdownMenuItem } from '@nuxt/ui'

const toast = useToast()

const statuses: { label: string, icon: string, color: BadgeProps['color'] }[] = [
  { label: 'Not started', icon: 'i-lucide-circle-dashed', color: 'neutral' },
  { label: 'To do', icon: 'i-lucide-circle', color: 'neutral' },
  { label: 'In progress', icon: 'i-lucide-circle-dot', color: 'warning' },
  { label: 'Done', icon: 'i-lucide-circle-check', color: 'success' },
  { label: 'Canceled', icon: 'i-lucide-circle-x', color: 'neutral' }
]

const rowActions: DropdownMenuItem[][] = [
  [
    { label: 'Edit', icon: 'i-lucide-pencil', kbds: ['E'] },
    { label: 'Duplicate', icon: 'i-lucide-copy', kbds: ['meta', 'D'] }
  ],
  [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', kbds: ['meta', 'backspace'] }]
]

const contextItems: ContextMenuItem[][] = rowActions as ContextMenuItem[][]

const commandGroups = [{
  id: 'actions',
  label: 'Actions',
  items: [
    { label: 'Create order', icon: 'i-lucide-plus', kbds: ['C'] },
    { label: 'Search orders', icon: 'i-lucide-search', kbds: ['/'] }
  ]
}, {
  id: 'navigation',
  label: 'Go to',
  items: [
    { label: 'Orders', icon: 'i-lucide-shopping-cart', kbds: ['G', 'O'] },
    { label: 'Customers', icon: 'i-lucide-users', kbds: ['G', 'C'] }
  ]
}]

function onCommand(item: { label?: string }) {
  if (item?.label) toast.add({ title: `Ran "${item.label}"`, icon: 'i-lucide-command' })
}
</script>

<template>
  <div class="space-y-12">
    <!-- Density & restraint -->
    <section>
      <GuidelinesHeading
        :level="2"
        title="Density & restraint"
      />
      <div class="space-y-10">
        <GuidelinesRule title="Information density">
          <p>
            Keep screens compact by how you lay them out, not by resizing components. Use Nuxt UI's default component sizes (tables use the compact row padding from the shared <code class="bg-muted/20 px-1 py-0.5 rounded">app.config.ts</code>), and get density from layout choices: single-line table rows, secondary details in <code class="bg-muted/20 px-1 py-0.5 rounded">text-muted</code> next to the main value instead of on a new line, no cards nested inside cards, and no large heading above app content when the top bar already shows the page title.
          </p>
        </GuidelinesRule>

        <GuidelinesRule title="Color restraint">
          <p class="mb-4">
            Interface chrome is neutral: backgrounds, borders, navigation, and icons use the neutral scale. Color is reserved for meaning: the one primary action in a view, status, priority, and errors. Do not tint whole sections, and do not use the primary color for decoration such as heading icons or borders.
          </p>
          <div class="rounded-md border border-default p-4 flex items-center gap-2">
            <UButton label="Create order" />
            <UButton
              label="Export"
              color="neutral"
              variant="outline"
            />
            <UButton
              icon="i-lucide-sliders-horizontal"
              color="neutral"
              variant="ghost"
              aria-label="Display options"
            />
          </div>
        </GuidelinesRule>

        <GuidelinesRule title="Status indicators">
          <p class="mb-4">
            Show a status as an outlined badge with a leading icon, so it reads without relying on color. Use the same icon for the same stage across every workflow: dashed circle for not started, empty circle for to do, dotted circle for in progress, check for done, and cross for canceled.
          </p>
          <div class="rounded-md border border-default p-4 flex flex-wrap gap-2">
            <UBadge
              v-for="status in statuses"
              :key="status.label"
              :label="status.label"
              :icon="status.icon"
              :color="status.color"
              variant="outline"
            />
          </div>
        </GuidelinesRule>

        <GuidelinesRule title="Motion">
          <p>
            Interactions should feel instant. Rely on the transitions built into Nuxt UI components and do not add custom animations on top of them. Never hold back a response, navigation, or toast to let an animation finish.
          </p>
        </GuidelinesRule>
      </div>
    </section>

    <!-- Keyboard -->
    <section>
      <GuidelinesHeading
        :level="2"
        title="Keyboard first"
      />
      <div class="space-y-10">
        <GuidelinesRule title="Shortcuts for frequent actions">
          <p class="mb-4">
            Every frequent action gets a shortcut. Use single keys for global actions and a <UKbd value="G" />-then-key sequence for navigation. Shortcuts never fire while the user is typing in a field. People can turn single-key shortcuts off in the user menu, because speech input users dictate words that would trigger them (WCAG 2.1.4). While they are off, hide their hints too. Shortcuts with <UKbd value="meta" /> always work. Give every single-key shortcut a matching command in the command menu, so it stays reachable when single keys are off. In a real app, save the on/off choice with the user's preferences so it follows them to every device. A shortcut is never the only way to do something: every shortcut also has a button, a menu item or a command menu entry.
          </p>
          <ul class="rounded-md border border-default p-4 text-sm space-y-2">
            <li class="flex items-center justify-between">
              <span class="text-muted">Command menu</span><span class="flex gap-1"><UKbd value="meta" /><UKbd value="K" /></span>
            </li>
            <li class="flex items-center justify-between">
              <span class="text-muted">Create in the current view</span><UKbd value="C" />
            </li>
            <li class="flex items-center justify-between">
              <span class="text-muted">Focus search</span><UKbd value="/" />
            </li>
            <li class="flex items-center justify-between">
              <span class="text-muted">Go to a page</span><span class="flex items-center gap-1"><UKbd value="G" /><span class="text-xs text-dimmed">then</span><UKbd value="O" /></span>
            </li>
            <li class="flex items-center justify-between">
              <span class="text-muted">Submit form from any field</span><span class="flex gap-1"><UKbd value="meta" /><UKbd value="enter" /></span>
            </li>
            <li class="flex items-center justify-between">
              <span class="text-muted">Close the top layer</span><UKbd value="escape" />
            </li>
          </ul>
        </GuidelinesRule>

        <GuidelinesRule title="Discoverable shortcuts">
          <p class="mb-4">
            Show the shortcut wherever the action appears: in button tooltips, in menu items, and in the command menu. People learn shortcuts by seeing them next to the action they already use.
          </p>
          <div class="rounded-md border border-default p-4 flex items-center gap-2">
            <UTooltip
              text="Create order"
              :kbds="['C']"
            >
              <UButton
                icon="i-lucide-plus"
                label="Create order"
              />
            </UTooltip>
            <UDropdownMenu :items="rowActions">
              <UButton
                icon="i-lucide-ellipsis"
                color="neutral"
                variant="ghost"
                aria-label="More actions"
              />
            </UDropdownMenu>
          </div>
        </GuidelinesRule>

        <GuidelinesRule title="Command menu">
          <p class="mb-4">
            Every app has a command menu on <UKbd value="meta" /> <UKbd value="K" /> that searches pages and actions. List actions for the current page and selection first, then navigation.
          </p>
          <div class="border border-default rounded-md overflow-hidden">
            <UCommandPalette
              :groups="commandGroups"
              placeholder="Type a command or search…"
              class="h-64"
              @update:model-value="onCommand"
            />
          </div>
        </GuidelinesRule>

        <GuidelinesRule title="Context menus">
          <p class="mb-4">
            Right-clicking a row or card opens the same actions as its <UIcon
              name="i-lucide-ellipsis"
              class="align-middle"
            /> menu, in the same order and with the same shortcuts. Never put an action only in the context menu: it must also be reachable by keyboard and touch.
          </p>
          <UContextMenu :items="contextItems">
            <div class="flex items-center justify-center h-24 border border-dashed border-default rounded-md text-sm text-muted select-none">
              Right-click here
            </div>
          </UContextMenu>
        </GuidelinesRule>
      </div>
    </section>
  </div>
</template>
