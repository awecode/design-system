<script setup lang="ts">
import type { AuthFormField, ButtonProps, FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Sign up example' })

const fields: AuthFormField[] = [
  { name: 'name', type: 'text', label: 'Full name', autocomplete: 'name', autofocus: true, required: true },
  { name: 'email', type: 'email', label: 'Work email', autocomplete: 'email', required: true },
  { name: 'password', type: 'password', label: 'Password', autocomplete: 'new-password', help: 'At least 8 characters.', required: true }
]

const providers: ButtonProps[] = [
  { label: 'Continue with Google', icon: 'i-simple-icons-google', color: 'neutral', variant: 'outline', block: true, to: '/examples/overview' }
]

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name'),
  email: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters')
})
type Schema = z.output<typeof schema>

const toast = useToast()
const loading = ref(false)

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  loading.value = false
  toast.add({ title: `Welcome, ${event.data.name.split(' ')[0]}`, color: 'success', icon: 'i-lucide-check-circle' })
  await navigateTo('/examples/overview')
}
</script>

<template>
  <UAuthForm
    title="Create your account"
    :fields="fields"
    :providers="providers"
    separator="or"
    :schema="schema"
    :submit="{ label: loading ? 'Creating account...' : 'Create account', block: true }"
    :loading="loading"
    @submit="onSubmit"
  >
    <template #description>
      Already have an account?
      <ULink
        to="/examples/auth/sign-in"
        class="text-primary font-medium hover:underline"
      >Sign in</ULink>
    </template>

    <template #footer>
      By creating an account, you agree to the Terms of Service and Privacy Policy.
    </template>
  </UAuthForm>
</template>
