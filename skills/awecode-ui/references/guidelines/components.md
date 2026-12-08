# Components and patterns

Buttons, modals, tables, filters, and forms.

Source: https://awecode.com/design-system/guidelines/components

## Buttons & calls to action (CTAs)

### Primary vs. secondary actions

Establish a clear visual hierarchy by restricting interfaces to a single primary action per view or form. Use the `solid` primary variant to draw focus to the main objective, and use `outline` or `soft` secondary variants for all other actions.

### The ghost variant

Use the `ghost` variant for actions of low importance, such as "Cancel", "Back", or "Skip". This reduces visual clutter while ensuring the action remains accessible without competing with primary or secondary objectives.

### Split buttons & dropdowns

Use split buttons when you have more than two related tasks. They keep the primary action instantly accessible, while grouping alternatives in a dropdown. The main button triggers the default action (such as “Save”), and the chevron opens less common options.

### Icons within buttons

Enhance button scannability by including a leading or trailing icon, but avoid overusing them. When using a standalone icon button without a label, always pair it with a tooltip and an `aria-label` for accessibility.

## Display & navigation patterns

### Modals vs. slideovers

Use a modal for a quick confirmation or a simple input, such as renaming something. Use a slideover for a longer task tied to the page, such as viewing or editing one record, when keeping the list in view helps people keep their place. Both block the page behind them, so the task must make sense on its own. Use a page for a long or multi-step task. In a multi-step task, going back keeps everything entered. If a change to an earlier step would throw away later work, ask first. Never open a dialog from inside a dialog, and open dialogs only in response to something the person did.

### Pagination vs. infinite scroll

Implement traditional pagination for data tables where users need to skip to specific pages or reference exact locations. Reserve infinite scroll for feed-like interfaces or continuous discovery streams where exact positioning is irrelevant. Show 20 rows per page by default. Keep a list's page, search, filters and sort in the URL, so Back from a record returns to the same place and a shared link shows the same list. Update the URL in place as they change, so typing a search does not add a Back step per letter. Previous and next on a record walk the list it was opened from.

### Expand / collapse components

For elements that toggle states, use the down chevron when it is collapsed, and the up chevron when it is expanded.

### Text truncation

When long text has to fit a small space, such as a table cell or a small card, cut it to one line with an ellipsis. The full text must still be reachable without hovering: on the record's own page, in its preview, or by wrapping where there is room. A tooltip with the full text is a convenience for mouse users, never the only way to read it, because keyboard and touch users cannot open a tooltip on plain text. Wrap text to the next line in detail views and longer prose.

### Tables

- **Sorting.** Let people sort by the columns they scan or compare, such as date, name and amount, and sort the whole list, not just the page on screen. State the default sort. A sorted column's header says its direction in words for screen readers ("Total, sorted descending"), not only with an arrow.
- **Numbers.** Right-align numbers and their headers, with tabular figures, so digits line up.
- **Filters.** Applied filters stay visible, each with its own remove button, plus a **Clear filters** button. On small screens, filters may move behind a **Filters** button. Then show each active filter below it as a chip with its own remove button, not just a count. Filters that apply as they change hide the results behind the panel, so its close button gives the count, such as **Show 24 orders**, or says **No matching orders**.
- **Views and filters.** Use tabs for saved views, such as All, To-do and Completed. Use selects for attributes, such as status or payment.
- **Row actions.** Show one or two common actions in the row. Put the rest in the row's "…" menu. A menu never holds a single action: show that action as a button instead.
- **Empty cells.** Leave a cell blank when the value does not apply, such as the balance due on a draft. Use 0 only for a real zero, and use a word when the absence means something, such as "Not issued".
- **Optional columns.** A table with many optional columns may offer a **Columns** menu that says how many are hidden.
- **Long tables.** When a table can be taller than the screen, keep its header in view.
- **Wide tables.** When a table scrolls sideways, keep the first column (the one that names the row) in place.

