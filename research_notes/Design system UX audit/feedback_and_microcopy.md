# Feedback, confirmation, error handling and UI writing: standards and audit

Scope: business/admin web apps. Audit target: /home/dipesh/pro/ds (Nuxt 4 + Nuxt UI 4). File references are repo-relative with line numbers. Audit labels: **GOOD** (follows a proven convention), **BREAKS** (contradicts a sourced convention), **SILENT** (guideline says nothing; examples may or may not cover it).

Local facts used below (read from code, not web sources):
- Toaster is configured as `<UApp :toaster="{ position: 'top-right' }">` (app/app.vue:24). No duration or max is set, so Nuxt UI defaults apply: `duration` 5000 ms and `max` 5 visible toasts (node_modules/@nuxt/ui/dist/runtime/components/Toaster.vue:24, :28; useToast.js:18 drops the oldest beyond `max`).
- No example anywhere shows a failed save, failed optimistic update, or error toast (grep of app/pages/examples and app/components/examples for error/catch/failed toasts returns nothing).

## 1. Undo vs confirmation dialogs; confirmation wording; typed confirmation

### Takeaway
The evidence base says: prefer undo for recoverable actions, reserve confirmation for rare, serious, irreversible actions, label buttons with the specific outcome (not Yes/No/OK), set no default, and use a nonstandard step (typing) only for the rarest, most dangerous cases. Our guideline and examples follow this closely; gaps are typed confirmation, how undo is implemented server-side, and undo toast timing.

