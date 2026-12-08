<template>
  <!-- Brand Voice & Naming -->
  <section>
    <GuidelinesHeading
      :level="2"
      title="Brand naming & terminology"
    />

    <div class="space-y-10">
      <GuidelinesRule title="Writing the brand name">
        <p>
          The brand name is a proper noun and should always be written with a single upper-case 'A', accompanied by lower-case letters.
        </p>

        <div class="max-w-xl space-y-3">
          <UAlert
            title="Correct"
            color="success"
            variant="outline"
            icon="i-lucide-check-circle-2"
          >
            <template #description>
              <p class="font-mono text-sm mt-1 text-emerald-700 dark:text-emerald-400">
                Awecode
              </p>
            </template>
          </UAlert>

          <UAlert
            title="Incorrect"
            color="error"
            variant="outline"
            icon="i-lucide-x-circle"
          >
            <template #description>
              <div class="flex flex-wrap gap-4 mt-1 text-rose-700 dark:text-rose-400">
                <span class="font-mono text-sm line-through opacity-80">awecode</span>
                <span class="font-mono text-sm line-through opacity-80">AweCode</span>
                <span class="font-mono text-sm line-through opacity-80">awe code</span>
              </div>
            </template>
          </UAlert>
        </div>
      </GuidelinesRule>

      <GuidelinesRule title="Casing exceptions">
        <div class="max-w-xl">
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div class="border border-default p-3 rounded-md shadow-sm">
              <p class="text-xs text-muted mb-1 uppercase tracking-wider font-semibold">
                Logo imagery
              </p>
              <p class="font-mono font-medium">
                AWECODE
              </p>
            </div>
            <div class="bg-background border border-default p-3 rounded-md shadow-sm">
              <p class="text-xs text-muted mb-1 uppercase tracking-wider font-semibold">
                Domains and email
              </p>
              <p class="font-mono font-medium">
                awecode.com
              </p>
            </div>
          </div>
        </div>
      </GuidelinesRule>

      <GuidelinesRule title="Legal entities">
        <p>
          Use these exact names on all legal papers, official letters, and financial vouchers:
        </p>
        <ul class="list-disc ps-5 space-y-1 font-medium">
          <li>Awecode Solutions Pvt Ltd</li>
          <li>Awecode LLC</li>
        </ul>
      </GuidelinesRule>
    </div>
  </section>
</template>
