<script setup lang="ts">
import type { ContextMenuItem, DropdownMenuItem } from '@nuxt/ui'

const toast = useToast()

const statuses = [
  { label: 'Not started', icon: 'i-lucide-circle-dashed', class: 'text-dimmed' },
  { label: 'To do', icon: 'i-lucide-circle', class: 'text-muted' },
  { label: 'In progress', icon: 'i-lucide-circle-dot', class: 'text-warning' },
  { label: 'Done', icon: 'i-lucide-circle-check', class: 'text-success' },
  { label: 'Cancelled', icon: 'i-lucide-circle-x', class: 'text-dimmed' }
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
      <h3 class="text-xl font-bold mb-4 pb-2">
        Density & Restraint
      </h3>
      <div class="grid md:grid-cols-2 gap-6">
        <UCard variant="outline">
          <h4 class="font-bold mb-2 flex items-center gap-2">
            <UIcon
              name="i-lucide-rows-3"
              class="text-muted size-5"
            />
            Information Density
          </h4>
          <p class="text-sm text-muted mb-4">
            Default to compact. Body text is 14px (<code class="bg-muted/20 px-1 py-0.5 rounded">text-sm</code>) and metadata is 12px (<code class="bg-muted/20 px-1 py-0.5 rounded">text-xs</code>) in <code class="bg-muted/20 px-1 py-0.5 rounded">text-muted</code>. Controls use the default <code class="bg-muted/20 px-1 py-0.5 rounded">md</code> size (32px) and list rows stay between 36px and 44px. Build hierarchy with weight and color rather than size: inside an app, the page title lives in the top bar at body size, not as a large heading above the content.
          </p>
          <div class="border-t border-default pt-4 divide-y divide-default text-sm">
            <div
              v-for="n in 3"
              :key="n"
              class="flex items-center gap-3 h-9 px-2 hover:bg-elevated rounded-md"
            >
              <span class="text-xs text-muted w-16 tabular-nums">ORD-104{{ n }}</span>
              <span class="flex-1 truncate text-highlighted">Order for customer {{ n }}</span>
              <span class="text-xs text-muted">Oct {{ 10 + n }}</span>
            </div>
          </div>
        </UCard>

        <UCard variant="outline">
          <h4 class="font-bold mb-2 flex items-center gap-2">
            <UIcon
              name="i-lucide-palette"
              class="text-muted size-5"
            />
            Color Restraint
          </h4>
          <p class="text-sm text-muted mb-4">
            Interface chrome is neutral: backgrounds, borders, navigation, and icons use the neutral scale. Color is reserved for meaning: the one primary action in a view, status, priority, and errors. Do not tint whole sections, and do not use the primary color for decoration such as heading icons or borders.
          </p>
          <div class="border-t border-default pt-4 flex items-center gap-2">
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
        </UCard>

        <UCard variant="outline">
          <h4 class="font-bold mb-2 flex items-center gap-2">
            <UIcon
              name="i-lucide-circle-dot"
              class="text-muted size-5"
            />
            Status Indicators
          </h4>
          <p class="text-sm text-muted mb-4">
            Show a status as an icon followed by its label, with color on the icon only. Use the same icon shape for the same stage across every workflow: dashed circle for not started, empty circle for to do, dotted circle for in progress, check for done, and cross for cancelled. Keep pill badges for counts and short tags.
          </p>
          <div class="border-t border-default pt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <span
              v-for="status in statuses"
              :key="status.label"
              class="inline-flex items-center gap-1.5"
            >
              <UIcon
                :name="status.icon"
                class="size-4"
                :class="status.class"
              />
              {{ status.label }}
            </span>
          </div>
        </UCard>

        <UCard variant="outline">
          <h4 class="font-bold mb-2 flex items-center gap-2">
            <UIcon
              name="i-lucide-zap"
              class="text-muted size-5"
            />
            Motion
          </h4>
          <p class="text-sm text-muted">
            Interactions should feel instant. Keep transitions between 100ms and 150ms with an ease-out curve, animate only opacity and transform, and never hold back a response to finish an animation. Hover feedback is a subtle background tint (<code class="bg-muted/20 px-1 py-0.5 rounded">hover:bg-elevated</code>), never a change in size or position.
          </p>
        </UCard>
      </div>
    </section>

    <!-- Keyboard -->
    <section>
      <h3 class="text-xl font-bold mb-4 pb-2">
        Keyboard First
      </h3>
      <div class="grid md:grid-cols-2 gap-6">
        <UCard variant="outline">
          <h4 class="font-bold mb-2 flex items-center gap-2">
            <UIcon
              name="i-lucide-keyboard"
              class="text-muted size-5"
            />
            Shortcuts for Frequent Actions
          </h4>
          <p class="text-sm text-muted mb-4">
            Every frequent action gets a shortcut. Use single keys for global actions and a <UKbd value="G" />-then-key sequence for navigation. Shortcuts never fire while the user is typing in a field. Register them with <code class="bg-muted/20 px-1 py-0.5 rounded">defineShortcuts</code>.
          </p>
          <ul class="border-t border-default pt-4 text-sm space-y-2">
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
        </UCard>

        <UCard variant="outline">
          <h4 class="font-bold mb-2 flex items-center gap-2">
            <UIcon
              name="i-lucide-eye"
              class="text-muted size-5"
            />
            Discoverable Shortcuts
          </h4>
          <p class="text-sm text-muted mb-4">
            Show the shortcut wherever the action appears: in button tooltips (<code class="bg-muted/20 px-1 py-0.5 rounded">UTooltip</code> <code class="bg-muted/20 px-1 py-0.5 rounded">kbds</code>), in menu items, and in the command menu. People learn shortcuts by seeing them next to the action they already use.
          </p>
          <div class="border-t border-default pt-4 flex items-center gap-2">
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
        </UCard>

        <UCard variant="outline">
          <h4 class="font-bold mb-2 flex items-center gap-2">
            <UIcon
              name="i-lucide-command"
              class="text-muted size-5"
            />
            Command Menu
          </h4>
          <p class="text-sm text-muted mb-4">
            Every app has a command menu on <UKbd value="meta" /> <UKbd value="K" /> that searches pages and actions. List actions for the current page and selection first, then navigation. Use <code class="bg-muted/20 px-1 py-0.5 rounded">UDashboardSearch</code> in dashboards or <code class="bg-muted/20 px-1 py-0.5 rounded">UCommandPalette</code> elsewhere.
          </p>
          <div class="border border-default rounded-md overflow-hidden">
            <UCommandPalette
              :groups="commandGroups"
              placeholder="Type a command or search..."
              class="h-64"
              @update:model-value="onCommand"
            />
          </div>
        </UCard>

        <UCard variant="outline">
          <h4 class="font-bold mb-2 flex items-center gap-2">
            <UIcon
              name="i-lucide-mouse-pointer-2"
              class="text-muted size-5"
            />
            Context Menus
          </h4>
          <p class="text-sm text-muted mb-4">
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
        </UCard>
      </div>
    </section>
  </div>
</template>