### First column links to the record

- The first column of a list shows what people call the record, and links to it. Use a name or number people recognize and say out loud: a person's full name in a user list, a product's name, or a document number such as `INV-0004`. Use a machine identifier (a database ID or UUID) only when the record has nothing friendlier.: Style that cell as a link: medium weight, primary color, underlined on hover. Link only this cell, not the whole row, so text in other cells stays selectable and other cells can hold their own actions.

### Carousels

Prefer the peek style: make each slide narrower than the carousel (`:ui="{ item: 'basis-4/5' }"` (80% of the width) with `align="start"`) so part of the next slide is always visible. The cut-off slide tells users there is more to the side, which matters most when arrows and dots are small, hidden on touch devices, or left out entirely. Use full-width slides only when each slide must be seen whole, such as a single hero image.

### Date range filters

Every date range filter offers the same presets, in groups: **Custom…** first, so it is always in view; **All time**; **Today** and **Yesterday**; **Last 7 days**, **Last 30 days**, **Last 90 days** and **Last 12 months**; **This week**, **This month** and **This year**. Within a group, put the presets users pick most often first, and leave out presets that do not fit the data (no Today for monthly figures). Default to the most common choice, usually Last 30 days, and keep the choice in the URL. Put the filter at the right of the top bar when it is the page's only filter, and with the other filters in the toolbar when there are more.

- **Last N** ranges are rolling and include today. **Last 12 months** is the current month so far plus the 11 whole months before it, so monthly charts show whole months.
- **This** ranges run from the start of the week, month or year to today. Weeks start on Sunday.
- **Custom…** opens a range calendar right away. Limit it to dates that have data, and never the future.
- Compare like with like, and say what is compared: a rolling range with the same number of days right before it ("vs previous 30 days"), a This range with the same span so far of the period before ("vs same days last month"), and Today with yesterday up to the same time. All time has nothing to compare with, so show where the data starts instead.
- Charts use hours for a single day, days for up to about three months, and months beyond that. Mark the bucket that is still in progress (a dashed line, "to date") so it does not read as a drop.

## Forms & actions

### Autofocus

Use the HTML `autofocus` attribute on the first field when a modal or slideover opens, and on single-task pages such as sign-in or a create or edit form. On other pages, leave focus at the start of the page so people hear the title and reach the skip link first. Never autofocus a destructive button.

### Required and optional fields

- Mark every required field with an asterisk after its label, including selects and radios that start with a value. The asterisk means the field cannot be left empty. It is only visual, so also mark the control itself as required, so screen readers say so. Keep the browser's own validation bubbles off, so only our messages show.
- It is recommended to mark optional fields with a quiet "Optional" hint on the right of the label. On settings rows, where the label sits beside the field, and above short fields, put it right after the label instead, so it stays next to the label it belongs to.
- In a grid of inputs under column headers, such as invoice line items, mark the column header.

### Form layout

- One column by default. Put fields side by side only when they describe one thing, are related, or are similar, such as order status and payment status, or contact number and email.
- Labels go above fields. Settings pages are the exception: label on the left, field on the right.
- Make each field about as wide as its expected answer. For example, a PAN field is narrower than an address.
- Preselect only a value that is right for most entries. Otherwise start empty and require a choice.
- A placeholder can hold an example or a light hint. Never use it as the label, for anything people need to answer correctly, or for text that looks like a value, such as "$0.00". People may think the field is already filled in and skip it.
- Button labels are a verb and an object, such as "Create order" or "Send invitation", not "OK" or "Submit".
- Button order depends on where the buttons are. On a page, they sit at the left under the form: the main button first, then secondary buttons, then Cancel. In a dialog, they sit at the right: the safe choice first, such as Cancel or Keep invoice, and the main button last.

### Error messages

