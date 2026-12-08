<script setup lang="ts">
usePageSeo({
  title: 'Notification settings example',
  description: 'Settings in tabs: forms that save together, switches that save at once, and members with roles and invitations.'
})

const toast = useToast()
const { notifications } = useExampleSettings()

type Key = keyof typeof notifications.value

const sections: { title: string, description: string, fields: { name: Key, label: string, description: string }[] }[] = [{
  title: 'Channels',
  description: 'Where notifications reach you.',
  fields: [
    { name: 'email', label: 'Email', description: 'Sent to your account email.' },
    { name: 'inApp', label: 'In the app', description: 'Shown in the notifications list.' }
  ]
}, {
  title: 'Invoices',
  description: 'Payments and due dates.',
  fields: [
    { name: 'invoicePaid', label: 'Invoice paid', description: 'A customer pays an invoice in full.' },
    { name: 'invoiceOverdue', label: 'Invoice overdue', description: 'An invoice passes its due date unpaid.' }
  ]
}, {
  title: 'Orders',
  description: 'Changes to orders.',
  fields: [
    { name: 'newOrder', label: 'New order', description: 'A customer places an order.' },
    { name: 'orderCanceled', label: 'Order canceled', description: 'A customer or teammate cancels an order.' }
  ]
}, {
  title: 'Team',
  description: 'Changes to members.',
  fields: [
    { name: 'memberJoined', label: 'Member joined', description: 'Someone accepts an invitation.' }
  ]
}]

// A single switch saves as soon as it changes. The switch itself undoes it, so the toast has no Undo.
function update(name: Key, value: boolean) {
  notifications.value[name] = value
  toast.add({ id: 'notifications-saved', title: 'Notification settings saved', color: 'success', icon: 'i-lucide-check-circle' })
}
</script>

<template>
  <div class="flex flex-col gap-4 sm:gap-6">
    <div
      v-for="section in sections"
      :key="section.title"
    >
      <UPageCard
        :title="section.title"
        :description="section.description"
        variant="naked"
        class="mb-4"
      />

      <UPageCard variant="subtle">
        <template
          v-for="(field, index) in section.fields"
          :key="field.name"
        >
          <USeparator v-if="index > 0" />
          <UFormField
            :label="field.label"
            :description="field.description"
            class="flex items-center justify-between gap-4"
          >
            <USwitch
              :model-value="notifications[field.name]"
              @update:model-value="update(field.name, $event)"
            />
          </UFormField>
        </template>
      </UPageCard>
    </div>
  </div>
</template>
