<script setup lang="ts">
import { useClipboard } from '@vueuse/core'

usePageSeo({
  title: 'Skills',
  description: 'Awecode\'s Design System as Skills for Coding Agents and IDEs.'
})

const installCommand = 'npx skills add awecode/design-system'

const agentNote = `## Design system

This app follows the Awecode design system. Use the awecode-ui skill for every interface change, and the awecode-ui-review skill to check the result.`

const skills = [
  {
    name: 'awecode-setup',
    description: 'Sets up the theme colors, fonts and app config in a Nuxt UI or Tailwind project, including the three color themes.'
  },
  {
    name: 'awecode-ui',
    description: 'Builds pages and components that follow the guidelines, with the full source of every example page as a reference.'
  },
  {
    name: 'awecode-ui-review',
    description: 'Checks code and copy against every guideline and lists each deviation with its file, line, rule and fix.'
  }
]

const { copy } = useClipboard()
const toast = useToast()

function copyText(text: string, title: string) {
  copy(text)
  toast.add({ id: 'skills-copied', title })
}
</script>

<template>
  <div class="py-12 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
    <h1 class="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
      Skills
    </h1>
    <p class="text-lg text-muted mb-10">
      Awecode's Design System as Skills for Coding Agents and IDEs.
    </p>

    <div class="space-y-10">
      <section class="space-y-3">
        <h2 class="text-xl font-semibold">
          Install
        </h2>
        <p>
          Run this in your project. It asks which skills to install and for which agents, such as Claude Code, Codex, Cursor and Antigravity.
        </p>
        <div class="flex items-center gap-2 rounded-md border border-default bg-elevated ps-4 pe-2 py-2">
          <code class="flex-1 min-w-0 overflow-x-auto font-mono text-sm whitespace-nowrap">{{ installCommand }}</code>
          <UTooltip text="Copy command">
            <UButton
              icon="i-lucide-copy"
              color="neutral"
              variant="ghost"
              aria-label="Copy command"
              @click="copyText(installCommand, 'Command copied')"
            />
          </UTooltip>
        </div>
        <p>
          Run it again to update the skills. They are generated from the <NuxtLink
            to="/guidelines"
            class="text-link hover:underline"
          >guidelines</NuxtLink>, <NuxtLink
            to="/examples"
            class="text-link hover:underline"
          >examples</NuxtLink> and <NuxtLink
            to="/config"
            class="text-link hover:underline"
          >configuration</NuxtLink> on this site, so they always match it.
        </p>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-semibold">
          The skills
        </h2>
        <ul class="space-y-3">
          <li
            v-for="skill in skills"
            :key="skill.name"
          >
            <code class="font-mono text-sm font-medium">{{ skill.name }}</code>
            <p class="text-muted">
              {{ skill.description }}
            </p>
          </li>
        </ul>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-semibold">
          Make your agent use them
        </h2>
        <p>
          Agents load a skill when a task matches its description. To make sure they always follow the design system, add this to your project's <code class="font-mono text-sm">AGENTS.md</code> or <code class="font-mono text-sm">CLAUDE.md</code>:
        </p>
        <div class="flex items-start gap-2 rounded-md border border-default bg-elevated ps-4 pe-2 py-2">
          <pre
            class="flex-1 min-w-0 py-1 overflow-x-auto font-mono text-sm whitespace-pre-wrap"
          >{{ agentNote }}</pre>
          <UTooltip text="Copy note">
            <UButton
              icon="i-lucide-copy"
              color="neutral"
              variant="ghost"
              aria-label="Copy note"
              @click="copyText(agentNote, 'Note copied')"
            />
          </UTooltip>
        </div>
      </section>
    </div>

    <p class="mt-12 pt-6 border-t border-default text-sm text-muted">
      For the rest of the stack, see <NuxtLink
        to="https://github.com/awecode/nuxt-skills"
        class="text-link hover:underline"
      >nuxt-skills</NuxtLink>: skills for Awecode Nuxt projects that cover conventions, databases, auth, Cloudflare and AI.
    </p>
  </div>
</template>
