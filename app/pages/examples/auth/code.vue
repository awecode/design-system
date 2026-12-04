<script setup lang="ts">
import type { AuthFormField, FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Sign in with a code example' })

const toast = useToast()

// Two steps on one page: the email, then the 6-digit code sent to it.
const email = ref('')
const loading = ref(false)

const emailFields: AuthFormField[] = [
  { name: 'email', type: 'email', label: 'Email', autocomplete: 'username', autofocus: true, required: true }
]
const emailSchema = z.object({ email: z.email('Enter a valid email address') })

async function sendCode(event: FormSubmitEvent<z.output<typeof emailSchema>>) {
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  loading.value = false
  email.value = event.data.email
}

// Demo: any 6 digits sign in, except 000000, which shows the error.
const codeFields: AuthFormField[] = [
  { name: 'code', type: 'otp', label: 'Code', length: 6, autofocus: true, required: true }
]
const codeSchema = z.object({ code: z.array(z.number()).refine(v => v.length === 6, 'Enter all 6 digits') })
const error = ref('')

async function verify(event: FormSubmitEvent<z.output<typeof codeSchema>>) {
  error.value = ''
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  loading.value = false
  if (event.data.code.join('') === '000000') {
    error.value = 'That code is wrong or has expired. Check the latest email, or send a new code.'
    return
  }
  await navigateTo('/examples/overview')
}

function resend() {
  toast.add({ title: 'New code sent', description: email.value, color: 'success', icon: 'i-lucide-check-circle' })
}
</script>

<template>
  <UAuthForm
    v-if="!email"
    title="Sign in with a code"
    description="We'll email you a 6-digit code. No password needed."
    :fields="emailFields"
    :schema="emailSchema"
    :submit="{ label: loading ? 'Sending...' : 'Send code', block: true }"
    :loading="loading"
    @submit="sendCode"
  >
    <template #footer>
      <ULink
        to="/examples/auth/sign-in"
        class="text-primary font-medium hover:underline"
      >Sign in with a password instead</ULink>
    </template>
  </UAuthForm>

  <UAuthForm
    v-else
    title="Check your email"
    :fields="codeFields"
    :schema="codeSchema"
    :submit="{ label: loading ? 'Checking...' : 'Sign in', block: true }"
    :loading="loading"
    @submit="verify"
  >
    <template #description>
      Enter the 6-digit code we sent to <span class="text-highlighted">{{ email }}</span>. It works for 10 minutes.
    </template>

    <template #code-field="{ state }">
      <!-- Replaces the default input only to make it numeric, so phones show the number pad. -->
      <UPinInput
        id="code"
        v-model="state.code"
        type="number"
        :length="6"
        otp
        autofocus
      />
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
      <div class="flex flex-col gap-1">
        <span>
          Didn't get it?
          <ULink
            as="button"
            class="text-primary font-medium hover:underline"
            @click="resend"
          >Send a new code</ULink>
          or
          <ULink
            as="button"
            class="text-primary font-medium hover:underline"
            @click="email = ''"
          >use a different email</ULink>.
        </span>
        <span>Demo: any code works. Use 000000 to see the error.</span>
      </div>
    </template>
  </UAuthForm>
</template>
