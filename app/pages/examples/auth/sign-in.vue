<script setup lang="ts">
import type { AuthFormField, ButtonProps, FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Sign in example' })

const fields: AuthFormField[] = [
  { name: 'email', type: 'email', label: 'Email', autocomplete: 'username', autofocus: true, required: true },
  { name: 'password', type: 'password', label: 'Password', autocomplete: 'current-password', required: true },
  { name: 'remember', type: 'checkbox', label: 'Keep me signed in' }
]

const providers: ButtonProps[] = [
  { label: 'Continue with Google', icon: 'i-simple-icons-google', color: 'neutral', variant: 'outline', block: true, to: '/examples/overview' },
  { label: 'Email me a sign-in code', icon: 'i-lucide-mail', color: 'neutral', variant: 'outline', block: true, to: '/examples/auth/code' }
]

const schema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean().optional()
})
type Schema = z.output<typeof schema>

// Demo: any email and password sign in, except the password "wrong", which shows the error.
// The error never says which of the two was wrong.
const error = ref('')
const loading = ref(false)

async function onSubmit(event: FormSubmitEvent<Schema>) {
  error.value = ''
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  loading.value = false
  if (event.data.password === 'wrong') {
    error.value = 'That email and password don\'t match. Try again or reset your password.'
    return
  }
  await navigateTo('/examples/overview')
}
</script>

<template>
  <UAuthForm
    title="Sign in to Acme Store"
    :fields="fields"
    :providers="providers"
    separator="or"
    :schema="schema"
    :submit="{ label: loading ? 'Signing in...' : 'Sign in', block: true }"
    :loading="loading"
    @submit="onSubmit"
  >
    <template #description>
      New here?
      <ULink
        to="/examples/auth/sign-up"
        class="text-primary font-medium hover:underline"
      >Create an account</ULink>
    </template>

    <template #password-hint>
      <ULink
        to="/examples/auth/forgot-password"
        class="text-primary font-medium hover:underline"
      >Forgot password?</ULink>
    </template>

    <template #validation>
      <UAlert
        v-if="error"
        :description="error"
        icon="i-lucide-circle-alert"
        color="error"
        variant="outline"
        role="alert"
      />
    </template>

    <template #footer>
      Demo: any email and password work. Use the password <code class="text-default">wrong</code> to see the error.
    </template>
  </UAuthForm>
</template>
