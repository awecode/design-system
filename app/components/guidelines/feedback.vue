<template>
  <div class="space-y-16">
    <!-- 4. System Feedback & Error States -->
    <section>
      <GuidelinesHeading
        :level="2"
        title="System feedback & error states"
      />
      <div class="space-y-10">
        <GuidelinesRule title="Alerts & notifications">
          <p class="mb-3">
            Use bottom-right <strong>toasts</strong> for short feedback on an action. They stay clear of the page header's buttons, and sit above a bar that floats at the bottom, such as bulk actions. Use inline <strong>alerts</strong> (the <code>outline</code> variant) for persistent, page-level issues or warnings that require user resolution.
          </p>
          <ul class="space-y-2 list-disc pl-5 mb-4">
            <li><strong>Three kinds of toast.</strong> A plain confirmation closes after 5 seconds. A confirmation with Undo stays until it is dismissed, and <kbd class="font-mono text-xs">⌘Z</kbd> runs the latest Undo from anywhere outside a text field. A failure stays, offers Retry, and is used only when nothing on the page can show the error.</li>
            <li><strong>Errors never appear only in a toast.</strong> A form error shows beside its field. A failed page load shows in the page.</li>
            <li><strong>Removals use the neutral color.</strong> Green is for things added or completed.</li>
            <li><strong>Titles name the object in the past tense</strong>, such as "Order ORD-1048 deleted" or "Invitation sent". Keep them short.</li>
            <li><strong>A short toast is fine after moving to the new record</strong>, but do not repeat what the page already says.</li>
            <li><strong>Repeat toasts replace each other</strong> instead of stacking, such as clicking "Send again" twice.</li>
          </ul>
          <UAlert
            title="Some information"
            description="This is an informational alert."
            variant="outline"
            color="info"
            icon="i-lucide-info"
          />
        </GuidelinesRule>

        <GuidelinesRule title="Empty states">
          <p class="mb-2">
            When a table or list has no data, never leave it blank. Show an icon and a short message that says why it is empty. What comes next depends on the reason:
          </p>
          <ul class="space-y-2 list-disc pl-5 mb-4">
            <li><strong>Nothing yet:</strong> say what will appear here and offer to create the first one, with its keyboard shortcut next to the button.</li>
            <li><strong>No matches:</strong> name the search or filters that hid everything, and offer <strong>Clear filters</strong>.</li>
            <li><strong>No access or a failed load:</strong> say why, and give the next step, such as <strong>Try again</strong> or who to ask for access.</li>
            <li><strong>A list people cannot add to,</strong> such as an activity log: the message alone, with no button.</li>
          </ul>
          <!-- The title is a paragraph here so the example does not add a heading to this page's outline. -->
          <UEmpty
            :as="{ title: 'p' }"
            icon="i-lucide-folder-open"
            title="No documents"
            description="Create your first document to get started."
          >
            <template #actions>
              <UButton
                icon="i-lucide-plus"
                label="New document"
                color="neutral"
                variant="outline"
              />
              <span class="text-xs text-dimmed">or press <UKbd value="C" /></span>
            </template>
          </UEmpty>
        </GuidelinesRule>

        <GuidelinesRule title="404 & 500 pages">
          <p class="mb-3">
            Dead ends and server errors should stay friendly and helpful. Clearly explain what went wrong without exposing technical details.
          </p>
          <ul class="space-y-2 list-disc pl-5">
            <li><strong>Every error page says</strong> what happened, whether it's the person's fault, and what to do next. The main button is that next step.</li>
            <li><strong>Keep the app around the error.</strong> Show 404, 403 and 500 inside the normal layout, with its sidebar and header, so people can carry on from there. Offline and maintenance pages stand alone, because the app itself cannot load.</li>
            <li><strong>Lead with plain words, not a status code.</strong> The headline says what happened, such as Page not found. The status code can appear as small, muted text below, such as Error 404, and the 500 page adds a reference people quote to support. Whatever the page shows, the server must still return the matching status code.</li>
            <li><strong>404, page not found:</strong> say it may have been moved or deleted, offer a search started with words from the broken address, and offer "Go to dashboard" (or the site's home, such as "Go to design system home") and "Go back".</li>
            <li><strong>403, no access:</strong> show who is signed in and their role, offer "Request access" (which changes to "Access requested" once sent), and offer "Switch account".</li>
            <li><strong>500, server error:</strong> say "It is not something you did", offer "Try again", and show a reference code people can copy and quote to support, with a "Contact support" link.</li>
            <li><strong>Offline:</strong> say to check the connection, and reassure people that anything already saved is safe. Offer "Try again".</li>
            <li><strong>Maintenance:</strong> say when it will be back, in local time, and that their data is safe.</li>
          </ul>
        </GuidelinesRule>
      </div>
    </section>
  </div>
</template>
