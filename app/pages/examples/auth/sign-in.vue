<script setup lang="ts">
import type { AuthFormField, ButtonProps, FormSubmitEvent } from '@nuxt/ui'
import { useCountdown } from '@vueuse/core'
import { z } from 'zod'

definePageMeta({ layout: 'auth' })
usePageSeo({
  title: 'Sign in example',
  description: 'Passwordless sign-in and sign-up with an email link or code, Google, Apple, and a password with reset.'
})

const toast = useToast()
const { members } = useExampleSettings()

// One page for signing in and signing up. Email is passwordless first: it sends a link and a code.
// A password is one click away, and a new email gets an account, then a name.
type Step = 'email' | 'password' | 'sent' | 'locked' | 'welcome'
const step = ref<Step>('email')
const email = ref('')
const error = ref('')
const loading = ref(false)

// Rate limits: sending again waits 30 seconds, and 5 wrong codes pause codes for 15 minutes.
// The server enforces both; these states only tell people what is happening.
const { remaining: resendWait, start: startResendWait } = useCountdown(30)
const resendLabel = computed(() => resendWait.value ? `Send it again in 0:${String(resendWait.value).padStart(2, '0')}` : 'Send it again')
const wrongCodes = ref(0)
const lockedHeading = useTemplateRef<HTMLElement>('lockedHeading')

const providers: ButtonProps[] = [
  // No icon: Google's brand rules require the four-color G, drawn in the template below.
  { label: 'Continue with Google', color: 'neutral', variant: 'outline', block: true, to: '/examples/overview' },
  { label: 'Continue with Apple', icon: 'i-simple-icons-apple', color: 'neutral', variant: 'outline', block: true, to: '/examples/overview' }
]

const emailField: AuthFormField = { name: 'email', type: 'email', label: 'Email', placeholder: 'you@example.com', autocomplete: 'username', autofocus: true, required: true }

const emailFields: AuthFormField[] = [
  { ...emailField, help: 'We\'ll email you a link and a code to sign in, or to create your account.' }
]
const passwordFields: AuthFormField[] = [
  emailField,
  { name: 'password', type: 'password', label: 'Password', autocomplete: 'current-password', required: true }
]

const emailSchema = z.object({ email: z.email('Enter an email address like name@example.com') })
const passwordSchema = emailSchema.extend({ password: z.string('Enter your password').min(1, 'Enter your password') })

function wait() {
  return new Promise(resolve => setTimeout(resolve, 800))
}

function usePassword(value: boolean) {
  error.value = ''
  step.value = value ? 'password' : 'email'
  if (value) nextTick(() => document.querySelector<HTMLInputElement>('input[name="password"]')?.focus())
}

// Demo: any password signs in, except "wrong". The error never says which of the two was wrong.
async function onSubmit(event: FormSubmitEvent<{ email: string, password?: string }>) {
  error.value = ''
  loading.value = true
  await wait()
  loading.value = false
  if (step.value === 'email') {
    email.value = event.data.email
    step.value = 'sent'
    startResendWait()
  } else if (event.data.password === 'wrong') {
    error.value = 'That email and password do not match. Try again, or continue with email.'
  } else {
    await navigateTo('/examples/overview')
  }
}

const codeFields: AuthFormField[] = [
  { name: 'code', type: 'otp', label: 'Code', length: 6, required: true }
]
const codeSchema = z.object({ code: z.array(z.number(), { error: 'Enter all 6 digits' }).refine(v => v.length === 6, 'Enter all 6 digits') })

// Demo: any code works, except 000000. The fifth wrong code in a row locks codes.
async function verify(event: FormSubmitEvent<z.output<typeof codeSchema>>) {
  error.value = ''
  loading.value = true
  await wait()
  loading.value = false
  if (event.data.code.join('') === '000000') {
    wrongCodes.value++
    if (wrongCodes.value >= 5) {
      error.value = ''
      step.value = 'locked'
      // The form was replaced, so focus moves to the new heading.
      nextTick(() => lockedHeading.value?.focus())
      return
    }
    error.value = 'That code is wrong or has expired. Check the latest email, or send a new one.'
    return
  }
  await signedIn()
}

// Demo: team members from the settings example have accounts. Any other email is new.
async function signedIn() {
  const known = members.value.some(m => m.email === email.value.toLowerCase() && !m.pending)
  if (known) return navigateTo('/examples/overview')
  error.value = ''
  step.value = 'welcome'
}

