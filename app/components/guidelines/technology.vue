<template>
  <!-- Technology Stack -->
  <section>
    <GuidelinesHeading
      :level="2"
      title="Preferred libraries"
    />
    <div class="space-y-10">
      <GuidelinesRule title="Nuxt UI">
        <p>
          Our primary component library. Design system is heavily based on this. Used for almost all our web applications and digital interfaces to ensure consistency and speed. Use components with their default sizes, variants, and styles, and customize one only when the default genuinely falls short.
        </p>
      </GuidelinesRule>

      <GuidelinesRule title="Lucide icons">
        <p>
          Standard UI actions use
          <a
            href="https://lucide.dev/icons/"
            target="_blank"
            class="text-link underline font-medium"
          >Lucide</a>. Use
          <a
            href="https://simpleicons.org/"
            target="_blank"
            class="text-link underline font-medium"
          >Simple Icons</a> strictly for brand logos or when Lucide is insufficient. Use other icon sets if these two do not suffice.
        </p>
      </GuidelinesRule>

      <GuidelinesRule title="Quasar framework">
        <p>
          Reserved for a few enterprise software where its comprehensive components accelerate development.
        </p>
      </GuidelinesRule>
    </div>
  </section>
</template>
