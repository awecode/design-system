<script setup lang="ts">
import type { AuthFormField, FormSubmitEvent } from '@nuxt/ui'
import { useCountdown } from '@vueuse/core'
import { z } from 'zod'

definePageMeta({ layout: 'auth' })
usePageSeo({
  title: 'Forgot password example',
  description: 'Passwordless sign-in and sign-up with an email link or code, Google, Apple, and a password with reset.'
})

const fields: AuthFormField[] = [
  { name: 'email', type: 'email', label: 'Email', autocomplete: 'username', autofocus: true, required: true }
]

const schema = z.object({ email: z.email('Enter an email address like name@example.com') })
type Schema = z.output<typeof schema>

const toast = useToast()
const loading = ref(false)
// Once sent, the form gives way to a confirmation. It reads the same whether or not
// the email has an account, so the page can't be used to find out who has one.
const sentTo = ref('')

// Rate limit: sending again waits 30 seconds. The server enforces it; the link only shows it.
const { remaining: resendWait, start: startResendWait } = useCountdown(30)
const resendLabel = computed(() => resendWait.value ? `send it again in 0:${String(resendWait.value).padStart(2, '0')}` : 'send it again')

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  loading.value = false
  sentTo.value = event.data.email
  startResendWait()
}

function resend() {
  if (resendWait.value) return
  startResendWait()
  toast.add({ id: 'reset-link-resent', title: 'Reset link sent again', description: sentTo.value, color: 'success', icon: 'i-lucide-check-circle' })
}
</script>

<template>
  <UAuthForm
    v-if="!sentTo"
    title="Reset your password"
    description="Enter the email you sign in with. We'll send you a link to set a new password."
    :fields="fields"
    :schema="schema"
    :submit="{ label: loading ? 'Sending…' : 'Send reset link', block: true }"
    :loading="loading"
    @submit="onSubmit"
  >
    <template #footer>
      <ULink
        to="/examples/auth/sign-in"
        class="text-primary font-medium hover:underline"
      >Back to sign in</ULink>
    </template>
  </UAuthForm>

  <div
    v-else
    class="flex flex-col items-center text-center gap-4"
    role="status"
  >
    <UIcon
      name="i-lucide-mail-check"
      class="size-8 text-primary"
    />
    <div>
      <h1 class="text-xl font-semibold text-highlighted">
        Check your email
      </h1>
      <p class="text-muted mt-1">
        If {{ sentTo }} has an account, a reset link is on its way. The link works for 30 minutes.
      </p>
    </div>
    <!-- Demo only: stands in for the link in the email. -->
    <UButton
      to="/examples/auth/reset-password"
      label="Open the reset link (demo)"
      block
    />
    <p class="text-sm text-muted">
      No email? Check spam, or
      <ULink
        as="button"
        :disabled="resendWait > 0"
        class="text-primary font-medium hover:underline tabular-nums"
        @click="resend"
      >{{ resendLabel }}</ULink>.
    </p>
    <ULink
      to="/examples/auth/sign-in"
      class="text-sm text-primary font-medium hover:underline"
    >Back to sign in</ULink>
  </div>
</template>