- Check a field when the person leaves it, clear the error as soon as it's fixed, and check everything again on submit.
- Start with what to do and name the field: "Enter the business name", "Select a party".
- Show the expected format instead of saying "valid": "Enter an email address like name@example.com".
- For a length limit, say the limit is allowed: "Notes must be 500 characters or fewer", not "under 500 characters".
- Do not use "invalid", "required", "please" or "sorry".
- On long forms, also show a summary at the top on submit, and move focus to it. List each error as a link to its field, and say which row an error in a repeated row belongs to.

### Form submissions

- Keep submit buttons enabled while there are errors. On submit, show every error next to its field and move focus to the first field with an error, in page order. A disabled button cannot say why it is disabled, and fields not touched yet show no error. Disable it only while saving, or on a settings group with nothing changed yet.
- While saving, disable the button, show a spinner and change the label, such as “Saving…”.
- Leaving a form with unsaved changes asks first, both for links inside the app and for closing the tab. Saving clears the changes, so moving to the saved record does not ask.

### Destructive actions

Do not interrupt people for actions they can take back. Match the safeguard to what can be lost:

- **Can be undone** (archive, delete with a way to restore): act at once and show a toast with **Undo** that stays until it is dismissed, however many items it affects. The change is saved at once, and Undo sends a second request that reverses it.
- **Permanent, one item or a few:** confirm in a dialog that names the item and says what happens ("Delete draft INV-0004? This cannot be undone."). The buttons name the outcome, such as **Delete draft** and **Keep draft**, not OK and Cancel. Creating a legal or financial record that cannot be undone, such as issuing an invoice, also needs this dialog: "Issue INV-0026? Once issued, it cannot be edited or deleted, only voided." Other new records do not.
- **Permanent and wide-reaching** (a company, a fiscal year, all data): ask people to type the item's name before the delete button works.
- **Sends something** (an email to a customer, a message to a team): Undo cannot take back what was sent, so say what will be sent before the change happens, for example in a confirmation dialog.
- **Legal or financial records** (issued invoices, posted entries): never delete. Void or reverse them with a required reason, and keep the record visible as voided.

Destructive buttons use the `error` color and must never be the default focused element.

### Saving settings

- **Fields that belong together save together.** A group such as the business details is one form with one **Save changes** button at the top right of the group, including any selects inside it. The button stays disabled until something changes.
- **A control that stands alone saves at once.** A notification switch or a member's role applies as soon as it changes and shows a short toast. Add **Undo** to the toast when the change is hard to reverse by hand, such as a role change or removing someone. A switch needs no Undo: flipping it back is the undo.
- Split settings into sections, each on its own route, and link them in the toolbar below the page title.

[See it in the settings example](https://awecode.com/design-system/examples/settings)

### Inputs

- Do not limit length with `maxlength`. It silently cuts off pasted text, so a wrong value is saved without a warning. Check the length on submit and say what is expected, such as "PAN is 9 digits".
- For long text with a limit, show a count only from 75% of the limit: "125 characters remaining", then "23 characters too many" next to the error. Never stop typing at the limit, and read the count to screen readers only when typing pauses.
- Accept the spaces and dashes people type or paste in numbers and codes, and remove them before checking.
- For numbers that are not amounts, such as PAN or phone numbers, use a text field with `inputmode="numeric"` so phones show the number keypad.
- Hide increase and decrease arrows on amounts.
- **Units and currency go in the label**, such as "Rate (Rs)" or "Disc. %", and also as a prefix or suffix inside the field when there is one. That way the unit is still visible when a screen reader reads the label, or when the field is empty.
- **Turn on autofill for the person's own details** with `autocomplete` (name, email, phone). Turn it off with `autocomplete="off"` when entering someone else's details, such as a customer on an order. Otherwise the browser fills in your own name.
- **Date fields:** always accept typing, in ISO format. A calendar is a helper beside the field, for dates close to today such as an invoice or payment date. Leave it out for dates people already know, such as a date of birth.
