<template>
  <div class="space-y-16">
    <!-- 1. Layout & Structural Foundations -->
    <section>
      <GuidelinesHeading
        :level="2"
        title="Layout & structural foundations"
      />
      <div class="space-y-10">
        <!-- Spacing Scale -->
        <GuidelinesRule title="Spacing scale">
          <p>
            All layouts use the <strong>4px/8px</strong> grid system (Tailwind's default). Maintain visual rhythm by using consistent even-numbered gaps like <code class="bg-muted/20 px-1 py-0.5 rounded">gap-4</code> (16px) or <code class="bg-muted/20 px-1 py-0.5 rounded">gap-6</code> (24px) for component spacing. This 4px multiplier strictly applies to internal padding (<code class="bg-muted/20 px-1 py-0.5 rounded">p-*</code>) and external margins (<code class="bg-muted/20 px-1 py-0.5 rounded">m-*</code>) as well. Avoid odd numbers.
          </p>
        </GuidelinesRule>

        <!-- Z-Index -->
        <GuidelinesRule title="Z-index hierarchy">
          <p class="mb-3">
            The following standardized z-index scale is strictly enforced to prevent overlapping components and visual bugs:
          </p>
          <ul class="space-y-2 list-none">
            <li class="flex items-center gap-2">
              <code class="bg-muted/20 px-1.5 py-0.5 rounded text-xs font-mono">z-40</code> Dropdowns
            </li>
            <li class="flex items-center gap-2">
              <code class="bg-muted/20 px-1.5 py-0.5 rounded text-xs font-mono">z-50</code> Sticky headers
            </li>
            <li class="flex items-center gap-2">
              <code class="bg-muted/20 px-1.5 py-0.5 rounded text-xs font-mono">z-[100]</code> Modals
            </li>
            <li class="flex items-center gap-2">
              <code class="bg-muted/20 px-1.5 py-0.5 rounded text-xs font-mono">z-[200]</code> Toasts
            </li>
          </ul>
        </GuidelinesRule>

        <!-- Max Widths -->
        <GuidelinesRule title="Max widths">
          <p class="mb-3">
            Use the following standardized container widths based on the content context:
          </p>
          <ul class="space-y-3 list-none">
            <li>
              <strong class="block mb-1">Prose/reading</strong>
              Use <code class="bg-muted/20 px-1 py-0.5 rounded">max-w-3xl</code> (768px) to maintain an optimal reading line length.
            </li>
            <li>
              <strong class="block mb-1">Dashboards</strong>
              Use <code class="bg-muted/20 px-1 py-0.5 rounded">max-w-7xl</code> (1280px) or full fluid width for dense data tables and metrics.
            </li>
            <li>
              <strong class="block mb-1">Forms</strong>
              Use <code class="bg-muted/20 px-1 py-0.5 rounded">max-w-3xl</code> (768px), aligned to the start of the content area rather than centered, so the form shares its left edge with the list it came from. Use <code class="bg-muted/20 px-1 py-0.5 rounded">max-w-5xl</code> (1024px) only when the form contains a line-items table, which needs the extra room for its columns.
            </li>
          </ul>
        </GuidelinesRule>

        <!-- App Shell -->
        <GuidelinesRule title="App shell">
          <p class="mb-3">
            Apps have a sidebar on the left and one panel per page.
          </p>
          <ul class="space-y-2 list-disc pl-5">
            <li>The sidebar holds the app name, the search button for the command menu, the main pages in groups, settings at the bottom, and the user menu in the footer.</li>
            <li>Sidebar labels are visible by default. Icons alone are only for the collapsed state.</li>
            <li>It collapses to icons, with tooltips that show each page's name and shortcut. The collapse button sits at the start of each page's top bar.</li>
            <li>It can be resized by dragging its edge. Because the collapse button changes it without dragging, this meets the accessibility rule on dragging.</li>
            <li>Each page's top bar shows its title. Detail pages show a breadcrumb back to their list, such as "Orders > ORD-1048". The breadcrumb is navigation, never part of a heading, so the page's main heading, such as the record's name, sits below the top bar. When the top bar already shows that name, the heading can be visually hidden, for screen readers only. On small screens the sidebar opens as a menu.</li>
            <li><strong>Page header:</strong> the title or breadcrumb, then the record's status, then the actions on the right: outline or ghost buttons, then at most one solid main action, such as Record payment, then the "…" menu last. The menu holds whatever did not fit before it. This keeps the status in view on arrival at any width, and the next step too on larger screens. Any action, button or link, can also appear in the page where it fits, such as Record payment under the balance due. On tablets, the buttons shrink to icons with accessible labels. On phones, keep only the title, the status and the "…" menu, and move every action into the menu.</li>
            <li>Tabs and section links sit in one row. When they do not fit on small screens, show them as a select instead of a row that scrolls sideways, because people miss the links hidden past the edge.</li>
          </ul>
        </GuidelinesRule>

        <GuidelinesRule title="Border radii">
          <p>
            Use a constrained border-radius scale to maintain a professional yet approachable aesthetic. With Nuxt UI configuration, the global default is <code class="bg-muted/20 px-1 py-0.5 rounded">0.2rem</code> via the <code class="bg-muted/20 px-1 py-0.5 rounded">--ui-radius</code> variable. Ensure consistency across cards, inputs, and modals.
          </p>
        </GuidelinesRule>

        <!-- Shadows & Elevations -->
        <GuidelinesRule title="Surfaces & elevation">
          <p>
            Keep page surfaces flat. Separate regions with borders (<code class="bg-muted/20 px-1 py-0.5 rounded">border-default</code>) and background shifts (<code class="bg-muted/20 px-1 py-0.5 rounded">bg-elevated</code>) rather than adding shadows or nesting cards. Menus, popovers, modals, and toasts already carry their own elevation in Nuxt UI, so leave those as they are.
          </p>
        </GuidelinesRule>
      </div>
    </section>
  </div>
</template>
