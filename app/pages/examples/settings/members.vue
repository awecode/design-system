<script setup lang="ts">
import type { DropdownMenuItem, FormSubmitEvent } from '@nuxt/ui'
import { refDebounced } from '@vueuse/core'
import { z } from 'zod'
import { memberRoleDescriptions, type Member, type MemberRole } from '~/composables/useExampleSettings'

usePageSeo({
  title: 'Members settings example',
  description: 'Settings in tabs: forms that save together, switches that save at once, and members with roles and invitations.'
})

const toast = useToast()
const undoToast = useUndoToast()
const { members } = useExampleSettings()

const search = ref('')
const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  return members.value.filter(m => !query || m.name.toLowerCase().includes(query) || m.email.toLowerCase().includes(query))
})

// Announced to screen readers once typing pauses, so each keystroke isn't read out (WCAG 4.1.3).
const resultStatus = refDebounced(computed(() => {
  if (!search.value.trim()) return ''
  return filtered.value.length ? `${pluralize(filtered.value.length, 'member', 'members')} found` : 'No members found'
}), 500)

// There is one owner. Ownership moves through a separate transfer flow, so the owner's role is fixed here.
const roleItems = (['Admin', 'Member'] as const).map(r => ({ value: r, label: r, description: memberRoleDescriptions[r] }))

// Role changes and removals apply at once, with Undo in the toast.
function changeRole(member: Member, role: MemberRole) {
  const previous = member.role
  if (role === previous) return
  member.role = role
  undoToast.add({
    title: `${member.name || member.email} is now ${role === 'Admin' ? 'an' : 'a'} ${role.toLowerCase()}`,
    icon: 'i-lucide-check'
  }, () => { member.role = previous })
}

function remove(member: Member) {
  const index = members.value.indexOf(member)
  members.value.splice(index, 1)
  undoToast.add({
    title: member.pending ? 'Invitation canceled' : `${member.name} removed`,
    icon: member.pending ? 'i-lucide-x' : 'i-lucide-user-minus'
  }, () => { members.value.splice(index, 0, member) })
}

function rowActions(member: Member): DropdownMenuItem[][] {
  if (member.pending) {
    return [[
      { label: 'Resend invitation', icon: 'i-lucide-send', onSelect: () => toast.add({ id: `invitation-resent-${member.email}`, title: 'Invitation sent again', description: member.email, color: 'success', icon: 'i-lucide-check-circle' }) },
      { label: 'Cancel invitation', icon: 'i-lucide-x', color: 'error', onSelect: () => remove(member) }
    ]]
  }
  return [[{ label: 'Remove from team', icon: 'i-lucide-user-minus', color: 'error', onSelect: () => remove(member) }]]
}

// Invite: a quick dialog with two fields.
const inviteSchema = z.object({
  email: z.email('Enter an email address like name@example.com')
    .refine(email => !members.value.some(m => m.email === email.toLowerCase()), 'This person is already on the team'),
  role: z.enum(['Admin', 'Member'])
})
type InviteSchema = z.output<typeof inviteSchema>

const inviteOpen = ref(false)
const invite = reactive<Partial<InviteSchema>>({ email: '', role: 'Member' })
const inviting = ref(false)

watch(inviteOpen, (open) => {
  if (open) Object.assign(invite, { email: '', role: 'Member' })
})

async function sendInvite(event: FormSubmitEvent<InviteSchema>) {
  inviting.value = true
  await new Promise(resolve => setTimeout(resolve, 600))
  members.value.push({ id: Date.now(), name: '', email: event.data.email.toLowerCase(), role: event.data.role, pending: true })
  inviting.value = false
  inviteOpen.value = false
  toast.add({ title: 'Invitation sent', description: event.data.email, color: 'success', icon: 'i-lucide-check-circle' })
}
</script>

<template>
  <div>
    <UPageCard
      title="Members"
      description="People who can sign in to Acme Store."
      variant="naked"
      orientation="horizontal"
      class="mb-4"
    >
      <UButton
        label="Invite people"
        icon="i-lucide-user-plus"
        class="w-fit lg:ms-auto"
        @click="inviteOpen = true"
      />
    </UPageCard>

    <UPageCard
      variant="subtle"
      :ui="{ container: 'p-0 sm:p-0 gap-y-0 min-w-0', wrapper: 'items-stretch', header: 'p-4 mb-0 border-b border-default' }"
    >
      <template #header>
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Search by name or email"
          aria-label="Search members"
          class="w-full"
        />
      </template>

      <p
        role="status"
        class="sr-only"
      >
        {{ resultStatus }}
      </p>
      <ul
        v-if="filtered.length"
        role="list"
        class="divide-y divide-default"
      >
        <li
          v-for="member in filtered"
          :key="member.id"
          class="flex items-center justify-between gap-3 py-3 px-4 sm:px-6"
        >
          <div class="flex items-center gap-3 min-w-0">
            <UAvatar
              :alt="member.name || member.email"
              :icon="member.pending ? 'i-lucide-mail' : undefined"
              size="md"
            />
            <div class="text-sm min-w-0">
              <p class="text-highlighted font-medium truncate">
                {{ member.name || member.email }}
              </p>
              <p class="text-muted truncate">
                {{ member.pending ? 'Invitation pending' : member.email }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <span
              v-if="member.role === 'Owner'"
              class="text-sm text-muted px-2.5"
            >Owner</span>
            <USelect
              v-else
              :model-value="member.role"
              :items="roleItems"
              :aria-label="`Role for ${member.name || member.email}`"
              :content="{ align: 'end' }"
              :ui="{ content: 'min-w-64' }"
              color="neutral"
              variant="ghost"
              class="w-28"
              @update:model-value="changeRole(member, $event)"
            />
            <UDropdownMenu
              :items="rowActions(member)"
              :content="{ align: 'end' }"
              :disabled="member.role === 'Owner'"
            >
              <UButton
                icon="i-lucide-ellipsis-vertical"
                color="neutral"
                variant="ghost"
                :aria-label="`Actions for ${member.name || member.email}`"
                :disabled="member.role === 'Owner'"
              />
            </UDropdownMenu>
          </div>
        </li>
      </ul>
      <UEmpty
        v-else
        icon="i-lucide-search-x"
        title="No members found"
        :description="`Nobody matches “${search}”.`"
        variant="naked"
        :actions="[{ label: 'Clear search', color: 'neutral', variant: 'outline', onClick: () => { search = '' } }]"
        class="py-8"
      />
    </UPageCard>

    <UModal
      v-model:open="inviteOpen"
      title="Invite people"
      description="They get an email with a link to join Acme Store."
    >
      <template #body>
        <UForm
          id="invite-form"
          novalidate
          :schema="inviteSchema"
          :state="invite"
          class="space-y-4"
          @submit="sendInvite"
        >
          <UFormField
            label="Email"
            name="email"
            required
          >
            <UInput
              v-model="invite.email"
              aria-required="true"
              type="email"
              autocomplete="off"
              autofocus
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Role"
            name="role"
            required
          >
            <USelect
              v-model="invite.role"
              required
              :items="roleItems"
              class="w-full"
            />
          </UFormField>
        </UForm>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2 w-full">
          <UButton
            label="Cancel"
            color="neutral"
            variant="ghost"
            :disabled="inviting"
            @click="inviteOpen = false"
          />
          <UButton
            type="submit"
            form="invite-form"
            :label="inviting ? 'Sending…' : 'Send invitation'"
            :loading="inviting"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