### Cited Findings
- Confirmation dialogs only help if they are rare: "If you cry wolf too many times, people will stop paying attention"; automated clicking "provides no protection at all." (Jakob Nielsen, 2018) — [NN/g: Confirmation Dialogs Can Prevent User Errors (If Not Overused)](https://www.nngroup.com/articles/confirmation-dialog/)
- Same source: be specific about the consequence; avoid "Are you sure?"; avoid Yes/No and use outcome labels such as "Delete file" / "Keep file"; include identifying details (names, counts); do not default to "Yes", and "no default is probably best." — [NN/g 2018](https://www.nngroup.com/articles/confirmation-dialog/)
- Same source: undo is the stronger safeguard ("go to great lengths to provide undo"); for the most dangerous actions require a nonstandard step such as typing a word so the response cannot become automatic, reserved for rare serious cases. — [NN/g 2018](https://www.nngroup.com/articles/confirmation-dialog/)
- Habituation is measured, not just asserted: Bravo-Lillo et al. (SOUPS 2013) habituated participants to a dialog by repeated responses; increasing habituation caused about a three-fold decrease in participants who noticed a change in the dialog, unless "attractors" forced interaction with the changed field. — [Bravo-Lillo et al., SOUPS 2013 (PDF)](https://microsoft.com/en-us/research/wp-content/uploads/2016/02/a6_Bravo-Lillo.pdf)
- Advocacy essays (not experiments) for undo over warnings: Aza Raskin, "Never Use a Warning When You Mean Undo" (A List Apart, 2007) — [A List Apart](https://alistapart.com/article/neveruseawarning); David Platt, "To Confirm Is Useless, To Undo Divine" (MSDN Magazine, 2005) — [Microsoft Learn archive](https://learn.microsoft.com/en-us/archive/msdn-magazine/2005/march/%7B-end-bracket-%7D-to-confirm-is-useless-to-undo-divine)
- No controlled study comparing undo vs confirmation head to head was found. — search result summary, see Gaps.
- GOV.UK: warning (destructive) buttons only for actions with "serious destructive consequences that cannot be easily undone by a user"; colour alone does not convey severity, so context and button text must make the outcome clear; recommends a confirmation step with the warning button as the final confirmation. — [GOV.UK Design System: Button](https://design-system.service.gov.uk/components/button/)
- Typed confirmation in practice: GitHub repository deletion asks the user to read effects, then type the repository name before a final delete button; some deleted repos can be restored within 90 days. — [GitHub Docs: Deleting a repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/deleting-a-repository)

### Audit
- **GOOD** app/components/guidelines/interface.vue:365: "Do not interrupt people for actions they can take back... apply it immediately and show a toast with an Undo action. Ask for confirmation in a dialog only when the action is permanent or affects many items at once. Destructive buttons... must never be the default focused element." Matches NN/g 2018 (undo first, confirmation rare, no default).
- **GOOD** interface.vue:378-399: dialog title "Delete account permanently?", description states consequence and "This cannot be undone.", buttons "Cancel" / "Delete account" (specific verb + noun, error color). Matches NN/g specific-label rule and GOV.UK warning button guidance.
- **GOOD** app/pages/examples/invoices/[id].vue:67-83, 481-531: void is legal-record, irreversible, so it confirms; title is specific (`Void ${id}?`), description explains outcome and irreversibility, primary button "Void invoice", requires a reason (textarea autofocused, not the destructive button), and blocks voiding when payments exist with an explanation and remedy ("Refund the Rs X received before voiding it."). This is an "attractor"-style forced interaction (Bravo-Lillo 2013) without a typed-name gimmick, which is appropriate for a non-catastrophic action.
- **GOOD** app/pages/examples/orders/index.vue:184-240 and orders/[id]/index.vue:30, 82: delete, bulk delete and bulk status changes apply immediately with Undo in the toast; toast names the object or count (`INV`/order id, "3 orders deleted"). Matches NN/g identifying-details guidance.
- **BREAKS (internal inconsistency, mild)** interface.vue:365 says confirm when the action "affects many items at once", but app/components/guidelines/data.vue:242 says bulk actions "Apply actions immediately and offer Undo in the toast instead of a confirmation dialog", and orders/index.vue:206-216 bulk-deletes with no confirmation. NN/g supports undo over confirmation when undo truly exists; the two guideline lines need one rule (for example: "many items" confirm only when there is no undo).
- **SILENT** typed confirmation: no guideline covers when to require typing a name (NN/g 2018: rare, most dangerous; GitHub practice). Candidates in an ERP: deleting a company/branch, purging records, closing a fiscal year.
- **SILENT** undo implementation: guidelines never say whether Undo means "delay the server commit until the toast closes" or "issue a compensating request". members.vue:33-42 removes a person "at once"; in a real system access would be revoked immediately, so Undo semantics matter (permissions, emails already sent). Example code is client-only.
- **SILENT** undo window vs toast lifetime: undo toasts use the 5 s Nuxt UI default (app/app.vue:24, no duration set). See section 2 for sources that say actionable toasts should persist or last up to 10 s.

### Inferences
- The interface.vue rule plus the invoice void example form a strong, defensible policy. The most valuable addition is a short decision table: recoverable → act + Undo; irreversible single item → specific confirm dialog; irreversible and high-blast-radius → confirm with typed name; legal records → never delete, void with reason.
- Because undo here appears only inside a 5 s toast, a user who looks away loses the only recovery path. A persistent recovery path (trash/"Recently deleted", or an activity log with revert) would make the "act immediately" rule safer; none of the examples show one.

### Gaps
- No peer-reviewed study directly measuring error rates of undo vs confirmation in business apps was found.
- No research found on optimal undo window length; Material's 4-10 s range (section 2) is a guideline, not a study result.

## 2. Toasts/snackbars vs inline messages vs banners; duration, placement, stacking, actions

### Takeaway
Consensus: toasts are for brief, non-critical confirmations; errors that need fixing belong inline next to their source or in a persistent banner/alert; actionable toasts either persist until dismissed (Carbon) or last 4-10 s (Material), and timed toasts with actions raise WCAG 2.2.1 and keyboard-access problems. Our guideline gets the toast/alert split right but is silent on duration, stacking, errors in toasts, colour semantics of toasts, and accessibility of the Undo action.

### Cited Findings
- Material Design: snackbar disappears after a minimum of 4 s and maximum of 10 s; can contain a single action; current spec makes Dismiss/Cancel optional (v1 forbade them). — search summary of [Material snackbars](https://material.io/components/snackbars) and [Material v1 snackbars & toasts](https://m1.material.io/components/snackbars-toasts.html) (direct fetch of m3.material.io returned no body text, so this is via search result, treat as secondary)
- Flutter changed behaviour so a SnackBar with an action no longer auto-dismisses (accessibility motivation). — [Flutter breaking change: SnackBar with action no longer auto-dismisses](https://docs.flutter.dev/release/breaking-changes/snackbar-with-action-behavior-update.md) (title only seen in search results; details not fetched)
- IBM Carbon: toasts are "short, time-based messages"; toasts without actions can auto-dismiss; toasts with actions "persist until dismissed by user"; placement "typically in the top right of the page"; multiple toasts stack vertically with newest on top; max three lines; "Don't use notifications that dismiss on a timer for critical or emergency messages." Inline notifications and banners persist until dismissed or resolved. — [Carbon: Notification pattern](https://carbondesignsystem.com/patterns/notification-pattern/)
- Adrian Roselli (2020, updated 2026): toasts that "go away after a few seconds" violate WCAG 2.2.1 Timing Adjustable unless users can set or extend duration; ARIA status/alert/log roles are "not a fit for rich content nor interactive children"; if a message needs focus or controls it is a dialog, "not a toast"; status messages must meet WCAG 4.1.3. — [Adrian Roselli: Defining 'Toast' Messages](https://adrianroselli.com/2020/01/defining-toast-messages.html)
- WCAG 4.1.3 Status Messages (AA): status messages must be announced by assistive tech without moving focus; `role="status"` (implicit `aria-live="polite"`) is the standard technique; the live region must exist in the DOM before text is inserted. — [W3C Understanding 4.1.3](https://w3c.github.io/wcag/understanding/status-messages.html); [W3C ARIA22](https://w3.org/WAI/WCAG22/Techniques/aria/ARIA22)
- NN/g: match severity to presentation: minor issues can use subtle labels, toasts or banners; modal dialogs for severe errors; display errors close to their source. (Neusesser & Sunwall, 2023) — [NN/g Error-Message Guidelines](https://www.nngroup.com/articles/error-message-guidelines/)
- Other systems (secondary, from search snippets): Workday advises avoiding stacking multiple dismissible toasts; Elastic keeps error detail in form validations/callouts rather than toasts; Guidewire Jutro auto-dismisses after 5 s and uses inline or modal for persistent messages. — [Workday Canvas notifications](https://canvas.workday.com/v9/patterns/notifications); [Elastic EUI toast guidelines](https://eui.elastic.co/pr_8488/new-docs/docs/display/toast/guidelines); [Guidewire Jutro toast](https://docs.guidewire.com/jutro/documentation/10.13/toast-component)

### Audit
- **GOOD** app/components/guidelines/interface.vue:492: toasts "exclusively for temporary success states or transient feedback", short title, Undo when reversible; inline outline Alerts for persistent issues requiring resolution. Matches Carbon and NN/g severity mapping.
- **GOOD** top-right placement (app/app.vue:24, interface.vue:492) matches Carbon's convention for desktop web apps. (Material's bottom placement is a mobile-first convention; either is defensible if consistent.)
- **GOOD** import example keeps row errors inline, next to the cell, with an "With errors" filter and counts (app/pages/examples/import.vue:313-314, 352-362), not in toasts. Matches NN/g "close to the error's source" and Elastic.
- **BREAKS (accessibility risk)** Undo toasts auto-dismiss after the 5 s default (no `duration` anywhere; app/app.vue:24). Carbon says actionable toasts persist; Roselli says timed toasts breach WCAG 2.2.1; Material's ceiling is 10 s. Affected: orders/index.vue:189-192, 212-216, 236-240; orders/[id]/index.vue:30-33, 82; settings/members.vue:25-29, 36-41; interface.vue:17-21. Mitigation options: longer `duration` for toasts with actions, `duration: 0` (persist), and a keyboard path to Undo (for example a shortcut like Ctrl/Cmd+Z shown in the toast). Note: whether Nuxt UI/Reka pauses the timer on hover/focus was not verified here.
- **BREAKS (consistency)** the same kind of event gets different toast styling: deleting an order is neutral with a trash icon (orders/index.vue:236-239) but removing a member is green `success` with a check icon (members.vue:36-40); Undo button is default-styled in orders but `neutral outline` in members and interface.vue:20. A removal shown as green "success" also conflicts with interface.vue:75 ("Color is reserved for meaning").
- **SILENT** stacking/max: guideline does not say how many toasts may show (Nuxt UI default is 5; Workday says avoid stacking) or how to collapse repeated ones. notifications.vue:41 uses a fixed `id: 'notifications-saved'` so repeated saves replace one toast: a good pattern that the guideline does not document.
- **SILENT** error toasts: guideline never says what to do when a background save fails (toast with Retry? inline alert? revert?). No example shows a failure.
- **SILENT** banners: no guideline for app-wide banners (maintenance scheduled, offline, trial expiring, read-only mode). Carbon distinguishes banners from inline and toast.
- **SILENT** toast copy rules: past-tense "Object verbed" pattern is used consistently in examples ("Order created", "Payment recorded", "INV-0004 voided") but not written down. Exceptions that break that pattern: interface.vue:31 "Congratulations!" and config.vue:296 "Copied to clipboard!", kitchen-sink.vue:71 "Success!" (exclamation marks, generic title).

### Inferences
- The cleanest fix that stays within stock Nuxt UI: document three toast tiers (plain confirmation, auto-dismiss 5 s; confirmation with Undo, longer or persistent; failure, persistent with Retry) and use neutral colour for confirmations that are not "positive" outcomes (removal, void, delete).

### Gaps
- Could not fetch Material 3 snackbar page body; durations come via search summaries.
- No empirical study found comparing toast vs inline vs banner on noticing or task success in admin apps.

## 3. Error messages; error codes/references; full-page errors; offline and maintenance

### Takeaway
NN/g (2023) and GOV.UK converge: show errors next to their source, in plain human language, say what happened and how to fix it, never blame the user, avoid "invalid/valid", "please", "sorry", "oops", keep the user's input, and use separate pages (not field errors) for permission and service failures. Our full-page error example is strong; our field validation copy is mostly GOV.UK-style but inconsistent, and the guideline itself has no error-writing rules.

### Cited Findings
- NN/g (Tim Neusesser and Evan Sunwall, 2023): visibility (near source; never colour or animation alone; severity-matched presentation; don't show errors too early, "a hostile pattern"); communication (human-readable, describe the specific problem, "Generic messages such as An error occurred lack context", offer remedies, positive non-judgmental tone, avoid "invalid", "illegal", "incorrect"); efficiency (prevent likely errors, "Let users correct errors by editing their original action instead of starting over", offer quick fixes, concisely explain the system); total failure: apology plus something memorable. Cites ~350 million people with colour-vision deficiency. — [NN/g Error-Message Guidelines](https://www.nngroup.com/articles/error-message-guidelines/)
- Error handling is Nielsen heuristic #9 ("Help users recognize, diagnose, and recover from errors"; heuristics 1994, updated 2020/2024). — [NN/g 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- GOV.UK error message component: show next to the field and in an error summary; say what happened and how to fix it; avoid "forbidden", "illegal", "you forgot", "prohibited", "please", "sorry", "valid"/"invalid", "oops"; use instructions for empty fields ("Enter your first name") and descriptions for wrong input ("Name must be 35 characters or less"); avoid "This field is required"; different messages for different problems; never clear fields; visually hidden "Error:" prefix for screen readers; don't use error messages for ineligibility, permission, or service problems (use a separate page). — [GOV.UK Design System: Error message](https://design-system.service.gov.uk/components/error-message/)
- GOV.UK email pattern uses "Enter an email address in the correct format, like name@example.com" rather than "valid". — [GOV.UK Design System: Email address pattern](https://design-system.service.gov.uk/patterns/email-addresses/) (not fetched in this session; wording from prior knowledge of the pattern, verify before quoting)

### Audit
- **GOOD** app/pages/examples/errors/[type].vue:22-55: each state says what happened, whether it is the user's fault ("It's not something you did"), and next steps; 403 names the signed-in account and role and offers "Request access" / "Switch account" (lines 33, 96-102); offline reassures "Anything you already saved is safe"; maintenance gives a concrete return time in Nepal time; 500 shows a short copyable reference `ERR-7F3K2` (lines 17, 84-87, template ~138-145) and pre-fills it in the support email subject (line 104). Matches NN/g communication + remedy rules and GOV.UK's "separate page for permission/service problems".
- **GOOD** 404 search prefilled from the URL slug (errors/[type].vue:58-61): an NN/g "quick fix" ("guess the correct action").
- **GOOD** void-blocked state gives a remedy (invoices/[id].vue:486-492); import result explains skipped rows and offers "Download skipped rows" with errors attached (import.vue:408-413): NN/g "keep input / let users correct".
- **GOOD (mostly)** field messages follow GOV.UK "Enter X" style: "Enter the business name" (settings/index.vue:12), "Enter the amount received" (invoices/[id].vue:37), "Pick the payment date" (:40), "Enter why this invoice is being voided" (:70), "Enter a number, such as 1500" (composables/useExampleProductImport.ts:88), "Cannot be more than the amount due (Rs X)" (invoices/[id].vue:39).
- **BREAKS** app/components/examples/Payment.vue:18-28 uses "Name is required", "Card number is required", "CVV is required", "Month is required" (GOV.UK: avoid "required"-style messages; use "Enter the name on the card"). Inconsistent with every other form.
- **BREAKS (minor)** "Enter a valid email address" (settings/index.vue:14, invoices/new.vue:103, members.vue:56, auth/sign-in.vue:34, forgot-password.vue:12, OrderForm.vue:25) and "Enter a valid 16-digit card number" / "Enter a valid CVV" (Payment.vue:22, 26). GOV.UK says "valid" adds nothing and to state the expected format.
- **BREAKS (minor)** "Must be more than 0" / "Cannot be negative" (invoices/new.vue:36-51) omit the field name; GOV.UK says include language from the label so the message stands alone in an error summary or screen reader.
- **BREAKS** interface.vue:415 "Disable submit buttons when validation fails and errors are already visible" and the demo at interface.vue:428-440 (disabled "Sign Up" behind a tooltip). GOV.UK: disabled buttons "have poor contrast and can confuse some users, so avoid them if possible"; NN/g says catch errors and show them, not hide the action. Better: keep submit enabled and show errors on submit (Nuxt UI `UForm` does this). Note interface.vue:459 ("Save changes ... stays disabled until something changes") is a more defensible use (nothing to submit) but still subject to the GOV.UK caution.
- **SILENT** the guideline (interface.vue:540) has only one sentence on 404/500 and no rules for field-error copy, error summaries, error codes/references, offline, maintenance, or failed background saves. The examples are ahead of the guidelines here.
- **SILENT** error summary at top of long forms (GOV.UK) is not mentioned; invoices/new.vue is a long form.

### Inferences
- Promoting the errors/[type].vue comment (lines 5-6: "says what happened, whether it is the person's fault, and what they can do next") into the guideline, plus a short field-error word list (Enter/Select/Pick + field name; no "valid", "required", "please", "sorry", "oops", "invalid"), would close most of the gap.

### Gaps
- No quantitative study found on support-ticket or task-completion effects of error references/codes; the reference practice is convention.
- University of Reading research behind GOV.UK content principles was not reviewed directly.

## 4. Optimistic UI, loading/progress indicators and timing, success feedback

### Takeaway
Response-time limits (0.1 s instant, 1 s flow, 10 s attention) are well established; show no indicator under ~1 s, a spinner/skeleton for ~1-10 s, and percent-done with an estimate for >10 s. Our guideline over-applies indicators ("Always provide immediate visual feedback... skeletons") without timing thresholds, and its "optimistic" card describes SWR caching rather than optimistic updates with rollback and failure messaging.

### Cited Findings
- 0.1 s: limit for feeling the system reacts instantaneously; 1.0 s: limit for uninterrupted flow of thought; 10 s: limit for keeping attention, beyond which users need feedback on expected completion. (Nielsen 1993, citing Miller 1968 and Card et al. 1991) — [NN/g Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
- Progress indicators (Katie Sherwin, 2014): "Use a progress indicator for any action that takes longer than about 1.0 second"; under 1 s a looped animation is distracting; looped spinners for 2-10 s; percent-done for 10 s or more, also for record batches with labels like "Updating address 3 of 50"; >10 s also show an estimate. A University of Nebraska-Lincoln study found users who saw a looping progress bar were "willing to wait on average 3 times longer". — [NN/g Progress Indicators Make a Slow System Less Insufferable](https://www.nngroup.com/articles/progress-indicators/)
- Skeleton screens: unnecessary when load < 1 s; NN/g describes them as for full-page loads. — [NN/g Skeleton Screens 101](https://nngroup.com/articles/skeleton-screens/) (via search snippet); SAP Fiori uses skeletons when load exceeds 1 s — [SAP Fiori skeleton loading](https://www.sap.com/design-system/fiori-design-ios/v26-4/components/progress-indicators/skeleton-loading/usage)
- "Do nothing" is a valid option when the redraw itself is evidence of success. — [Adrian Roselli 2020](https://adrianroselli.com/2020/01/defining-toast-messages.html)

### Audit
- **GOOD** data.vue:90 and orders/index.vue:13, 607: never show the empty state while loading. Prevents a false "No orders" message (NN/g heuristic #1 visibility of system status).
- **GOOD** data.vue:144: render modals immediately and load inside them (keeps response under 0.1 s for the open action).
- **GOOD** data.vue:15 and :217: search spinner only after the 300 ms debounce, avoiding flicker for fast responses (consistent with NN/g "under 1 s an indicator distracts").
- **GOOD** inline status changes apply instantly with Undo (orders/[id]/index.vue:30-33, orders/index.vue:184-193): optimistic in effect.
- **BREAKS (over-applies)** data.vue:57 "Always provide immediate visual feedback for all user interactions. Utilize skeletons, loading icons, and progress indicators" and data.vue:90 "Always provide structural visual feedback during initial data fetches". NN/g and SAP say no indicator for actions/loads under ~1 s. Add a threshold (for example: show after ~300-1000 ms; percent-done for >10 s or record batches).
- **BREAKS (mislabelled)** data.vue:71-75 "Optimistic Loading & SWR" describes stale-while-revalidate caching, not optimistic updates. The guideline has no rule for optimistic mutations: apply locally, send in background, and on failure revert plus tell the user what was not saved with a Retry. No example shows the failure path.
- **BREAKS (debatable)** data.vue:115 disables Cancel while an action is loading "to prevent interrupted or orphaned requests". NN/g's >10 s guidance implies users need a way out of long operations; for short saves disabling is harmless, for long ones (import, bulk jobs) it traps the user. import.vue:383 "Importing..." has no progress count or cancel; NN/g suggests "Importing 340 of 1,200" for record batches.
- **SILENT** long-running/background jobs (exports, imports over 10 s, report generation): no guidance on percent-done, estimates, or notifying on completion.
- **SILENT** success feedback rules: when a redirect or visible change is enough vs when to toast. Examples toast on almost every save; OrderForm.vue:77-81 adds a description repeating the id ("Order created" / "ORD-1 saved."), which is redundant when the user lands on the order.
- Loading-label copy: interface.vue:416 recommends changing labels to "Saving..." and examples use three dots ("Signing Up..." interface.vue:436, "Trying again..." errors/[type].vue:91, "Importing..." import.vue:383, "Sending..." members.vue:232). Typographic ellipsis "…" vs "..." is unspecified (**SILENT**); interface.vue:313 already uses "Custom…" (real ellipsis), so the system is inconsistent.

### Inferences
- Nuxt UI `loading` on UButton already renders a spinner; changing the label as well (interface.vue:416) doubles the signal. Fine to keep, but the guideline should pick one style and the ellipsis character.

### Gaps
- No primary study found on optimistic UI error rates or user trust when optimistic updates fail; this is engineering convention. Treat as a gap rather than a sourced finding.
- The University of Nebraska-Lincoln study is cited by NN/g without authors or year.

## 5. UI writing: case, button labels, plain language, numbers/dates/currency for Nepal, terminology, heuristics

### Takeaway
Sentence case for UI is the dominant convention (Microsoft, GOV.UK, USWDS templates) but the readability evidence is inconclusive; its real benefits are consistency, tone, and ease of applying the rule. Our formatting guideline mandates sentence case but its own buttons page and several labels use Title Case, so the system breaks its own rule. Formatting guidance is US-centric ($, US dates) and silent on lakh/crore, NPR symbol, Bikram Sambat dates and Nepal time, even though the code utility already handles en-IN grouping.

### Cited Findings
- Microsoft Writing Style Guide: "Use sentence-style capitalization most of the time", including UI labels such as button and checkbox names; title case usually only for product, service and app names; Feb 2024 update further streamlined towards sentence case. — [Microsoft Style Guide: Capitalization](https://learn.microsoft.com/en-us/style-guide/capitalization)
- GOV.UK: button text in "sentence case, describing the action it performs" ("Save and continue", "Sign out"). — [GOV.UK Design System: Button](https://design-system.service.gov.uk/components/button/)
- USAGov (2023) found "no definitive answer" on readability or accessibility; a legibility study favours capitals for low-vision readers; dyslexia guides advise against title case; ~80% of reviewed federal sites used title case, but SSA, VA, Digital.gov, GSA moved to sentence case; 77% of H2s were over 30 characters and 65% were full sentences; after switching ~400 pages, no change in trust ratings and "easy for our content designers to apply consistently." — [USAGov: Making the case for sentence case](https://cms.usa.gov/blog/2023/09/making-the-case-for-sentence-case)
- Widely circulated statistics claiming sentence case improves readability by 13-25% could not be traced to primary studies; treat as unverified. — [prog.world (unverified claims)](https://prog.world/title-case-vs-sentence-case)
- Plain language: GOV.UK targets a reading age of 9 based on research into how people read online; higher-literacy and expert readers also prefer plain English because they understand it faster. — [GOV.UK: Writing for GOV.UK](https://www.gov.uk/guidance/content-design/writing-for-gov-uk) (via search summary). ONS reports 80% of people prefer plain-language sentences, more so for complex subjects. — [ONS service manual: plain language](https://service-manual.ons.gov.uk/content/writing-for-users/plain-language). Contradiction: the UK Department for Education dropped reading age as a measure in 2025 after cross-government doubts about its usefulness. — [DfE Digital blog, 2025](https://dfedigital.blog.gov.uk/2025/03/19/introducing-the-dfe-plain-language-standard/)
- Nielsen heuristic #4 "Consistency and standards" (same words for same things) and #2 "Match between the system and the real world" (users' language). — [NN/g 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- Nepal's official calendar is Bikram Sambat (Vikram Samvat). — [Wikipedia: Vikram Samvat](https://en.wikipedia.org/wiki/Vikram_Samvat)

### Audit
- **GOOD** app/components/guidelines/formatting.vue:47 mandates sentence case for buttons, menus, form labels. Aligns with Microsoft and GOV.UK.
- **BREAKS (own rule)** buttons.vue uses Title Case: "Save and Add Another", "Save and Continue", "Save as Draft" (lines 4-8), "Save Changes" (:36, :89), "Export Data" (:39), "Submit Form" (:62), "Next Step" (:126); data.vue:119 "Save Changes", :150 "View Details"; interface.vue:436, 445 "Signing Up..."/"Sign Up", :172 "Open Modal", :227 "Toggle Details"; accessibility.vue:28 "Focusable Action"; core.vue:200 "View Configuration"; formatting.vue:58 "1 Person"/"0 Persons". Examples pages are in sentence case ("Save changes" interface.vue:459, "Create order", "Void invoice"), so the guideline pages contradict the examples.
- **BREAKS (rule wording)** formatting.vue:47 reserves Title Case for "primary page headings"; Microsoft and GOV.UK use sentence case for headings too, and the guideline cards' own h3/h4 headings are Title Case ("Destructive Actions", "Information Density"). Either is defensible, but the rule should be explicit and consistent; USAGov evidence suggests consistency matters more than which case.
- **BREAKS (weak verbs)** buttons.vue:62 "Submit Form" and interface.vue:172 "Open Modal" are generic (GOV.UK: describe the action it performs; NN/g: specific labels). Example pages use verb + noun well ("Record payment", "Send invitation", "Import 12 products" import.vue:383, "Download skipped rows").
- **SILENT** a button-label rule (verb + object, same label for the same action everywhere, confirm-dialog button repeats the title verb). Examples follow it informally.
- **SILENT** plain language / tone: no guideline on reading level, active voice, "you" vs "we", contractions, no exclamation marks. Examples use contractions and "we" consistently (errors/[type].vue), but interface.vue:31 "Congratulations!" and config.vue:296, 302 use exclamation marks.
- **SILENT** terminology: naming.vue covers only the brand name and legal entities. No glossary for domain terms (Void vs Cancel vs Delete; Party vs Customer; Member vs User; "Remove from team" vs "Cancel invitation"). Examples mix "Party" (invoices) and "Customer" (orders) for the same real-world concept, which may be intended (accounting term) but is undocumented.
- **BREAKS (US-centric)** formatting.vue:34 gives only `$1,000.00` examples and "comma separators for thousands". For NPR, Indian grouping applies (1,23,456.00), which formatting.vue never mentions, though app/utils/format.ts:16-22 implements it via `en-IN` and `narrowSymbol` ("Rs 1,23,456.00"). The rule "comma separators for thousands" literally contradicts lakh grouping.
- **BREAKS (consistency)** OrderForm.vue:28 "Total must be more than $0.00" while invoices use "Rs 0.00" (invoices/[id].vue:38). Orders are in USD in the demo; fine for a demo, but a Nepal-first system should show the NPR case first.
- **SILENT** Bikram Sambat dates: formatting.vue:21 mandates `MMM DD, YYYY` (Gregorian). Nepali invoices and tax documents commonly need BS dates; the guideline should say when to show BS, AD, or both.
- **SILENT** time zone and clock: maintenance example uses "2:00 PM Nepal time" (errors/[type].vue:53) but no guideline on 12 vs 24 hour, or on Nepal's UTC+5:45 offset in displayed times.
- **SILENT** large-number abbreviations: no rule for "12.5 lakh"/"1.2 crore" vs "1.25M" in dashboards (formatting.vue:34 allows whole-number summaries only).
- **Minor** formatting.vue:58 "0 Persons" is an unnatural plural ("people"); format.ts:24-27 `pluralize` takes explicit singular/plural, which handles this, but the guideline example teaches the wrong word.

### Inferences
- Zero-padded days ("Oct 05, 2024") from `MMM DD` (format.ts:5 uses `day: '2-digit'`) differ from common style guides that write "Oct 5, 2024"; not sourced in this session, flag for a check against the Microsoft style guide's date section.
- Since the code utility already handles NPR correctly, fixing formatting.vue text is cheap and high-value.

### Gaps
- No peer-reviewed research found that settles sentence vs title case for UI labels.
- No source found on whether Nepali business users prefer "Rs", "Rs.", "NPR" or "रू"; needs local research or reference to Nepal Rastra Bank / IRD conventions.
- Microsoft and GOV.UK number/date style pages were not fetched this session.

## 6. Unsaved-changes warnings and their wording

### Takeaway
Few primary sources; the applicable principles are NN/g's confirmation rules (specific outcome labels, no default, rare use) and browser limits on `beforeunload` text. Our shared UnsavedChangesModal follows the confirmation conventions well; it lacks a "Save" option and the guideline is a single clause.

### Cited Findings
- Confirmation-dialog rules apply: specific outcome labels instead of Yes/No/OK, no default, use only when consequences are real. — [NN/g 2018](https://www.nngroup.com/articles/confirmation-dialog/)
- Modern browsers do not show a custom message in the `beforeunload` prompt; they show a generic browser dialog. — [MDN: beforeunload event](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event) (from prior knowledge of MDN; not fetched this session)
- NN/g heuristic #3 "User control and freedom" (clearly marked emergency exit) and #5 "Error prevention". — [NN/g 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)

### Audit
- **GOOD** app/components/examples/UnsavedChangesModal.vue:33-48: title "Discard unsaved changes?", description states the consequence ("If you leave now, they will be lost."), buttons "Keep editing" (ghost) and "Discard changes" (error). Specific outcome labels, no Yes/No, destructive not focused by default (matches interface.vue:365 and NN/g).
- **GOOD** only triggers when `dirty` (line 13), so it is not overused; handles tab close via `beforeunload` (lines 25-27) without trying to set custom text (correct given browser limits). Shared across settings/index.vue:198, settings/invoicing.vue:125, OrderForm.vue:291, import.vue:419.
- **GOOD** settings guideline: "Leaving with unsaved changes asks first" (interface.vue:459).
- **SILENT** a third option "Save and leave" when the form is valid: common in desktop apps, absent here; the guideline does not decide either way.
- **SILENT** prevention alternatives: autosave drafts (which would remove the need for the dialog; Raskin 2007 argument) are not discussed. invoices/new.vue has "Save as draft" but does not use the unsaved modal; worth checking whether leaving an unsaved invoice silently loses it (grep shows no UnsavedChangesModal in invoices/new.vue).
- **Minor** the import wizard (import.vue:419) reuses "Discard unsaved changes?" though the user is mid-wizard, not editing; wording like "Leave the import? Your file and fixes will be lost." would be more specific (NN/g: be specific about consequence).

### Inferences
- Order of buttons (safe action left, destructive right) is consistent across UnsavedChangesModal, the delete-account demo, and the void modal; documenting this order in buttons.vue would lock it in.

### Gaps
- No primary research found on unsaved-changes dialog wording or on save-and-leave vs discard-only choices.
