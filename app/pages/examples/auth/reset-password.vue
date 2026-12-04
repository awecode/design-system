<script setup lang="ts">
import type { AuthFormField, FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Reset password example' })

const fields: AuthFormField[] = [
  { name: 'password', type: 'password', label: 'New password', autocomplete: 'new-password', autofocus: true, required: true },
  { name: 'confirm', type: 'password', label: 'Confirm new password', autocomplete: 'new-password', required: true }
]

// The same rules drive the live checklist and the validation.
const rules = [
  { label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { label: 'A letter', test: (v: string) => /[a-z]/i.test(v) },
  { label: 'A number', test: (v: string) => /\d/.test(v) }
]

const schema = z.object({
  password: z.string().refine(v => rules.every(r => r.test(v)), 'Meet all the requirements above'),
  confirm: z.string()
}).refine(data => data.password === data.confirm, { path: ['confirm'], message: 'Passwords don\'t match' })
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
    description="Choose a password you don't use anywhere else."
    :fields="fields"
    :schema="schema"
    :submit="{ label: loading ? 'Saving...' : 'Reset password', block: true }"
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
