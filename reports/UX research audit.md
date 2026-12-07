# UX research audit

December 7, 2026. This audit checks the guideline cards and the example pages against published UX research. Sources include NN/g, Baymard, Smashing Magazine, GOV.UK, Carbon, Polaris, Primer, Atlassian, Microsoft and Stephen Few. It does not repeat anything in "Design system UX audit.md", the earlier accessibility-focused audit.

Each item gives its type, where it applies, what the research says, and the proposed change. Types:

- **Guideline wrong:** a rule that the research contradicts.
- **Guideline missing:** a research-backed rule we don't have.
- **Example breaks research:** an example page that goes against the research.
- **Example breaks our guideline:** an example page that breaks our own rules.

Items marked **Decide** need a call before any change.

## High impact

### 1. Screen readers never hear that a field is required
- **Type:** guideline missing, and the examples break research.
- **Where:** every `UFormField required` and the line-item header asterisks in `invoices/new.vue`.
- **Finding:** Nuxt UI's `required` only draws a CSS asterisk. It sets no `required` or `aria-required` on the control. "Optional" is announced, because the hint goes through `aria-describedby`, but "required" is not.
- **Research:** [W3C forms tutorial](https://www.w3.org/WAI/tutorials/forms/validation/), [NN/g required fields](https://www.nngroup.com/articles/required-fields/).
- **Change:**
  - Add `aria-required="true"` to each required control. It avoids the browser's own error bubbles, which `required` would bring.
  - Add one line to the Required and optional fields card.

### 2. Placeholders hold hints and examples
- **Type:** guideline wrong, and the examples break our guideline.
- **Where:**
  - Guideline: `interface.vue:420`, which allows format examples in placeholders.
  - Remarks "Shown on the printed invoice" (`invoices/new.vue`).
  - "Delivery instructions, gift message, and so on" and "$0.00" in the required Total (`OrderForm.vue`).
  - "For example: issued to the wrong party" (`invoices/[id].vue`).
- **Research:** placeholders vanish on typing, strain memory, and get mistaken for defaults, so people skip the field. Sources: [NN/g placeholders](https://www.nngroup.com/articles/form-design-placeholders/), [GOV.UK text input](https://design-system.service.gov.uk/components/text-input/).
- **Change:**
  - Rule: "Don't put hints or examples in placeholders. Use the field description."
  - Move these strings into descriptions, and label the Total field "Total ($)".
  - Search fields, select prompts and the invoice item description keep their placeholders.

### 3. The invoice page hides its main action and status below the fold
- **Type:** example breaks research, and a guideline is missing.
- **Where:** `invoices/[id].vue`. At 1024×768, "Record payment" sits 1062px down and the status badge 942px down, since the side column only sits beside the invoice from 1280px up. The order page has a milder version: below 1024px, the status comes after the timeline.
- **Research:** the page's main action belongs in the page header, with its status right after the title ([Polaris Page](https://unpkg.com/@shopify/polaris@4.6.1/docs/components/Page/README.md)).
- **Change:**
  - Put the status badge next to the title and the context action (Issue invoice or Record payment) in the navbar.
  - Add a "Page header" rule: title or breadcrumb, then status, then at most one solid primary action on the right. Other actions go in a menu.

### 4. "Issue invoice" creates a permanent record in one click
- **Type:** example breaks our guideline (permanent actions get a dialog).
- **Where:** `invoices/[id].vue:29-32`.
- **Research:** [NN/g confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/), [WCAG 3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html).
- **Change:** add an "Issue INV-0005?" dialog with the text "Once issued, it can't be edited or deleted, only voided." Its buttons are Issue invoice and Keep as draft.

### 5. Toasts cover the header's buttons
- **Type:** example breaks research.
- **Where:** `app.vue:28` sets `top-right`. Nuxt UI's default is `bottom-right`. Undo toasts stay open, so they can hide previous and next, Print and More actions until dismissed.
- **Research:** [WCAG 2.4.11 focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) names sticky notifications. [Carbon notifications](https://carbondesignsystem.com/patterns/notification-pattern/) says toasts with actions persist.
- **Change:** go back to the stock `bottom-right`, then check in a browser that the toast clears the orders bulk bar.

### 6. Going back in the import wizard throws away fixes
- **Type:** example breaks research and our guideline.
- **Where:**
  - `import.vue:69-77`: Review, then Back, then Continue rebuilds the rows and loses every edited cell.
  - `import.vue:284`: Continue is disabled while required columns are unmatched, against our "keep submit enabled" rule.
- **Research:** [NN/g wizards](https://www.nngroup.com/articles/wizards/) says going back must never make people re-enter data.
- **Change:**
  - Keep the edited rows when going back.
  - Keep Continue enabled, and on click show the unmatched-column errors and focus the first one.

### 7. A dashboard KPI shows "0%" when there is nothing to compare
- **Type:** example breaks research (a bug).
- **Where:** `overview.vue:178` returns 0 when the previous value is 0.
- **Research:** every figure needs an honest comparison ([Few, Common pitfalls](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf)).
- **Change:**
  - Show "None in previous 30 days" in place of a percentage.
  - Add to the Dashboards card: "Never show a percent change from zero."

### 8. Mobile filters change results the user can't see
- **Type:** example breaks research, and a guideline is missing.
- **Where:** `orders/index.vue:445-517`. Filters apply live behind the drawer, and its button just says "Done".
- **Research:** [NN/g applying filters](https://www.nngroup.com/articles/applying-filters/), [DWP filters research](https://design-system.dwp.gov.uk/research/filters).
- **Change:**
  - Label the button with the live count: "Show 24 orders", or "No matching orders".
  - Add a sentence to the Filters rule.
  - The desktop "Clear" becomes "Clear filters", as the guideline says.

## Medium impact

### 9. Dates can only be picked, not typed
- **Type:** guideline partly wrong, and the example breaks research.
- **Where:** `DatePicker.vue` is a button that opens a calendar, used for the invoice date.
- **Research:** "allow users to type the date even if other input methods are available" ([NN/g date input](https://www.nngroup.com/articles/date-input/)). Bookkeepers often backdate.
- **Change:**
  - Use stock `UInputDate` with a calendar popover in its trailing slot, which is Nuxt UI's own pattern.
  - Rule: date fields accept typing, and a calendar is a helper.
- **Decide:** whether `UInputDate` can show ISO segments needs a check.

### 10. The long invoice form has no error summary
- **Type:** example breaks our guideline.
- **Where:** `invoices/new.vue`. Line-item errors can sit off-screen. The guideline at `interface.vue:437` asks for a summary on long forms.
- **Research:** [GOV.UK error summary](https://design-system.service.gov.uk/components/error-summary/).
- **Change:**
  - Add a summary `UAlert` that links to each field.
  - Say in the guideline that the summary gets focus when it is shown.

### 11. Dialog button order is unwritten, and the written rule contradicts the dialogs
- **Type:** guideline missing.
- **Where:** `interface.vue:421` says the main button comes first. Every dialog puts Cancel first and the main button on the right, including the guideline's own demo.
- **Research:** consistency matters more than either order ([NN/g OK–Cancel](https://www.nngroup.com/articles/ok-cancel-or-cancel-ok/)).
- **Change:**
  - Write both orders down. Page forms: left-aligned, main button first. Dialogs: right-aligned, safe choice first, main button last.
  - The void dialog's "Cancel" becomes "Keep invoice".

### 12. One thing goes by several names
- **Type:** example breaks our guideline ("same word for the same thing").
- **Where:**
  - "Payment method" (orders) vs "Payment mode" (invoices) vs "Received by" (the record payment dialog).
  - "Bank transfer" vs "Bank deposit".
  - "Due" vs "Balance due" vs "due".
- **Research:** [NN/g plain language for experts](https://www.nngroup.com/articles/plain-language-experts/), [GOV.UK table](https://design-system.service.gov.uk/components/table/).
- **Change:** use "Payment method" and "Balance due" everywhere, and pick one bank term.

### 13. The empty-state rule always demands a create button
- **Type:** guideline wrong.
- **Where:** `interface.vue:623`. The examples already handle it well: "No payments yet" has no button, and no-match states offer "Clear filters".
- **Research:** [Carbon empty states](https://carbondesignsystem.com/patterns/empty-states-pattern/), [NN/g empty states](https://www.nngroup.com/articles/empty-state-interface-design/).
- **Change:** split the rule into three cases.
  - First use: offer to create.
  - No matches: name the filters and offer "Clear filters".
  - No access or a failed load: say why and give the next step.
  - Lists people can't add to need only the message.

### 14. Error pages drop the app shell and lead with codes
- **Type:** example breaks research, and the guideline is missing the rule.
- **Where:** `errors/[type].vue:8` (`layout: false`), and the big "404", "403" and "500" headlines.
- **Research:**
  - [CMS 404 guidance](https://design.cms.gov/patterns/404-page-guidance/): keep the standard header.
  - [NN/g error messages](https://www.nngroup.com/articles/error-message-guidelines/) and [GOV.UK page not found](https://design-system.service.gov.uk/patterns/page-not-found-pages/): no codes as the headline.
- **Change:**
  - Show 404, 403 and 500 inside the dashboard layout. Offline and maintenance stay bare.
  - Drop the code headline, and keep the code only in the 500 reference.

### 15. The breadcrumb sits inside the page's h1
- **Type:** example breaks a standard.
- **Where:** `UDashboardNavbar` wraps its title slot in `h1`, so the h1 reads "OrdersORD-1048" with a `nav` inside it. On the invoice page, the record ID isn't a heading at all.
- **Research:** [HTML spec](https://html.spec.whatwg.org/multipage/sections.html#the-h1,-h2,-h3,-h4,-h5,-and-h6-elements) (headings hold phrasing content only), [GOV.UK breadcrumbs](https://design-system.service.gov.uk/components/breadcrumbs/).
- **Change:** render the navbar title as a `div` on detail pages, and make the record name the `h1`.
- **Decide:** the `as` prop shape needs a test.

### 16. Fast loads flash a skeleton
- **Type:** guideline missing.
- **Where:** `data.vue:60` says to show no indicator under about 1 second, but apps can't know the load time in advance. The orders demo shows a skeleton for 800 ms.
- **Research:** [NN/g skeleton screens](https://www.nngroup.com/articles/skeleton-screens/), [Primer loading](https://primer.style/ui-patterns/loading/), [GitLab spinner](https://design.gitlab.com/components/spinner).
- **Change:**
  - Rule: wait a moment before showing a loading indicator, and show none if the data arrives first.
  - Fix the demo to match.

### 17. The invoices list has no pagination, and no page size is set
- **Type:** example breaks our guideline, and a guideline is missing.
- **Where:** `invoices/index.vue` renders every row. Orders uses 10 per page.
- **Research:** [Primer data table](https://primer.style/product/components/data-table/guidelines) ("20 rows is a good place to start"), [Carbon data table](https://carbondesignsystem.com/components/data-table/usage/).
- **Change:**
  - Reuse the orders pagination.
  - Set a default page size of 20 in the guideline.

### 18. Settings section links scroll off-screen on phones
- **Type:** example breaks research.
- **Where:** `settings.vue:28-34`. At 360px, "Notifications" is hidden behind a horizontal scroll with no cue.
- **Research:** [NN/g tabs](https://www.nngroup.com/articles/tabs-used-right/).
- **Change:**
  - Drop the icons so all four labels fit.
  - Rule: when sections don't fit, use a vertical list or a select.

### 19. Field widths and the new party dialog break our input rules
- **Type:** example breaks our guideline.
- **Where:**
  - PAN and Next number are as wide as the address field (`settings/index.vue`, `settings/invoicing.vue`), though our own rule uses PAN as its example.
  - The new party dialog (`invoices/new.vue`) puts Contact number and Email on one row, its PAN check doesn't strip spaces or dashes, and its fields lack `autocomplete="off"`.
- **Research:** [Baymard field width](https://baymard.com/blog/form-field-usability-matching-user-expectations), [GOV.UK text input](https://design-system.service.gov.uk/components/text-input/), [Baymard single column](https://baymard.com/blog/avoid-multi-column-forms).
- **Change:** give fixed-length fields a short width, stack the dialog's fields, reuse the PAN transform from settings, and turn off autocomplete.

### 20. The order form preselects an arbitrary payment method
- **Type:** guideline missing, and the example breaks research.
- **Where:** `OrderForm.vue:42` starts new orders on "card".
- **Research:**
  - [GOV.UK radios](https://design-system.service.gov.uk/components/radios/): don't preselect.
  - [NN/g defaults](https://www.nngroup.com/articles/the-power-of-defaults/): preselect only the most common value.
- **Change:**
  - Rule: "Preselect only a value that is right for most entries. Otherwise start empty and require a choice."
  - Start the payment method empty.

### 21. The trend chart has no comparison line
- **Type:** guideline missing.
- **Where:** `overview.vue:338-360`. The tiles compare with the previous 30 days, but the chart doesn't.
- **Research:** [Few, Common pitfalls](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf), [NN/g preattentive dashboards](https://www.nngroup.com/articles/dashboards-preattentive/).
- **Change:**
  - Add the previous period as a muted second line with a legend, and include it in the table view.
  - Add the rule to the Dashboards card.

### 22. The order timeline shows step state only by color
- **Type:** example breaks research.
- **Where:** `orders/[id]/index.vue:53-75`.
- **Research:** [WCAG 1.4.1 use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).
- **Change:** put the state in words in each item's description: "Done, Oct 12", "Current", "Not yet".

### 23. Undo toasts and green toasts used beyond our rules
- **Type:** example breaks our guideline.
- **Where:**
  - Order status and payment changes get a persistent Undo toast (`orders/[id]/index.vue:29-38`), though our rule keeps Undo for changes that are hard to reverse by hand.
  - The role change toast is green (`members.vue:33`), but green is for things added or completed.
- **Research:** [NN/g toggle switches](https://www.nngroup.com/articles/toggle-switch-guidelines/).
- **Change:** make the role toast neutral.
- **Decide:** whether order status changes count as hard to reverse (for example, if they notify the customer).

### 24. "Select all N" disappears on phones
- **Type:** example breaks our guideline.
- **Where:** `orders/index.vue:754-760` (`hidden sm:inline-flex`).
- **Change:** keep it on small screens with a shorter label, such as "All 50".

## Copy and lower impact

### 25. Length errors contradict the limit
- **Where:** "Keep notes under 500 characters", but the limit allows 500.
- **Research:** [GOV.UK error message](https://design-system.service.gov.uk/components/error-message/).
- **Change:** "Notes must be 500 characters or less". Add this pattern to the error list.

### 26. "Can't" and "cannot" are mixed
- **Where:** `invoices/new.vue`, `invoices/[id].vue`, `settings/index.vue`.
- **Research:** [Microsoft contractions](https://learn.microsoft.com/en-us/style-guide/word-choice/use-contractions) says don't mix them. [GOV.UK style](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/) avoids negative contractions, because people misread them.
- **Decide:** keep "can't" (our current rule) or switch to "cannot" for readers of English as a second language.

### 27. Dates have a leading zero, and ranges use dashes
- **Where:** `formatting.vue:21` ("MMM DD, YYYY") and `utils/format.ts` produce "Oct 05, 2024" and "Nov 05 – Dec 04, 2026". The orders footer reads "Showing 1–10 of 50".
- **Research:** [Microsoft dates](https://learn.microsoft.com/en-us/style-guide/a-z-word-list-term-collections/term-collections/date-time-terms), [Atlassian date and time](https://atlassian.design/foundations/content/date-time). GOV.UK uses "to" in ranges.
- **Change:**
  - Format dates as "Oct 5, 2024".
  - In sentences write "Nov 5 to Dec 4, 2026" and "Showing 1 to 10 of 50". Dashes are only for tight labels.

### 28. Time rules are missing
- **Change:** add three rules.
  - A relative time ("2 hours ago") always exposes the exact time.
  - Times read "2:00 PM", or "2 PM" on chart axes.
  - Name the time zone when people may be elsewhere.
- **Research:** [Atlassian date and time](https://atlassian.design/foundations/content/date-time), [Microsoft dates](https://learn.microsoft.com/en-us/style-guide/a-z-word-list-term-collections/term-collections/date-time-terms).

### 29. Guideline cards break their own plain-language rule
- **Where:**
  - "utilize" (`formatting.vue:47`, `buttons.vue:58`, `interface.vue:153`, `core.vue:155`).
  - "relegate" (`buttons.vue:32`).
  - "e.g." (`formatting.vue`).
- **Research:** GOV.UK notes screen readers may read "eg" as "egg".
- **Change:**
  - Write "use" and "for example" or "such as".
  - Add a Writing bullet against "e.g.".

### 30. "Click" in the import step
- **Where:** `import.vue:198`, "or click to choose one".
- **Research:** [Microsoft describing interactions](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/describing-interactions-with-ui).
- **Change:** "Drop a CSV file here, or choose one."
- **Writing bullet:** use verbs that work for every input (select, choose, enter).

### 31. Generic links, and toasts that don't lead with the subject
- **Where:**
  - "View all" (`overview.vue:398`).
  - "Exported 3 orders" (`orders/index.vue:292`), against our toast rule.
- **Research:** [NN/g Learn more links](https://www.nngroup.com/articles/learn-more-links/), [NN/g first 2 words](https://www.nngroup.com/articles/first-2-words-a-signal-for-scanning/).
- **Change:** "View all unpaid invoices" and "3 orders exported".
- **Writing bullet:** start labels with the words people scan for.

### 32. Character counters show used out of the limit at all times
- **Where:** `OrderForm.vue:222`, `settings/invoicing.vue:324`.
- **Research:** [GOV.UK character count](https://design-system.service.gov.uk/components/character-count/), tested with 17 users.
- **Change:** show "23 characters remaining" from 75% of the limit, announced politely, and allow going over with an error.

### 33. The submit rule says to disable "on successful submission"
- **Where:** `interface.vue:450`.
- **Change:** "While saving, disable the button, show a spinner and change the label, such as Saving…"

### 34. Smaller gaps
- **Columns menu.** Tables with many optional columns may offer a Columns menu that shows how many are hidden ([NN/g data tables](https://www.nngroup.com/articles/data-tables/), [Smashing complex tables](https://www.smashingmagazine.com/2019/02/complex-web-tables/)).
- **Filter option counts**, as the status tabs already show ([NN/g applying filters](https://www.nngroup.com/articles/applying-filters/)). Optional.
- **Empty cells.** Leave them blank when a value doesn't apply, use 0 only for a real zero, and use a word when absence means something ([Primer](https://primer.style/product/components/data-table/guidelines)).
- **Single-action menus.** A row menu never holds a single action or repeats the row link. Remove "Open" from the invoices menu ([Carbon](https://carbondesignsystem.com/components/data-table/usage/)).
- **Orders table header** doesn't stay in view. This needs a browser check, since `sticky` may not work while the panel body scrolls ([NN/g data tables](https://www.nngroup.com/articles/data-tables/)).
- **Modals vs. slideovers card.** Add a third option, "use a page for long or multi-step tasks". Also: no dialog opens from inside a dialog, and dialogs open only in response to something the person did ([NN/g modal dialogs](https://www.nngroup.com/articles/modal-nonmodal-dialog/)).
- **Widths.** Settings (`lg:max-w-2xl mx-auto`) and import (`max-w-4xl mx-auto`) are centered, against the "max-w-3xl, aligned to the start" rule.
- **Roles in sentences** are lowercase ("a member", "an admin").
- **Numerals.** Write digits for specific facts, so "5 wrong codes", not "Five wrong codes" ([NN/g numerals](https://www.nngroup.com/articles/web-writing-show-numbers-as-numerals/)).
- **Earlier audit leftover.** The demo toast "Congratulations!" (`interface.vue:36`) still has an exclamation mark.
