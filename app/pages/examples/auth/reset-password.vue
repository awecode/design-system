<script setup lang="ts">
import type { AuthFormField, FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'

definePageMeta({ layout: 'auth' })
usePageSeo({
  title: 'Reset password example',
  description: 'Passwordless sign-in and sign-up with an email link or code, Google, Apple, and a password with reset.'
})

// One field with a show button, no confirm field: a typo can be fixed through "Forgot password".
const fields: AuthFormField[] = [
  { name: 'password', type: 'password', label: 'New password', autocomplete: 'new-password', autofocus: true, required: true }
]

// NIST SP 800-63B: a password that signs in on its own needs at least 15 characters and no
// rules about letters, numbers or symbols. Long passphrases are fine, so there is no upper limit.
// The same rules drive the live checklist and the validation.
const rules = [
  { label: 'At least 15 characters', test: (v: string) => v.length >= 15 }
]

// A real app checks new passwords against known breaches on the server, for example with the
// Have I Been Pwned range API, which never receives the full password. This demo rejects one.
const BREACHED_DEMO_PASSWORD = 'password123456789'

const schema = z.object({
  password: z.string('Enter a new password')
    .min(1, 'Enter a new password')
    .refine(v => rules.every(r => r.test(v)), 'Enter at least 15 characters')
    .refine(v => v.toLowerCase() !== BREACHED_DEMO_PASSWORD, 'This password has appeared in a data breach. Choose a different one.')
})
type Schema = z.output<typeof schema>

const showPassword = ref(false)
const toast = useToast()
const loading = ref(false)

async function onSubmit(_event: FormSubmitEvent<Schema>) {
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  loading.value = false
  toast.add({ title: 'Password updated', description: 'Sign in with your new password.', color: 'success', icon: 'i-lucide-check-circle' })
  await navigateTo('/examples/auth/sign-in')
}
</script>

<template>
  <UAuthForm
    title="Set a new password"
    description="Choose a password you do not use anywhere else. A few unrelated words work well."
    :fields="fields"
    :schema="schema"
    :submit="{ label: loading ? 'Saving…' : 'Reset password', block: true }"
    :loading="loading"
    @submit="onSubmit"
  >
    <template #password-field="{ state }">
      <!-- Replaces the default input to add the checklist under it, so the show button is added back. -->
      <UInput
        id="password"
        v-model="state.password"
        :type="showPassword ? 'text' : 'password'"
        autocomplete="new-password"
        autofocus
        aria-describedby="password-rules"
        class="w-full"
      >
        <template #trailing>
          <UButton
            color="neutral"
            variant="link"
            size="sm"
            :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            :aria-label="showPassword ? 'Hide password' : 'Show password'"
            :aria-pressed="showPassword"
            aria-controls="password"
            @click="showPassword = !showPassword"
          />
        </template>
      </UInput>
      <ul
        id="password-rules"
        class="mt-2 space-y-1 text-sm"
      >
        <li
          v-for="rule in rules"
          :key="rule.label"
          class="flex items-center gap-1.5"
          :class="rule.test(state.password ?? '') ? 'text-success' : 'text-muted'"
        >
          <UIcon
            :name="rule.test(state.password ?? '') ? 'i-lucide-check' : 'i-lucide-circle'"
            class="size-3.5"
          />
          {{ rule.label }}
          <span class="sr-only">{{ rule.test(state.password ?? '') ? '(done)' : '(not yet)' }}</span>
        </li>
      </ul>
    </template>

    <template #footer>
      <ULink
        to="/examples/auth/sign-in"
        class="text-primary font-medium hover:underline"
      >Back to sign in</ULink>
    </template>
  </UAuthForm>
</template>
