# Accessibility: WCAG 2.2 AA and admin-app conventions, audited against the Awecode design system

Scope and method. Standards research used W3C WCAG 2.2 Understanding documents (WCAG 2.2 became a W3C Recommendation on 5 Oct 2023; Understanding pages are maintained continuously), WebAIM (2024, 2026), Reka UI and Nuxt docs (current as of Dec 2026), and practitioner articles (2019 to 2025). The audit read the repo at /home/dipesh/pro/ds (Nuxt UI 4.6.1, from `node_modules/@nuxt/ui/package.json`) without running it. Contrast ratios were computed from the OKLCH tokens in `app/assets/css/main.css` and Tailwind v4's `stone`, `green`, `amber`, `red` and `blue` palettes.

Labels used in findings:
- **[BREAKS]**: fails a WCAG 2.2 AA criterion, or clearly goes against an established convention (the text says which).
- **[RISK]**: depends on how it is used or measured. Worth checking.
- **[SILENT]**: the guidelines say nothing about it.
- **[GOOD]**: already meets the criterion or convention.
- **Origin**: *Nuxt UI default*, *our usage* (the examples), or *our guideline* (the text in `app/components/guidelines/*.vue`).

Code references are file:line in the repo. Lines in guideline files point to the prose.

---

## New WCAG 2.2 criteria: 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8

### Takeaway
The auth examples already meet 3.3.8: passwordless email link and code, paste-friendly OTP, password-manager autocomplete, and no CAPTCHA. Most default Nuxt UI controls meet 24x24 at `md` size. The gaps:
- The guidelines never mention any 2.2 criterion and still link to WCAG 2.1.
- The resizable sidebar can only be resized by dragging.
- Floating UI (the bulk bar and toasts) has no rule against covering focus.
- There is no help-placement rule (3.2.6).
- The payment form lacks autocomplete tokens. That is 1.3.5 (a 2.1 criterion) rather than 2.2, but it is the same family of problem.