function resend() {
  if (resendWait.value) return
  startResendWait()
  toast.add({ id: 'code-resent', title: 'New link and code sent', description: email.value, color: 'success', icon: 'i-lucide-check-circle' })
}

function startOver() {
  error.value = ''
  wrongCodes.value = 0
  step.value = 'email'
}

const nameFields: AuthFormField[] = [
  { name: 'name', type: 'text', label: 'Full name', autocomplete: 'name', autofocus: true, required: true }
]
const nameSchema = z.object({ name: z.string().trim().min(1, 'Enter your name') })

async function finish(event: FormSubmitEvent<z.output<typeof nameSchema>>) {
  loading.value = true
  await wait()
  loading.value = false
  toast.add({ title: `Welcome, ${event.data.name.split(' ')[0]}`, color: 'success', icon: 'i-lucide-check-circle' })
  await navigateTo('/examples/overview')
}

// The form validates on input, not on blur: an error appearing as focus leaves would shift the link below mid-click.
</script>

<template>
  <UAuthForm
    v-if="step === 'email' || step === 'password'"
    title="Sign in to Acme Store"
    :fields="step === 'password' ? passwordFields : emailFields"
    :providers="providers"
    separator="or"
    :schema="step === 'password' ? passwordSchema : emailSchema"
    :submit="step === 'password'
      ? { label: loading ? 'Signing in…' : 'Sign in', block: true }
      : { label: loading ? 'Sending…' : 'Continue with email', block: true }"
    :loading="loading"
    :validate-on="['input']"
    @submit="onSubmit"
  >
    <!-- Same buttons as the default, so the Google one can show its official multicolour logo. -->
    <template #providers>
      <UButton
        v-for="provider in providers"
        :key="provider.label"
        v-bind="provider"
      >
        <template
          v-if="provider.label === 'Continue with Google'"
          #leading
        >
          <svg
            viewBox="0 0 48 48"
            aria-hidden="true"
            class="size-5 shrink-0"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>
        </template>
      </UButton>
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
      <div class="flex flex-col gap-1">
        <ULink
          as="button"
          class="text-primary font-medium hover:underline"
          @click="usePassword(step !== 'password')"
        >
          {{ step === 'password' ? 'Continue with email instead' : 'Sign in with a password' }}
        </ULink>
        <span v-if="step === 'password'">Demo: any password works. Use <code class="text-default">wrong</code> to see the error.</span>
        <span v-else>Demo: sita@example.com has an account. Any other email creates one.</span>
      </div>
    </template>
  </UAuthForm>

  <UAuthForm
    v-else-if="step === 'sent'"
    title="Check your email"
    :fields="codeFields"
    :schema="codeSchema"
    :submit="{ label: loading ? 'Checking…' : 'Continue', block: true }"
    :loading="loading"
    @submit="verify"
  >
    <template #description>
      We sent a sign-in link and code to <span class="text-highlighted">{{ email }}</span>.
      Open the link, or enter the code here. Both work for 10 minutes.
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
          No email?
          <ULink
            as="button"
            :disabled="resendWait > 0"
            class="text-primary font-medium hover:underline tabular-nums"
            @click="resend"
          >{{ resendLabel }}</ULink>
          or
          <ULink
            as="button"
            class="text-primary font-medium hover:underline"
            @click="startOver"
          >use a different email</ULink>.
        </span>
        <span>
          Demo: any code works, except 000000. 5 wrong codes in a row lock it.
          <!-- Stands in for the link in the email. -->
          <ULink
            as="button"
            class="text-primary font-medium hover:underline"
            @click="signedIn"
          >Open the sign-in link</ULink>
        </span>
      </div>
    </template>
  </UAuthForm>

  <div
    v-else-if="step === 'locked'"
    class="flex flex-col items-center text-center gap-4"
  >
    <UIcon
      name="i-lucide-lock"
      class="size-8 text-error"
    />
    <div>
      <h1
        ref="lockedHeading"
        tabindex="-1"
        class="text-xl font-semibold text-highlighted outline-none"
      >
        Too many attempts
      </h1>
      <p class="text-muted mt-1">
        Codes for {{ email }} are paused for 15 minutes. Try again after that.
      </p>
    </div>
    <UButton
      label="Start over"
      block
      @click="startOver"
    />
  </div>

  <UAuthForm
    v-else
    title="Welcome to Acme Store"
    description="Your account is ready. What should we call you?"
    :fields="nameFields"
    :schema="nameSchema"
    :submit="{ label: loading ? 'Saving…' : 'Continue', block: true }"
    :loading="loading"
    @submit="finish"
  />
</template>
