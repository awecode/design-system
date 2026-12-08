# Feedback and data

Toasts, alerts, empty states, error pages, loading, and bulk actions.

Source: https://awecode.com/design-system/guidelines/feedback

## System feedback & error states

### Alerts & notifications

Use bottom-right **toasts** for short feedback on an action. They stay clear of the page header's buttons, and sit above a bar that floats at the bottom, such as bulk actions. Use inline **alerts** (the `outline` variant) for persistent, page-level issues or warnings that require user resolution.

- **Three kinds of toast.** A plain confirmation closes after 5 seconds. A confirmation with Undo stays until it is dismissed, and `⌘Z` runs the latest Undo from anywhere outside a text field. A failure stays, offers Retry, and is used only when nothing on the page can show the error.
- **Errors never appear only in a toast.** A form error shows beside its field. A failed page load shows in the page.
- **Removals use the neutral color.** Green is for things added or completed.
- **Titles name the object in the past tense**, such as "Order ORD-1048 deleted" or "Invitation sent". Keep them short.
- **A short toast is fine after moving to the new record**, but do not repeat what the page already says.
- **Repeat toasts replace each other** instead of stacking, such as clicking "Send again" twice.

**Some information:** This is an informational alert.

### Empty states

When a table or list has no data, never leave it blank. Show an icon and a short message that says why it is empty. What comes next depends on the reason:

- **Nothing yet:** say what will appear here and offer to create the first one, with its keyboard shortcut next to the button.
- **No matches:** name the search or filters that hid everything, and offer **Clear filters**.
- **No access or a failed load:** say why, and give the next step, such as **Try again** or who to ask for access.
- **A list people cannot add to,** such as an activity log: the message alone, with no button.

### 404 & 500 pages

Dead ends and server errors should stay friendly and helpful. Clearly explain what went wrong without exposing technical details.

- **Every error page says** what happened, whether it's the person's fault, and what to do next. The main button is that next step.
- **Keep the app around the error.** Show 404, 403 and 500 inside the normal layout, with its sidebar and header, so people can carry on from there. Offline and maintenance pages stand alone, because the app itself cannot load.
- **Lead with plain words, not a status code.** The headline says what happened, such as Page not found. The status code can appear as small, muted text below, such as Error 404, and the 500 page adds a reference people quote to support. Whatever the page shows, the server must still return the matching status code.
- **404, page not found:** say it may have been moved or deleted, offer a search started with words from the broken address, and offer "Go to dashboard" (or the site's home, such as "Go to design system home") and "Go back".
- **403, no access:** show who is signed in and their role, offer "Request access" (which changes to "Access requested" once sent), and offer "Switch account".
- **500, server error:** say "It is not something you did", offer "Try again", and show a reference code people can copy and quote to support, with a "Contact support" link.
- **Offline:** say to check the connection, and reassure people that anything already saved is safe. Offer "Try again".
- **Maintenance:** say when it will be back, in local time, and that their data is safe.

## Data loading & processing

Match the feedback to how long the wait usually is on a slow connection, not on your own machine:

- **Under about 1 second:** no indicator. The result itself is the feedback, and a spinner would only flash.
- **1 to 10 seconds:** show where the work is happening, with a skeleton for a first load or a spinner in the busy area.
- **Over 10 seconds:** show how far along it is (percent done or steps) and offer a way to cancel.

### Optimistic updates & cached data

When a change almost always succeeds, such as a toggle, a rename or a status change, show it at once and save in the background. If the save fails, put the old value back, say what was not saved ("Could not turn on email alerts"), and offer **Retry** in the toast. Like Undo, a toast with Retry stays until it is dismissed.

Keep data people see on many pages, such as assignees and tags, in a local cache. Show the cached copy at once and refresh it quietly in the background.

### Skeletons & initial load states

Show skeletons shaped like the content while a page or panel loads its data for the first time. **Never display an empty "No Data" state while a request is still pending**, as this confuses users and creates visual jarring when data finally populates.

### Action feedback

Show the `loading` state on the button that started a request, straight away, so it cannot be clicked twice. During this state, disable alternative actions (like cancel buttons) to prevent interrupted or orphaned requests. Jobs over 10 seconds are the exception: keep a way to cancel, and show progress.

### Asynchronous modals

Always render modals and slide-overs immediately upon user interaction. If the component requires remote data, display internal loading states (such as skeletons) within the modal instead of delaying its appearance. Delaying the render causes unresponsive UI feedback and confuses users.

### Search & input debouncing

Enforce a **300ms debounce** delay on all text inputs that trigger server-side queries. This standardizes API performance across the application, prevents race conditions, and ensures the UI remains responsive while the user is actively typing. Show a spinner in the field only while a slow query runs after the debounce, never during the debounce itself. When the results are filtered on the page, show none.

### Bulk actions

Lists that support actions on many records show a checkbox on every row, using the table's built-in row selection. When anything is selected, a floating bar appears at the bottom of the list with the count and the available actions.

- The header checkbox selects the current page only. The bar then offers **Select all N** to extend the selection to every record matching the current filters.
- Shift-click selects a range. `X` toggles the hovered row and `Esc` clears the selection.
- Keep the selection across pages, but drop records that leave the results (filtered out or deleted).
- Apply actions immediately and offer **Undo** in the toast instead of a confirmation dialog, since putting each record back by hand is hard. Confirm in a dialog only when the action cannot be undone. Skip records that already have the chosen value so the toast count is accurate.
- Reserve space below the list while the bar is visible so it never covers the pagination. On small screens, show actions as icons with accessible labels, and shorten **Select all N** to **All N** rather than hiding it.

[See it in the orders list](https://awecode.com/design-system/examples/orders)

### Dashboards

- **Color follows good or bad, not up or down.** A rise in sales is green, but a rise in refunds or overdue invoices is red.
- **Prefer line and bar charts.** Avoid pie, donut and gauge charts, because people compare lengths far more accurately than angles or areas.
- **Every chart has a table view** with a caption, and the chart image itself is hidden from screen readers, which read the table instead.
- **Show what a trend is compared with.** Draw the previous period as a muted second line, name both lines in a legend, and add the previous period to the table view.
- **Never show a percent change from zero.** Say the earlier period had none instead.
- **Point to the next step.** A list such as "Overdue invoices" links to the matching filtered list.
- If a chart tends to slow the request, load it lazily and/or on its own.
