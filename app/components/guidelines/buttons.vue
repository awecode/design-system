<script setup>
const saveOptions = [
  [
    { label: 'Save and Add Another', icon: 'i-lucide-plus' },
    { label: 'Save and Continue', icon: 'i-lucide-arrow-right' }
  ],
  [
    { label: 'Save as Draft', icon: 'i-lucide-file-edit' }
  ]
]
</script>

<template>
  <!-- Buttons & CTAs -->
  <section class="space-y-6">
    <GuidelinesHeading
      :level="2"
      title="Buttons & calls to action (CTAs)"
    />
    <div class="space-y-10">
      <!-- Primary vs Secondary -->
      <GuidelinesRule title="Primary vs. secondary actions">
        <p class="mb-4 flex-grow">
          Establish a clear visual hierarchy by restricting interfaces to a single primary action per view or form. Use the <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">solid</code> primary variant to draw focus to the main objective, and use <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">outline</code> or <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">soft</code> secondary variants for all other actions.
        </p>
        <div class="rounded-md border border-default p-4 flex gap-3">
          <UButton
            label="Save changes"
          />
          <UButton
            label="Export data"
            color="neutral"
            variant="outline"
          />
        </div>
      </GuidelinesRule>

      <!-- Ghost Variant -->
      <GuidelinesRule title="The ghost variant">
        <p class="mb-4 flex-grow">
          Use the <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">ghost</code> variant for actions of low importance, such as "Cancel", "Back", or "Skip". This reduces visual clutter while ensuring the action remains accessible without competing with primary or secondary objectives.
        </p>
        <div class="rounded-md border border-default p-4 flex items-center gap-3">
          <UButton
            label="Send request"
          />
          <UButton
            label="Cancel"
            color="neutral"
            variant="ghost"
          />
        </div>
      </GuidelinesRule>

      <!-- Dropdown Actions -->
      <GuidelinesRule title="Split buttons & dropdowns">
        <p class="mb-4 flex-grow">
          Use split buttons when you have more than two related tasks. They keep the primary action instantly accessible, while grouping alternatives in a dropdown. The main button triggers the default action (such as “Save”), and the chevron opens less common options.
        </p>
        <div class="rounded-md border border-default p-4 flex gap-3">
          <UFieldGroup>
            <UButton label="Save changes" />

            <UDropdownMenu
              :items="saveOptions"
            >
              <UButton
                icon="i-lucide-chevron-down"
                aria-label="More save options"
                class="border-l border-white/20"
              />
            </UDropdownMenu>
          </UFieldGroup>
        </div>
      </GuidelinesRule>

      <!-- Icon Buttons -->
      <GuidelinesRule title="Icons within buttons">
        <p class="mb-4 flex-grow">
          Enhance button scannability by including a leading or trailing icon, but avoid overusing them. When using a standalone icon button without a label, always pair it with a tooltip and an <code class="bg-muted/20 px-1 py-0.5 rounded font-mono text-xs">aria-label</code> for accessibility.
        </p>
        <div class="rounded-md border border-default p-4 flex gap-3 items-center">
          <UButton
            label="Download"
            icon="i-lucide-download"
          />
          <UButton
            label="Next step"
            trailing-icon="i-lucide-arrow-right"
            color="neutral"
            variant="outline"
          />
        </div>
      </GuidelinesRule>
    </div>
  </section>
</template>
