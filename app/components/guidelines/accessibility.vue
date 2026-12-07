<template>
  <!-- Advanced Accessibility (a11y) -->
  <section class="space-y-6">
    <h2 class="text-2xl font-bold flex items-center gap-2 mb-6 pb-4">
      <UIcon
        name="i-lucide-accessibility"
        class="size-6 text-muted"
      />
      Accessibility (a11y)
    </h2>
    <div class="grid md:grid-cols-2 gap-6">
      <!-- Alt Text -->
      <UCard
        class="flex flex-col"
      >
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-image"
            class="text-muted size-5"
          />
          Image Alt Text
        </h3>
        <p class="text-sm text-muted mb-4 flex-grow">
          Provide descriptive <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">alt</code> text for all meaningful images to support screen readers. For purely decorative images that do not convey essential information, strictly use an empty <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">alt=""</code> attribute so assistive technologies can safely skip them.
        </p>
        <div class="border-t border-default pt-4 flex flex-col gap-3">
          <div class="space-y-1">
            <span class="text-xs font-semibold flex items-center gap-1">
              <UIcon
                name="i-lucide-check-circle-2"
                class="text-success"
              /> Meaningful Image
            </span>
            <code class="block text-xs bg-muted/20 p-2 rounded font-mono text-muted overflow-x-auto whitespace-nowrap">
              &lt;img src="revenue-chart.png" alt="Q3 Revenue Growth Chart" /&gt;
            </code>
          </div>
          <div class="space-y-1">
            <span class="text-xs font-semibold flex items-center gap-1">
              <UIcon
                name="i-lucide-check-circle-2"
                class="text-success"
              /> Decorative Image
            </span>
            <code class="block text-xs bg-muted/20 p-2 rounded font-mono text-muted overflow-x-auto whitespace-nowrap">
              &lt;img src="background-blob.svg" alt="" /&gt;
            </code>
          </div>
        </div>
      </UCard>

      <UCard
        class="flex flex-col"
      >
        <h3 class="font-bold flex items-center gap-2 mb-2">
          <UIcon
            name="i-lucide-contrast"
            class="text-muted"
          /> Contrast Ratio
        </h3>
        <p class="text-sm text-muted">
          Ensure all UI elements meet <NuxtLink
            to="https://www.w3.org/TR/WCAG22/#contrast-minimum"
            target="_blank"
            class="text-primary underline"
          >WCAG 2.2 AA</NuxtLink> contrast requirements, maintaining a minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text and UI components in both light and dark modes.
        </p>
      </UCard>

      <UCard
        class="bg-elevated/50 flex flex-col"
      >
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-message-square"
            class="text-muted"
          /> Icons & Tooltips
        </h3>
        <p class="text-sm text-muted mb-3">
          Use a tooltip for icons without text. Include an `aria-label` to suggest screen readers what the icon does.
        </p>
        <UTooltip text="Settings">
          <UButton
            icon="i-lucide-settings"
            aria-label="Settings"
            color="neutral"
            variant="ghost"
          />
        </UTooltip>
      </UCard>

      <UCard>
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-list-checks"
            class="text-muted"
          /> New in WCAG 2.2
        </h3>
        <p class="text-sm text-muted mb-3">
          Six checks that <NuxtLink
            to="https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/"
            target="_blank"
            class="text-primary underline"
          >WCAG 2.2</NuxtLink> added at levels A and AA.
        </p>
        <ul class="text-sm text-muted space-y-2 list-disc pl-5">
          <li><strong>Focus not obscured.</strong> Sticky headers, floating bars and toasts must not fully cover the element that has keyboard focus.</li>
          <li><strong>Dragging.</strong> Anything done by dragging also works with a click or tap. The dashboard sidebar can be resized by dragging and also collapses with a button, so it meets this.</li>
          <li><strong>Target size.</strong> Click and tap targets are at least 24 by 24 pixels, or have that much empty space around them.</li>
          <li><strong>Consistent help.</strong> Help links and contact details stay in the same place on every page.</li>
          <li><strong>Redundant entry.</strong> Don't ask for something twice in the same flow. Prefill what people already entered, as choosing a party fills in the invoice.</li>
          <li><strong>Accessible sign-in.</strong> No puzzles or memory tests. Allow pasting passwords and one-time codes, and work with password managers.</li>
        </ul>
      </UCard>
    </div>
  </section>
</template>
