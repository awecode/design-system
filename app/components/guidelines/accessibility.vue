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
      <UCard
        class="flex flex-col"
      >
        <h3 class="font-bold flex items-center gap-2 mb-2">
          <UIcon
            name="i-lucide-contrast"
            class="text-muted"
          /> Contrast ratio
        </h3>
        <p class="text-sm text-muted">
          Ensure all UI elements meet <NuxtLink
            to="https://www.w3.org/TR/WCAG22/#contrast-minimum"
            target="_blank"
            class="text-primary underline"
          >WCAG 2.2 AA</NuxtLink> contrast requirements, maintaining a minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text and UI components in both light and dark modes.
        </p>
        <p class="text-sm text-muted mt-3">
          <strong>Never use color alone to carry meaning.</strong> Pair it with text or an icon: status badges have a label, chart lines have a legend or direct labels, errors have a message, and destructive buttons name what they do. Red and our primary color can look alike to people with red-green color blindness.
        </p>
      </UCard>

      <UCard
        class="bg-elevated/50 flex flex-col"
      >
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-message-square"
            class="text-muted"
          /> Icons & tooltips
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

      <!-- Alt Text -->
      <UCard
        class="flex flex-col"
      >
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-image"
            class="text-muted size-5"
          />
          Image alt text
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
              /> Meaningful image
            </span>
            <code class="block text-xs bg-muted/20 p-2 rounded font-mono text-muted overflow-x-auto whitespace-nowrap">
              &lt;img src="revenue-chart.png" alt="Revenue grew 18% from July to September" /&gt;
            </code>
          </div>
          <div class="space-y-1">
            <span class="text-xs font-semibold flex items-center gap-1">
              <UIcon
                name="i-lucide-check-circle-2"
                class="text-success"
              /> Decorative image
            </span>
            <code class="block text-xs bg-muted/20 p-2 rounded font-mono text-muted overflow-x-auto whitespace-nowrap">
              &lt;img src="background-blob.svg" alt="" /&gt;
            </code>
          </div>
        </div>
      </UCard>

      <UCard>
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-list-checks"
            class="text-muted"
          /> More checks
        </h3>
        <p class="text-sm text-muted mb-3">
          Nuxt UI components handle keyboard use, focus, and names for their own parts. These depend on how you build the page.
        </p>
        <ul class="text-sm text-muted space-y-2 list-disc pl-5">
          <li><strong>Target size.</strong> Controls are at least 24 by 24 pixels, or a 24-pixel circle centered on a smaller one touches nothing else you can click. Checkboxes and radios are 16 pixels by default: with a label they pass, because the label is clickable too, and a row checkbox in a table passes when it has its own column.</li>
          <li><strong>Consistent help.</strong> Help links and contact details stay in the same place on every page.</li>
          <li><strong>Do not ask twice.</strong> Prefill what people already entered in the same flow, as choosing a party fills in the invoice.</li>
          <li><strong>Sign-in without puzzles.</strong> No memory tests or CAPTCHAs. Allow pasting passwords and one-time codes, and work with password managers.</li>
          <li><strong>Muted text on light surfaces.</strong> Use muted text on the default background or on lightly tinted surfaces, not on solid gray panels, where it falls just under the 4.5:1 text minimum.</li>
          <li><strong>Reduced motion.</strong> If you add your own animation, turn it off when the person has asked for reduced motion (<code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">prefers-reduced-motion</code>).</li>
          <li><strong>Floating bars.</strong> When a bar floats over a scrolling list, add bottom scroll padding the height of the bar, so keyboard focus never lands behind it.</li>
        </ul>
      </UCard>

      <UCard>
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-megaphone"
            class="text-muted"
          /> Focus and announcements
        </h3>
        <p class="text-sm text-muted mb-3">
          When something changes on screen, screen reader and keyboard users must learn about it too.
        </p>
        <ul class="text-sm text-muted space-y-2 list-disc pl-5">
          <li><strong>Page changes.</strong> Give every page its own title and announce it when the page changes (in Nuxt, <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">&lt;NuxtRouteAnnouncer /&gt;</code> does this).</li>
          <li><strong>Replaced content.</strong> When the content that had focus is replaced, such as the next wizard step, move focus to its heading. Give the heading <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">tabindex="-1"</code>. Focus must never drop back to the top of the page.</li>
          <li><strong>Status messages.</strong> Put result counts ("Showing 1-25 of 140 orders") and short confirmations in <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">role="status"</code>, so they are read without moving focus. Use <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">role="alert"</code> only for errors that stop the task.</li>
          <li><strong>Field errors.</strong> Tie each field to its error text with <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">aria-describedby</code>, so the error is read with the field.</li>
          <li><strong>Loading.</strong> Mark a region that is loading with <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">aria-busy="true"</code> until its content arrives.</li>
          <li><strong>Skip link.</strong> Make the first focusable element a "Skip to content" link that is visible when focused.</li>
        </ul>
      </UCard>
    </div>
  </section>
</template>