### Cited Findings
**Standard (checklist)**
- WCAG 2.2 added 9 criteria. Six are at A or AA: 2.4.11 Focus Not Obscured (Minimum) AA, 2.5.7 Dragging Movements AA, 2.5.8 Target Size (Minimum) AA, 3.2.6 Consistent Help A, 3.3.7 Redundant Entry A, and 3.3.8 Accessible Authentication (Minimum) AA. 4.1.1 Parsing was removed. Published 5 Oct 2023. Source: [W3C, What's New in WCAG 2.2 (2023)](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- 2.4.11: a focused component must not be *entirely* hidden by author-created content. Partial overlap passes. Typical culprits are "sticky footers, sticky headers, and non-modal dialogs" (failure F110). A proper modal "will always pass". Notifications that need no action can pass by closing when they lose focus. Technique C43 uses CSS `scroll-padding` to keep focused items clear of fixed bars. Source: [W3C Understanding 2.4.11 (2023)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
- 2.5.7: "All functionality that uses a dragging movement for operation can be achieved by a single pointer without dragging", unless dragging is essential. Examples: a slider whose track can be clicked, and up/down buttons or a "Move to" menu for drag-and-drop reordering. The Understanding page gives no example for splitters or resizable panels, or for dragging files from the OS. Source: [W3C Understanding 2.5.7 (2023)](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- 2.5.8: targets must be at least 24x24 CSS px. A smaller target passes if a 24px-diameter circle centred on it does not intersect another target or another such circle. Other exceptions are Equivalent, Inline ("Links within paragraphs of text do not need to meet the 24 by 24 CSS pixels requirements"), User agent and Essential. Data tables are not discussed. Source: [W3C Understanding 2.5.8 (2023)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- 3.3.7: information already entered in the same process must be auto-populated or available to select. "Tick a checkbox to populate inputs with the same values" (billing = shipping) is a named way to comply. Browser autocomplete "is not considered sufficient". Re-typing a new hidden password is allowed under the security exception. Source: [W3C Understanding 3.3.7 (2023)](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)
- 3.3.8 rules:
  - No cognitive function test (remembering, transcribing, puzzles) at any step of sign-in, unless an alternative or assistance is provided.
  - "G218: Email link authentication" is a sufficient technique.
  - "A service that requires manual transcription of a verification code is not compliant". Pasting must work.
  - A 6-digit code split into separate inputs, where paste fills only the first one, is shown as a barrier.
  - Blocking paste fails.
  - Letting password managers fill the fields is a way to comply.
  - Show-password "can improve the chance of success".

  Source: [W3C Understanding 3.3.8 (2023)](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)
- Reka UI PinInput (used by Nuxt UI `UPinInput`) "Supports pasting from clipboard". When pasted text is at least as long as the number of inputs, it fills from the first input. The docs do not say how the individual inputs are labelled, or whether `otp` sets `autocomplete="one-time-code"`. Source: [Reka UI PinInput docs (accessed Dec 2026)](https://reka-ui.com/docs/components/pin-input)
- CAPTCHA is the top problem for screen reader users "by a notable margin". Source: [WebAIM Screen Reader Survey #10 (2024)](https://webaim.org/projects/screenreadersurvey10/)

**Audit**
- [GOOD, our usage] 3.3.8 sign-in:
  - Email-first passwordless sign-in sends a link and a code, so G218 applies (`app/pages/examples/auth/sign-in.vue:11-12`, 47-58).
  - The password path is optional and uses `autocomplete: 'username'` / `'current-password'` (lines 24, 31).
  - The OTP is `UPinInput` with `otp` and paste support (lines 177-185).
  - No CAPTCHA anywhere.
  - Reset uses `new-password`, a show/hide toggle with `aria-pressed` and `aria-controls`, and a rule checklist tied by `aria-describedby` (`reset-password.vue:9`, 50-89).
- [RISK, Nuxt UI default] The OTP's six inputs: individual input labels and `autocomplete="one-time-code"` were not verified (the Reka docs say nothing on either). Check in the DOM that each input has an accessible name (for example "Code, digit 1 of 6") and that iOS/Android offer the SMS/email code. The label "Code" comes from `UAuthForm`, and the slot puts `id="code"` on the root (`sign-in.vue:177-185`).
- [GOOD, our usage] 3.3.7: the payment form has "Same as shipping address" (`app/components/examples/Payment.vue:29`, 140-143). The reset form's confirm field is allowed under the security exception (`reset-password.vue:10`).
- [RISK, our usage] Reset password: the show toggle reveals only the first field, so "Confirm new password" stays masked (`reset-password.vue:10`, 50-70). Understanding 3.3.7 allows re-entry only because the password is hidden. Two cleaner options: drop the confirm field once a show toggle exists, or let the toggle reveal both fields. Dropping the field as general best practice is an inference here, not a cited rule.
- [BREAKS 1.3.5 Identify Input Purpose (AA), our usage] Card fields have no autocomplete tokens: Name, Card number, CVV, Month and Year at `Payment.vue:64-125`, which should use `cc-name`, `cc-number`, `cc-csc`, `cc-exp-month` and `cc-exp-year`. Name and Address in the new-party modal also have no tokens (`app/pages/examples/invoices/new.vue:553`, 564). The settings example does it right (`settings/index.vue:87`, 128, 141, 153). Source for 1.3.5 (standard text, not fetched this session): [W3C Understanding 1.3.5](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html)
- [RISK 2.5.7 and 2.1.1, Nuxt UI default plus our opt-in] `UDashboardSidebar resizable` (`app/layouts/dashboard.vue:31`): the handle is a `role="separator"` element. It is not focusable, has no `aria-valuenow`, and resizes only by dragging. A double-click resets the width (`node_modules/@nuxt/ui/dist/runtime/components/DashboardResizeHandle.vue`, `composables/useResizable.js:157-166`). The collapse button gives a single-pointer alternative for two sizes, but not for widths in between. Whether that is enough is a judgement call, because the Understanding page has no splitter example. The simplest fix is to drop `resizable`, keeping `collapsible`.
- [GOOD, Nuxt UI default] File upload offers click to choose as well as drop (`app/pages/examples/import.vue:194-201`). It is unclear whether 2.5.7 covers dropping files from the OS, but the alternative is there either way.
- [GOOD/RISK, Nuxt UI default] 2.5.8 target sizes, computed from `.nuxt/ui/button.ts` and `checkbox.ts`:
  - Icon-only `UButton`: `md` is 32x32 (p-1.5 plus a 20px icon), `sm` is 28x28, and `xs` is exactly 24x24 (p-1 plus 16px). The copy-reference button at `app/pages/examples/errors/[type].vue:137-145` is `xs`, which just passes.
  - `UCheckbox md` is 16x16. Row-selection checkboxes in `orders/index.vue:530-545` rely on the spacing exception: the 24px circle must not touch the order-ID link in the next cell. That is probably fine with the table's `px-4` padding, but it should be measured.
  - Inline `ULink as="button"` links inside sentences ("Send it again", `sign-in.vue:201-212`) fall under the Inline exception.
- [RISK 2.4.11, our usage plus Nuxt UI default] Floating, non-modal layers:
  - The bulk-actions bar is `absolute ... bottom-4 z-10` over the table (`orders/index.vue:667-676`). The guideline asks to "reserve space below the list ... so it never covers the pagination" (`app/components/guidelines/data.vue:243`), but that reserved space does not guarantee the last focused row scrolls clear of the bar. Add `scroll-padding-bottom` to the scroll container (technique C43).
  - Toasts sit top-right (`app/app.vue:24`) over the `UDashboardNavbar #right` actions. They pause while focused and close after 5s, so they would only partly cover and then clear. Low risk.
- [SILENT, our guideline] 3.2.6 Consistent Help: no rule on where help or contact lives. The examples have no help link in the dashboard shell (`dashboard.vue`, `UserMenu.vue`). The only one is "Contact support" on the 500 page (`errors/[type].vue:101`). Add a rule: if an app has help, put it in the same place on every page (for example the user menu or sidebar footer).
- [SILENT, our guideline] `accessibility.vue:84-88` sets the target as "WCAG 2.1 AA" and links to WCAG21. No 2.2 criterion is mentioned anywhere in the guidelines.

### Inferences
- The auth example is the strongest a11y asset and could be the model for an "Accessible sign-in" guideline card: link plus code, paste allowed, autocomplete tokens, no CAPTCHA, and an error that does not say which field was wrong.
- The cheapest wins are text-only changes to the guidelines: target WCAG 2.2, ban `xs` icon-only buttons in dense rows unless spaced, require autocomplete tokens on personal-data fields, and require scroll padding when anything floats over scrolling content.

### Gaps
- Not verified in a browser: whether Nuxt UI's `UPinInput otp` outputs `autocomplete="one-time-code"` and per-digit accessible names.
- The exact spacing of row-selection checkboxes to neighbouring targets, which needs a rendered layout.
- No authoritative source says whether a resizable splitter with a collapse button meets 2.5.7.

---

## Status messages (4.1.3), focus management (modals, SPA route changes, inline edits), keyboard, visible focus, skip links and landmarks

### Takeaway
Landmarks, modals, the import stepper status and the visible focus inherited from Nuxt UI are mostly right. The main misses:
- No route-change announcement or focus handling. `NuxtRouteAnnouncer` is not used.
- Focus is lost when wizard steps unmount the button that was pressed.
- List result counts after filtering are not announced.
- Inline table errors are not tied to their inputs.
- The shortcut guideline prescribes single-character global shortcuts, which breaks 2.1.4 (Level A) unless users can turn them off or remap them.

### Cited Findings
**Standard (checklist)**
- 4.1.3 Status Messages: a status message (success, results, waiting state, progress or errors) that does not take focus must be "programmatically determined through role or properties". Use `role="status"` for results and success, `role="alert"` for errors, `role="log"` for sequential updates, and live regions for progress. Search-result counts ("No results returned") and "busy" states are cited examples. Source: [W3C Understanding 4.1.3 (2023)](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- SPA routing, from user testing with 5 users (screen reader, magnification, voice and switch; June 2019):
  - Live regions alone were "useless" for magnification users and invisible to sighted voice users.
  - Focusing a heading worked best for screen reader users. Resetting focus to the top was overwhelming.
  - Final recommendation: a small skip link that receives focus on route change, plus a polite live region announcing the new page.

  Source: [Marcy Sutton / Gatsby, user testing accessible client routing (2019)](https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing/)
- `NuxtRouteAnnouncer` announces the page title in a hidden polite live region on route change. It is optional, not included by default, and goes in `app.vue` or a layout (Nuxt 3.12+). Source: [Nuxt docs, NuxtRouteAnnouncer (current, 2026)](https://nuxt.com/docs/4.x/api/components/nuxt-route-announcer)
- Navigation habits of screen reader users:
  - Headings are the first strategy for 71.6%; landmarks for 3.7%.
  - Landmarks are used "whenever available" or "often" by about 31.7%.
  - 88.8% find heading levels useful.
  - "Screens or parts of screens that change unexpectedly" ranks #4 and missing keyboard accessibility #5 among problems.

  Source: [WebAIM Screen Reader Survey #10 (2024)](https://webaim.org/projects/screenreadersurvey10/)
- 2.1.4 Character Key Shortcuts (Level A): if a shortcut uses only letter, number, punctuation or symbol keys, users must be able to turn it off, remap it to include a modifier, or have it active only when the relevant component has focus. Standard text, not fetched this session. Source: [W3C Understanding 2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html)
- Pages with ARIA averaged 59.1 detected errors against 42 without. 22% of pages using `role="menu"` introduced barriers. Source: [WebAIM Million (2026)](https://webaim.org/projects/million/)

**Audit: what is already good**
- [GOOD, our usage plus Nuxt UI default] Landmarks:
  - Every dashboard page's `UDashboardPanel` has `role="main"` (for example `overview.vue:232-235`, `orders/index.vue:289-291`).
  - The sidebar is `role="navigation" aria-label="Sidebar"` with labelled menus (`dashboard.vue:29-31`, 51-62).
  - The auth layout has `<main>` (`app/layouts/auth.vue:15`). `UError` renders as `<main>` by default (`Error.vue` prop `as: "main"`). The docs layout uses `UMain` (`default.vue`).
  - `lang="en"` is set (`app.vue:6-8`).
- [GOOD, Nuxt UI default] Visible focus: buttons get `focus-visible:outline-2 outline-offset-2` in the color of their variant, and inputs get `focus-visible:ring-2 ring-inset ring-primary` (`.nuxt/ui/button.ts`, `input.ts:136`). The light-mode primary (`primary-600`) is 5.76:1 on white, so the focus indicator clears 1.4.11's 3:1.
- [BREAKS convention and our own "Nuxt UI defaults" rule, our guideline] `accessibility.vue:24-30` tells authors to add `outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ...` and demonstrates it on a `UButton`. That replaces a correct default focus style with a hand-rolled one. Reword it as "never remove Nuxt UI's focus styles; if you build a custom interactive element, give it `focus-visible:outline-2 outline-offset-2 outline-primary`", and drop the class from the demo button.
- [GOOD, Nuxt UI default] Modals and slideovers (Reka Dialog) trap focus, close on Escape and return focus. In the unsaved-changes and delete-account modals, the destructive button is not first in DOM order, so the header close button gets initial focus (`UnsavedChangesModal.vue:31-51`, `interface.vue:377-398`). This matches the guideline "Destructive buttons ... must never be the default focused element" (`interface.vue:365`).
- [GOOD, our usage] Import wizard: Nuxt UI 4.6's built-in stepper status reads "Step 0 of 4". It is hidden and replaced with a correct `role="status"` "Step N of 4: title" (`import.vue:160-172`). Each step is a `section` labelled by its `h2`.
- [GOOD, our usage] Sign-in errors use `UAlert role="alert"` (`sign-in.vue:136-143`, 188-195). Forgot-password confirmation is `role="status"` (`forgot-password.vue:52-56`). Choosing "Sign in with a password" moves focus into the password field (`sign-in.vue:41-45`).

**Audit: gaps**
- [BREAKS convention, RISK 2.4.3 / 4.1.3, our usage] Route changes: `app.vue` has no `<NuxtRouteAnnouncer />`, and nothing moves focus on navigation (`grep` finds no route focus handling). After choosing a sidebar link or using `g-o` (`dashboard.vue:23-28`), a screen reader user hears nothing, and focus stays on the old link. Fix:
  - Add `<NuxtRouteAnnouncer />` to `app.vue`. The pages already set titles with `useSeoMeta` (for example `sign-in.vue:6`).
  - Consider focusing the main region or a skip link on route change, per the Gatsby research.
- [SILENT, our guideline, Nuxt UI default] No skip link in any layout. Landmarks can satisfy 2.4.1 Bypass Blocks (technique ARIA11), so this is not a hard failure, but a "Skip to content" link is the convention and helps sighted keyboard users. Neither the `UDashboardGroup` nor the `UHeader` layout provides one. Source for 2.4.1 (standard text, not fetched): [W3C Understanding 2.4.1](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html)
- [BREAKS 2.4.3 Focus Order (convention-level), our usage] Wizard steps and auth steps swap content with `v-if`, which destroys the focused button:
  - Continue in `import.vue` sets `step` (lines 44, 77, 108, 127).
  - In sign-in, "email → sent → welcome" swaps whole `UAuthForm`s (`sign-in.vue:114-236`).

  Focus falls to `<body>`. Sign-in partly recovers because the next form autofocuses its field (`sign-in.vue:183`, 99). The import wizard does not: the status is announced, but keyboard users restart from the top. Fix: after each step change, `nextTick` focus the step's `h2` (add `tabindex="-1"`).
- [BREAKS 4.1.3, our usage] Filtering and search results: "Showing X–Y of N orders" (`orders/index.vue:653`) is plain text. Typing in "Search orders" (`orders/index.vue:359`) or changing a filter updates the count silently. Fix: wrap the count in `role="status"`, or announce "N orders" after the 300ms debounce. The same applies to invoices and members search.
- [BREAKS 1.3.1 / 3.3.1 (convention: tie errors to fields), our usage] Import review inline edits set `aria-invalid` but the error text `<p>` (`import.vue:350-365`) is not referenced by `aria-describedby`. A screen reader says "invalid" without the reason. Give the `<p>` an id and point the input at it. Nuxt UI `UFormField` does this automatically, but these inputs sit outside a FormField.
- [BREAKS 2.1.4 (Level A), our guideline plus usage] `interaction.vue:146`: "Use single keys for global actions and a -then-key sequence for navigation." Examples:
  - `/` focuses search (`orders/index.vue:277`).
  - `g-d`, `g-o`, `g-i` and `g-s` navigate (`dashboard.vue:23-28`).
  - `C` creates, `E` edits, `X` toggles the hovered row (`data.vue:240`).

  "Shortcuts never fire while the user is typing in a field" does not meet 2.1.4: speech-input users trigger stray letters outside fields. Fix, one of:
  - Add a "Keyboard shortcuts: on/off" setting (simplest).
  - Require a modifier.
  - Scope letter shortcuts to a focused component (for example `E` only when a row has focus).
- [RISK, convention, our usage] `X` acts on the *hovered* row (`data.vue:240`). For keyboard-only users it should act on the focused row. The row checkboxes keep the feature reachable, so this is a convention issue, not a failure.
- [RISK, APG convention, our usage] `role="toolbar"` on the bulk bar (`orders/index.vue:672-674`) implies roving tabindex with arrow-key movement in the WAI-ARIA APG toolbar pattern. The bar uses ordinary tab stops. Either add arrow-key handling or use `role="group"` with the same label. This matches the WebAIM finding that ARIA roles without their expected behaviour create barriers. Source: [WAI-ARIA APG Toolbar pattern (not fetched; standard)](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/)
- [RISK, our guideline] `interface.vue:350` says to autofocus "when a view or modal renders ... wherever the user's immediate next step is highly predictable". Autofocus in modals and single-purpose auth pages is fine. Autofocus on full dashboard pages (for example `OrderForm.vue:148`, `invoices/new.vue:559`) skips the page heading and context for screen reader users. Limit it to modals, slideovers and single-task pages. This is an inference with no fetched source; see Gaps.
- [SILENT, our guideline] Loading states (`data.vue:57`, 90, 115) cover skeletons and button `loading`, but not announcing them: `aria-busy` on the region, and a status message when long work finishes. 4.1.3 names "busy" states. The import's "Importing..." button label change is only announced if focus stays on the button.

### Inferences
- A new "Focus and announcements" guideline card would cover most of these gaps with four rules:
  1. Announce route changes with NuxtRouteAnnouncer.
  2. When content under focus is replaced, move focus to the new heading.
  3. Result counts, saves and errors that do not move focus go in `role="status"` or `role="alert"`.
  4. Inline errors are tied to their input with `aria-describedby`.
- Single-key shortcuts are a deliberate product choice ("Every frequent action gets a shortcut"). An on/off setting in the user menu keeps the design and meets 2.1.4.

### Gaps
- No fetched authoritative source on autofocus on page load (WCAG has no autofocus criterion). The concern is convention only.
- Not verified at runtime: whether `UDashboardSearch` and `UCommandPalette` announce result counts. Reka Combobox usually exposes them through listbox semantics.

---

## Color contrast (1.4.3 text, 1.4.11 non-text), not relying on color (1.4.1), dark mode, reduced motion, reflow at 320px (1.4.10), text spacing (1.4.12)

### Takeaway
The theme overrides in `main.css` were tuned for 4.5:1 on white, and status badges pair color with an icon. Both are good. Remaining issues:
- Nuxt UI's default input and checkbox borders (`border-accented`) are about 1.5:1 in light mode and 1.7:1 in dark mode, which fails 1.4.11 where the border is what identifies the control.
- `text-muted` falls just short (4.39:1) on solid `bg-elevated`.
- Nothing addresses reduced motion, reflow or text spacing.

Dark-mode `text-dimmed` would be 3.6:1 with Nuxt UI's default stone-500. The override to stone-400 in `main.css` fixes it.

### Cited Findings
**Standard (checklist)**
- 1.4.11: an input's boundary must be 3:1 when "there is no other visual way to identify the presence of the control". A #AAA border on white fails. A checkbox border at 2.7:1 fails. Focus indicators must reach 3:1 against adjacent colors. Disabled components are exempt. In line charts, the lines "should have 3:1 contrast against their background", and charts whose labels and values are also given in text are out of scope. Source: [W3C Understanding 1.4.11 (2023)](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- Low-contrast text is the most common detected failure, on 83.9% of the top 1M home pages. Average errors per page are 56.1, up 10.1% from 2025. Source: [WebAIM Million (2026)](https://webaim.org/projects/million/)
- 1.4.10 Reflow: content works at 320 CSS px wide without 2-D scrolling, except where 2-D layout is needed for meaning, which explicitly includes data tables. 1.4.12: no loss of content with line-height 1.5, paragraph spacing 2x, letter spacing 0.12em and word spacing 0.16em. 1.4.1: color is not the only visual means of conveying information. 2.3.3 (reduced motion from interactions) is AAA. At AA only 2.2.2 (auto-moving content over 5s) applies. Standard texts, not fetched this session: [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)

**Audit: computed contrast (WCAG relative luminance, from OKLCH tokens)**

| Pair | Light | Dark | Verdict |
|---|---|---|---|
| `text-muted` on `bg-default` | stone-500 on white, 4.81 | stone-400 on stone-900, 6.76 | pass |
| `text-muted` on solid `bg-elevated` | stone-500 on stone-100, 4.39 | stone-400 on stone-800, 5.87 | **light fails 4.5** |
| `text-muted` on `bg-elevated/50` (`UPageCard subtle`) | about 4.58 | (passes) | pass, narrowly |
| `text-dimmed` (overridden) | stone-500, 4.81 | stone-400, 6.76 | pass (override at `main.css:39`, 67) |
| `text-primary` / white on solid primary | primary-600, 5.76 / 5.76 | primary-400, 6.08 | pass |
| success / warning / error / info text | 700 shades: 4.94 / 5.05 / 6.42 / 6.82 | 400 shades: 9.85 / 10.19 / 6.05 / 6.63 | pass |
| Input and checkbox border `ring-accented` | stone-300 on white, 1.49 | stone-700 on stone-900, 1.70 | **fails 3:1 where border identifies the control** |

- [GOOD, our usage] `main.css:33-40` moves light-mode semantic colors one shade darker so colored text and white-on-color reach 4.5:1, and keeps dark mode at the 400 shades (`main.css:61-68`). The comments document the reasoning.
- [BREAKS 1.4.11 (likely), Nuxt UI default] Outline `UInput`, `USelect` and `UTextarea` use `ring ring-inset ring-accented` (`.nuxt/ui/input.ts:95`). `UCheckbox` uses `ring-accented` (`checkbox.ts:34`). At 1.49:1 (light) and 1.70:1 (dark), an unchecked checkbox's only visual identifier fails. A text input is arguable when it has a visible label and placeholder, but W3C's Figure 45 (#AAA, about 2.3:1) fails. Usage-level fix without restyling components: set `--ui-border-accented` one step darker in `main.css`, the same approach already used for the text tokens. Neutral-400 gives 2.59:1 in light mode, still short. Neutral-500 is needed for 3:1. Test visually first, because this conflicts with the "flat, quiet chrome" aesthetic.
- [RISK 1.4.3, our usage] `text-muted` on full-strength `bg-elevated` is 4.39:1. This mainly matters for helper text inside `bg-elevated` surfaces. `examples/index.vue:105-125` already uses `text-toned` there (good). Add a note in `core.vue` (colors) that muted text sits only on default or `/50` surfaces.
- [GOOD, our guideline plus usage] 1.4.1 status badges:
  - `interaction.vue:102` requires "an outline UBadge that has a leading icon, so it reads without relying on color", with a fixed icon per stage. The order status cells follow it (`orders/index.vue:571-575`).
  - KPI deltas pair color with a trend icon and a signed percent (`overview.vue:188`, 276-285).
  - The password checklist pairs color with icons and sr-only "(done)/(not yet)" (`reset-password.vue:76-89`).
- [RISK 1.4.1, our usage] The payment-status column in the bulk menu has no icons (`orders/index.vue:202-205`). Check whether payment badges in the table carry icons. Not verified.
- [GOOD, our usage] Chart line in `overview.vue:333-357` uses `--ui-primary`: 5.76:1 light and 6.08:1 dark against the background, so it passes 1.4.11. The 10%-opacity area fill is decorative.
- [SILENT, our guideline] Dark mode: `accessibility.vue:84-88` says contrast applies "in both light and dark modes" (good) but gives no tokens or check method. `core.vue` color docs show light and dark values without contrast notes.
- [SILENT, our guideline; Nuxt UI default] Reduced motion: no `motion-reduce` or `motion-safe` classes in the generated Nuxt UI theme (`grep` of `.nuxt/ui/` finds none). `interaction.vue:125` ("rely on the transitions built into Nuxt UI ... do not add custom animations") limits the risk. Unovis chart transitions and `transition-all duration-200` hover cards (`examples/index.vue:105`) are short and user-triggered. AA has no hard requirement (2.3.3 is AAA), so this is advisory: add one line about honouring `prefers-reduced-motion` for any custom motion.
- [SILENT, our guideline] Reflow and zoom (1.4.10, 1.4.4) and text spacing (1.4.12) are not mentioned. Memory notes record that column hiding on mobile is left to apps. That is consistent with 1.4.10, which exempts data tables from the no-2-D-scroll rule. Truncation with tooltips (`interface.vue:243`) is a text-spacing and zoom risk: content clipped at 200% zoom is reachable only by hover (see the next section).

### Inferences
- The project already has a working pattern for fixing contrast through token overrides in `main.css`. Extending it to `--ui-border-accented` is consistent with "favour usage fixes over restyling" and does not touch component code.
- A two-line contrast table in the Accessibility guideline would turn a vague rule into a checkable one: allowed text-token and surface pairs, plus the input-border rule.

### Gaps
- Badge `soft` and `subtle` variants (`bg-{color}/10` with `text-{color}`) were not computed, because blended backgrounds depend on the surface. They likely pass given the 700-shade text, but are unverified.
- Tailwind `stone-200` and `stone-100` values were taken from Tailwind v4 defaults known to the author (oklch 92.3% / 97%), not read from `theme.css` (the grep missed them).
- No runtime check of 320px reflow on dashboard pages.

---

## Accessible data tables, charts (text alternatives, table view), icon-only buttons, tooltips (1.4.13)

### Takeaway
The examples are strong here:
- The chart has an always-present table alternative.
- Icon-only buttons carry `aria-label` plus a tooltip.
- Row checkboxes and action menus have row-specific names.
- Table headers get `scope`.

Problems:
- Sortable headers do not expose sort state (`aria-sort`).
- The "ellipsis plus hover tooltip" guideline produces tooltips on non-focusable text, so keyboard and zoom users cannot reach the truncated content.
- The guideline's alt-text example names a chart rather than describing it.

### Cited Findings
**Standard (checklist)**
- 1.4.13 Content on Hover or Focus (AA): additional content must be dismissible (Escape) without moving pointer or focus, hoverable (the pointer can move onto it), and persistent until dismissed. Its trigger is implicitly expected to work on focus as well as hover (2.1.1). Standard text, not fetched: [W3C Understanding 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
- Charts: chart lines need 3:1, and charts with labels and values conveyed in text are out of 1.4.11 scope. Source: [W3C Understanding 1.4.11 (2023)](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- Empty buttons appear on 30.6% and empty links on 46.3% of top home pages. Missing form labels appear on 51%. Source: [WebAIM Million (2026)](https://webaim.org/projects/million/)
- "Links or buttons whose purpose is unclear" ranks #3 among screen reader user problems. Source: [WebAIM Screen Reader Survey #10 (2024)](https://webaim.org/projects/screenreadersurvey10/)
- The APG sortable table example sets `aria-sort` on the sorted column's `th` and puts the sort button inside the header. Not fetched this session: [WAI-ARIA APG, Sortable Table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)

**Audit**
- [GOOD, our usage] Chart text alternative: the visual Unovis chart is `aria-hidden="true"`. A real `UTable` with a caption is always in the DOM (sr-only when the chart shows), and a visible "Show table / Show chart" toggle exposes it to sighted users (`overview.vue:297-337`). This matches the "table view" convention, and hover-only crosshair tooltips are covered because the table holds the same data. The in-progress bucket is drawn dashed and labelled "to date" (`interface.vue:320`). Shape, not just color, carries that meaning.
- [SILENT, our guideline] No guideline requires chart text alternatives. The only chart-related a11y text is the alt example `alt="Q3 Revenue Growth Chart"` (`accessibility.vue:57`), which names the chart instead of stating the takeaway or data. Promote the overview pattern to a guideline: "every chart has a table view with the same data and a caption; hide the SVG from assistive tech".
- [GOOD, our guideline plus usage] Icon-only buttons:
  - `accessibility.vue:102` and `buttons.vue:118` require tooltip plus `aria-label`.
  - Examples comply: "Create order" (`orders/index.vue:336-348`), "Previous/Next order" (`orders/[id]/index.vue:113-138`), and "Remove item N" (`invoices/new.vue:388-397`).
  - Row menus are `` `Actions for ${id}` `` (`orders/index.vue:602`, `invoices/index.vue:237`, `members.vue:163`).
  - The GitHub link has a label (`default.vue:56-63`).
  - The empty "Actions" header has sr-only text (`orders/index.vue:140`).
  - Row checkboxes: "Select all orders on this page" and `` `Select ${id}` `` (`orders/index.vue:535`, 543).
- [BREAKS own guideline (minor), our usage] The "Copy reference" icon button on the 500 page has `aria-label` but no tooltip (`errors/[type].vue:137-145`).
- [RISK 2.5.3 Label in Name, our guideline wording] `accessibility.vue:102` says "Include an aria-label to suggest screen readers what the icon does". Add: when a visible label exists, do not override it with an `aria-label` that differs. Sortable headers set `aria-label="Sort by amount"` over visible "Amount" (`invoices/index.vue:65`). That still contains the visible word, so it passes 2.5.3, but it hides the sort state (next item).
- [BREAKS convention (APG) / RISK 1.3.1, our usage plus Nuxt UI default] Sort state:
  - The sort direction is shown only by the arrow icon (`invoices/index.vue:63`).
  - The header `aria-label` never changes.
  - `UTable` sets no `aria-sort` on `th` (`Table.vue` sets `scope`, line 379, but has no `aria-sort`).

  Fix at usage level: either pass `aria-sort` through column `meta` if Nuxt UI supports th attrs, or make the button's label include the state ("Amount, sorted descending").
- [GOOD, Nuxt UI default] `UTable` renders `th` with `scope="col"`/`colgroup` (`Table.vue:379`). Captions are used on the overview table (`overview.vue:324`).
- [BREAKS 2.1.1 / 1.4.13 convention, our guideline plus usage] Truncation pattern. `interface.vue:243`: "use a single-line text ellipsis paired with a tooltip to reveal the full content on hover." The example puts `UTooltip` around a non-focusable `<span>` (`orders/index.vue:562-567`, customer email). Keyboard users cannot open it, touch users cannot either, and at 200% zoom more text truncates. Screen readers still read the full text from the DOM. Fixes, any one:
  - Make the full value reachable elsewhere (the record page, or the row preview).
  - Truncate only text that links to a page showing it in full.
  - Allow wrap on small widths.

  Reword the guideline to "tooltip is a convenience; the full text must be reachable without hover".
- [GOOD, Nuxt UI default] `UTooltip` (Reka Tooltip) opens on hover and focus, closes on Escape, and stays open while hovered. With a focusable trigger it meets 1.4.13. Tooltips on icon buttons duplicate the `aria-label`, which is fine.
- [GOOD, our usage] Editable import cells have row-specific names (`` `${field.label}, row ${line}` ``, `import.vue:354`). Line-item inputs are named "Quantity for item N" (`invoices/new.vue:318-380`).
- [SILENT, our guideline] No table guideline covers captions or headings for tables, `scope`, sort-state exposure, or row-action naming. The examples do most of it; the guideline does not say so.

### Inferences
- The examples are ahead of the guidelines. Several good practices exist only in code (chart table view, row-specific labels, sr-only header text). The guideline cards should list them so other apps copy them deliberately.
- The truncation-tooltip rule is the one guideline that actively produces an a11y defect. It is worth rewording first.

### Gaps
- Not verified whether Nuxt UI 4.6 `TableColumn.meta` accepts arbitrary `th` attributes such as `aria-sort`, which decides between the two fixes.
- No source fetched this session for the APG sortable-table pattern or 1.4.13 text. They are cited from the standard.

---

## Toast and snackbar accessibility: timeouts (2.2.1 Timing Adjustable) and undo patterns

### Takeaway
Nuxt UI toasts are announced through a live region, pause on hover and focus, and can be reached with F8. So "success" toasts that need no action are acceptable. The design system, however, makes the toast's **Undo the only way to reverse** deletes, bulk status changes, role changes and member removals, all with Nuxt UI's default 5-second timeout. Under Understanding 2.2.1, a disappearing message that is the sole route to information or action needs a way to turn off or extend the limit. Practitioner consensus is to give Undo a persistent path or a longer, adjustable toast.

### Cited Findings
**Standard and evidence (checklist)**
- 2.2.1 covers "each time limit that is set by the content", including "the expiration of a window of opportunity for a user to react to a request for input". A message that vanishes after 5 seconds creates no time limit if users can learn the same thing another way. If there is no other way, "each message would need to meet this success criterion". To comply, do one of these:
  - Turn the limit off (preferred).
  - Make it adjustable to at least 10x the default.
  - Warn before expiry and give at least 20 seconds to extend it.

  Source: [W3C Understanding 2.2.1 (2023)](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)
- Reka Toast, which Nuxt UI wraps:
  - F8 focuses the toast viewport, but "It is up to you to ensure the discoverability of the hotkey".
  - Timers pause on hover, focus and window blur.
  - Foreground toasts are announced immediately, background toasts politely.
  - Esc closes a focused toast.
  - `ToastAction altText` should "instruct an alternative way of actioning the toast to screen reader users", because the action may be time-limited.

  Source: [Reka UI Toast docs (accessed Dec 2026)](https://reka-ui.com/docs/components/toast)
- Scott O'Hara (2019): Undo in a toast is the hardest case. The button role may not be announced, and the toast can vanish before a screen reader user reaches it. Suggested alternatives: offer the same undo in the page, keep a notification history, or use a non-modal dialog. Source: [Scott O'Hara, "a toast to a11y toasts" (2019)](https://www.scottohara.me/blog/2019/07/08/a-toast-to-a11y-toasts.html)
- Adrian Roselli defines toasts as non-modal, transient, and not requiring interaction. By that definition, interactive content does not belong in an auto-dismissing toast. Source: [Adrian Roselli, "Defining 'Toast' Messages" (2020)](https://adrianroselli.com/2020/01/defining-toast-messages.html) (from the search summary, page not fetched)
- Experts disagree on whether auto-dismissing toasts breach 2.2.1. One position holds that notification-only toasts are fine. Another holds that most breach it because they carry needed information. Source: [W3C WAI-IG mailing list thread (2025)](https://lists.w3.org/Archives/Public/w3c-wai-ig/2025AprJun/0073.html), [reply](https://lists.w3.org/Archives/Public/w3c-wai-ig/2025AprJun/0079.html), [reply](https://lists.w3.org/Archives/Public/w3c-wai-ig/2025AprJun/0085.html)
- Design-system practice:
  - Red Hat: clear timed toasts after about 8s, offer a persistent option for important messages, always allow dismissal, and make actions keyboard-operable. Source: [Red Hat UX, Alert accessibility (undated)](https://ux.redhat.com/patterns/alert/accessibility/)
  - Warp DS: timed auto-clearing toasts violate 2.2.1 unless the information is available persistently elsewhere or is insignificant. Source: [Warp DS, Toast accessibility (undated)](https://warp-ds.github.io/docs/components/toast/accessibility)
  - GitLab: proposes removing actions from toast content. Source: [GitLab design.gitlab.com issue #2771 (undated)](https://gitlab.com/gitlab-org/gitlab-services/design.gitlab.com/-/issues/2771)

**Audit**
- [Nuxt UI default] `UToaster` `duration` defaults to 5000 ms (`node_modules/@nuxt/ui/dist/runtime/components/Toaster.vue:28`). `app.vue:24` sets only `position: 'top-right'`. Each toast action gets `:alt-text="action.label || 'Action'"` (`Toast.vue:97`, 107). For Undo, the alt text is just "Undo", which does not point to an alternative as Reka intends. The close button is labelled (`Toast.vue:120`). A progress bar shows the remaining time (`Toast.vue:131-137`).
- [GOOD, Nuxt UI default] 4.1.3: toasts are live-region announced, pause on focus and hover, and close with Esc. Success toasts such as "Business details saved" (`settings/index.vue:35`) or "Invoice issued" (`invoices/[id].vue:31`) need no action and duplicate visible state, so they are fine under 2.2.1.
- [BREAKS 2.2.1 (likely), our guideline plus usage] Undo exists only in a 5-second toast:
  - Guidelines prescribe it: `interface.vue:365` ("apply it immediately and show a toast with an Undo action"), `interface.vue:460` (role changes and removals), `interface.vue:492`, and `data.vue:242` (bulk actions "offer Undo in the toast instead of a confirmation dialog").
  - Examples where the toast is the only reversal path: order delete (`orders/index.vue:233-240`, `orders/[id]/index.vue:82`), bulk delete and bulk status (`orders/index.vue:183-216`), order property change (`orders/[id]/index.vue:25-35`), member role change and removal (`settings/members.vue:20-40`).
  - Mitigations already present: pause on hover and focus, and F8 to reach toasts. But F8 is not documented anywhere in the UI. Screen reader users hear "3 orders deleted, Undo" and must press F8 and Tab within about 5s while speech is still playing.

  Usage-level fixes, from least to most effort:
  1. For toasts with an action, pass `duration: 0` (persist until dismissed) or a much longer duration. Per 2.2.1, "turn off" is the preferred option.
  2. Give Undo a shortcut (for example `meta+z`) and show it in the toast. `defineShortcuts` is already used.
  3. Keep a persistent reverse path: deleted orders recoverable from a "Deleted" or "Archived" sub-list (the sub-list tabs already exist in `orders/index.vue:324`), and role changes reversible in the same select.
  4. Set the action `altText` to point at that path (for example "Restore from Deleted orders"). This needs passing through Nuxt UI if it is not exposed (unverified).
- [RISK, our guideline inconsistency] `interface.vue:365` says to confirm in a dialog when an action "affects many items at once", but `data.vue:242` says bulk actions apply immediately with Undo "instead of a confirmation dialog", and the examples follow `data.vue`. A bulk delete with a 5-second-only undo is the highest-impact case of the 2.2.1 issue. Reconcile the two rules.
- [GOOD, our usage] Void invoice has no undo and uses a confirmation modal with a required reason (`invoices/[id].vue:76-82`). This matches "confirm only when permanent".
- [SILENT, our guideline] No guidance on toast duration, on F8 discoverability, on not using toasts for errors (errors belong inline or in `role="alert"`; `interface.vue:492` implies this without saying it), or on toast `type` (foreground vs background) for background jobs such as imports.
- [RISK 2.4.11, Nuxt UI default plus our position choice] Top-right toasts overlap `UDashboardNavbar` right-side controls (date filter, create buttons). Toasts are non-modal and do not take focus, but they pause while hovered or focused and stay up to 5s. A partial overlap passes 2.4.11. A stack of several toasts could fully cover a navbar button. Low risk. Bottom-right placement would avoid the navbar, but it would then compete with the bulk bar at `bottom-4`.

### Inferences
- Making action toasts persist (`duration: 0`) while keeping 5s for info-only toasts is a one-line change per call site. It matches the 2.2.1 "turn off" option and keeps the "no confirmation dialogs for reversible actions" philosophy. Adding a persistent restore path (a Deleted sub-list) would satisfy the stricter reading (Warp, O'Hara).
- Because `toast.add` with `actions` is repeated across about 8 call sites, a small `useUndoToast()` composable would centralise duration, shortcut and alt text. That fits the project's "no abstractions for single use" rule because there are many uses. It is a suggestion, not a finding.

### Gaps
- No quantitative user research found on how many screen reader users reach toast actions in time. The evidence is expert opinion and design-system policy (2019 to 2025), not studies.
- Not verified whether Nuxt UI 4.6 lets you set per-action `altText`. The source hard-codes `action.label`.
- No GOV.UK or NN/g source was found in this session on toasts. GOV.UK's design system has no toast component (not verified this session).
