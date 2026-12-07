# Authentication flows: UX and security-usability standards, and audit of the auth examples

Scope: sign-in, sign-up, passwordless email link and code, social sign-in, password reset, onboarding after sign-up. Audited files (Nuxt 4, Nuxt UI 4.6.1): `app/pages/examples/auth/sign-in.vue`, `forgot-password.vue`, `reset-password.vue`, `app/layouts/auth.vue`. `app/components/guidelines/*.vue` has no auth guidance (a grep for password, sign in, login, otp, autocomplete found nothing).

Source revisions used: NIST SP 800-63B-4 (final, page dated 26 Aug 2025); OWASP Authentication and Forgot Password cheat sheets (living documents, fetched Dec 2026); W3C WCAG 2.2 Understanding 3.3.8 (WCAG 2.2, Oct 2023, Understanding doc current); Google Identity branding guidelines (no date on page, fetched Dec 2026); Apple HIG Sign in with Apple (last change log entry 14 Sep 2022, page copyright 2026); web.dev sign-in form best practices (no date shown); NN/g "Passwordless Accounts" (Raluca Budiu, 25 Jun 2023); FIDO Passkey Index (Oct 2025 and Oct 2026).

## 1. Combined sign-in/sign-up (identifier-first) vs separate pages; account enumeration

### Takeaway
No source mandates combined or separate pages, but every security source requires that each screen (sign-in, sign-up, reset) give the same message, status and timing whether or not an account exists. The safe way to combine sign-in and sign-up is "verify the email first, then branch". Our sign-in example does exactly that.

### Cited Findings
- OWASP: login, registration and recovery responses must be generic. Correct login message: "Login failed; Invalid user ID or password." Incorrect: "Login for User foo: invalid password." Correct recovery: "If that email address is in our database, we will send you an email to reset your password." Correct account creation: "A link to activate your account has been emailed to the address provided." Incorrect: "This user ID is already in use." — [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- OWASP warns that response timing and HTTP status codes can leak account existence too, and admits generic messages can cost usability (suggests CAPTCHA on registration as a trade-off). — [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- Identifier-first does not prevent enumeration by default. Ory's mitigation is opt-in: with it on, a code sign-in for an unknown identifier fails with the same error as a wrong code. — [Ory docs: identifier-first authentication](https://www.ory.com/docs/identities/sign-in/identifier-first-authentication)
- Clerk's "strict" enumeration protection for combined sign-in-or-up withholds all feedback until the user verifies their identity, then signs them in or creates the account (changelog Aug 2025 and Aug 2026). — [Clerk: user enumeration protection](https://clerk.com/docs/guides/protect/user-enumeration-protection); [Clerk changelog 2026-08-04](https://clerk.com/changelog/2026-08-04-sign-in-or-up-strict-enumeration)
- If sign-up or reset screens reveal existence, enumeration still succeeds even when login is generic. — [Zenn: BaaS auth error design](https://zenn.dev/kaji_kaji/articles/baas-auth-error-design?locale=en)
- Passkeys add an account-dependent step that can reintroduce the leak; target is the same message, HTTP status and processing time either way. — [Corbado: passkey login account enumeration](https://www.corbado.com/blog/passkey-login-account-enumeration.md) (vendor source)
- web.dev recommends a separate `<form>` per UI component and different `name`/`id` values on sign-up and sign-in forms to help password managers. It does not compare combined vs separate pages. — [web.dev: Sign-in form best practices](https://web.dev/articles/sign-in-form-best-practices)
- Apple HIG: "Delay sign-in as long as possible"; "Ask people to sign in only in exchange for value"; in commerce, wait until after purchase to ask for an account. — [Apple HIG: Sign in with Apple](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple)

### Inferences
- Routing users to a "sign in" or "sign up" page based on whether the email exists is exactly the branch that leaks. A single email entry that always ends at "check your email" and only branches after verification is the pattern with no leak and no "which page am I on" confusion.
- For a password path on a combined page, an unknown email must get the same "email and password don't match" error as a wrong password.

### Gaps
- No peer-reviewed or NN/g study found measuring conversion of combined vs separate sign-in/sign-up pages.

## 2. Magic links vs one-time codes vs passwords vs passkeys

### Takeaway
Links fail across devices and in-app browsers; codes work anywhere and can be autofilled and pasted. Best practice is to send both (or code-only) with a 6-digit, single-use, ~10-minute code, a numeric keypad, `autocomplete="one-time-code"`, and paste across boxes. Passkeys show the strongest measured success rates. NIST does not accept email as an authenticator at any assurance level, so email links/codes are a consumer convenience, not a NIST-grade factor.

### Cited Findings
- NIST SP 800-63B-4 §3.1.3.2: "Email SHALL NOT be used for out-of-band authentication." Email codes used for email confirmation or account recovery are exempt because they are not authentication. — [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)
- NIST out-of-band secrets: at least six decimal digits, random; authentication "SHALL be considered invalid unless completed within 10 minutes"; each secret accepted only once. OTP outputs may be as short as six digits; verifiers must rate-limit OTPs under 64 bits. — [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)
- Okta's magic links only work in the same browser on the same device; a different browser or device falls back to the OTP. — [Okta: Email magic links overview](https://developer.okta.com/docs/guides/email-magic-links-overview/-/main/)
- A magic link signs in the device where it is clicked: start on a laptop, tap on a phone, and the phone is signed in. — [UX Collective: User-friendly magic links](https://uxdesign.cc/user-friendly-magic-links-e39023ec3e2)
- Links fail most in in-app browsers and cross-device reading (different cookie store); a code can be read on one device and typed on another. — [Corbado: Magic link vs email OTP](https://www.corbado.com/blog/magic-link-vs-email-otp) (vendor claim, not measured)
- Only magic links can expire before the user receives them; otherwise links and OTPs share pros and cons. — [Kinde: why Kinde likes OTPs better than magic links](https://kinde.com/blog/security/why-kinde-likes-otps-better-than-magic-links/) (vendor)
- A TalTech thesis found magic links and passwords both scored "excellent" on the System Usability Scale. — [TalTech thesis](https://digikogu.taltech.ee/en/Download/540f0f33-6dab-47d7-899a-cd89270670f0) (only front matter verified)
- NN/g (2023): email codes or links require switching apps, can land in spam, and waiting is slower on poor connections; benefits hold only on the same device or ecosystem. Survey: 76% save passwords on their phones, 17% use a third-party manager, 83% use biometrics at least occasionally. Recommends letting users add a password later without forcing it. — [NN/g: Passwordless Accounts](https://www.nngroup.com/articles/passwordless-accounts/)
- WCAG 2.2 3.3.8: manually transcribing a code is not compliant; users must be able to paste it and user agents must be able to autofill it. The Understanding doc shows a six-box code entry where paste fills only the first box as a barrier. Lists "G218: Email link authentication" as a sufficient technique. — [W3C Understanding SC 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)
- Safari autofills `autocomplete="one-time-code"` fields from correctly formatted messages; WebOTP (`@domain #code` last line) is SMS-only and not fully supported in Safari. — [MDN: WebOTP API](https://developer.mozilla.org/en-US/docs/Web/API/WebOTP_API); [Chrome: SMS OTP form](https://developer.chrome.com/docs/modern-web-guidance/guides/forms/sms-otp-form). Sources disagree on Safari version (12 vs 14): [web.dev sms-otp-form](https://web.dev/articles/sms-otp-form?hl=en)
- OWASP Forgot Password: numeric PINs of 6 to 12 digits; spacing digits aids reading. — [OWASP Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- FIDO Passkey Index Oct 2025: passkey sign-ins 93% success vs 63% for other methods; traditional MFA sign-in 31.2 s (confidential survey of nine member organizations). Passkey Index Oct 2026: 36% of successful sign-ins use a passkey, up from 26% in 2025. — [FIDO Passkey Index Oct 2025](https://fidoalliance.org/wp-content/uploads/2025/10/FIDO-Passkey-Index-October-2025.pdf); [Passkey Index Oct 2026](https://fidoalliance.org/wp-content/uploads/2026/10/Passkey-Index-October-2026.pdf)
- FIDO UX guidelines (research with Blink UX, US consumers 18 to 70, four rounds, screen-reader users included in 2023) aim to cut sign-in time, raise first-try success, and deprecate SMS OTPs. — [Passkey Central: Design guidelines](https://www.passkeycentral.org/design-guidelines/)

### Inferences
- Sending a link and a code in the same email covers the cross-device and in-app browser failures of links while keeping one-tap sign-in on the same device.
- Resend should be throttled (NIST and OWASP both require rate limiting); a visible countdown is a common way to communicate it, but I found no source quantifying the ideal interval.

### Gaps
- No independent study with numbers comparing link vs code completion rates.
- No authoritative source found for resend cooldown length (30 s and 60 s are common practice, unsourced here).
- Whether Safari applies domain-bound autofill to email codes is unconfirmed.
- Specific FIDO patterns (conditional UI with `autocomplete="username webauthn"`, button label, prompting passkey creation right after sign-in) live on sub-pages I could not fetch in budget.

## 3. Social sign-in: order, styling, placement

### Takeaway
Google requires the multicolor "G" on a white (or light/neutral/dark spec'd) button and at least equal prominence; Apple requires black or white logo and title, approved titles, no smaller than other buttons, and no scrolling to reach it. Neither specifies order relative to email.

### Cited Findings
- Google: the "G" "must be the standard color version ... and appear on a white background"; monochrome G not allowed; size and color of G cannot change. Text: "Sign in with Google", "Sign up with Google" or "Continue with Google". Themes Light (#FFFFFF fill, #747775 1px stroke, #1F1F1F text), Dark (#131314, #8E918F stroke, #E3E3E3 text), Neutral (#F2F2F2, no stroke). Font Google Sans Medium 14/20. Rectangular or pill. Must be shown "at least as prominently as other third party sign-in options". — [Google Identity branding guidelines](https://developers.google.com/identity/branding-guidelines)
- Apple: "Make a Sign in with Apple button no smaller than other sign-in buttons, and avoid making people scroll to see the button." Titles only "Sign in with Apple", "Sign up with Apple", "Continue with Apple". Styles: white, white with outline, black. Custom buttons allowed (font, weight, corner radius, bezel/stroke can change) but logo and title must both be black or white, no custom colors; use logo artwork from Apple Design Resources; title font about 43% of button height; minimum 140x30 pt; App Review evaluates custom buttons. — [Apple HIG: Sign in with Apple](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple)
- Apple 2019 guidance was stricter (same size or larger, placed above others); current wording is "no smaller". — [AppleInsider 2019](https://appleinsider.com/articles/19/06/05/app-web-developers-asked-to-put-sign-in-with-apple-above-all-other-sign-in-buttons)
- Apple: "As soon as Sign in with Apple completes, welcome people to their new account ... don't delay the experience by asking for information that isn't required." Don't ask a Sign in with Apple user for a password, and don't ask for a personal email when they chose a private relay address. — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple)

### Inferences
- Equal-width, full-width, same-variant stacked buttons satisfy both "at least as prominent" and "no smaller" rules.

### Gaps
- No primary source found with evidence on provider order or on putting social buttons above vs below the email field.

## 4. Password fields

### Takeaway
NIST SP 800-63B-4 (2025) is now strict: minimum 15 characters for single-factor passwords (8 only when part of MFA), at least 64 allowed, no composition rules, blocklist check, allow paste and password managers, offer show-password. Errors must not reveal which credential was wrong; rate limiting is mandatory but OWASP gives no lockout wording.

### Cited Findings
- NIST §3.1.1.2: single-factor passwords "SHALL ... be a minimum of 15 characters"; MFA-only passwords minimum 8; max "SHOULD permit ... at least 64"; "SHALL NOT impose other composition rules"; "SHALL NOT require subscribers to change passwords periodically"; "SHALL compare the prospective secret against a blocklist" (whole password); "SHALL allow the use of password managers and autofill"; "SHOULD permit ... paste"; "SHOULD offer an option to display the password"; no hints, no knowledge-based questions. — [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)
- NIST §3.2.2: rate limiting is mandatory; no more than 100 consecutive failed attempts before disabling the authenticator (lower allowed). — [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)
- OWASP: passwords under 15 characters without MFA are weak; max at least 64; no silent truncation; allow all characters incl. Unicode and spaces; allow paste into username, password and MFA fields; one Tab from username to password. Failed-login counter tied to the account, lockout must not enable denial of service, allow reset while locked, locked responses still generic. — [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- web.dev: `autocomplete="username"` on the email field, `current-password` on sign-in, `new-password` on sign-up; add a Show password toggle; don't use placeholders as labels; `type="email"`; button labels that say what they do ("Create account", "Sign in"); make "Forgot your password?" obvious; asking for a password twice "makes no sense where browsers autofill ... or suggest strong passwords". — [web.dev: Sign-in form best practices](https://web.dev/articles/sign-in-form-best-practices)
- WCAG 3.3.8: blocking paste or password managers fails unless another method exists; properly marked-up inputs (H100) are sufficient; show-password helps people with cognitive or typing difficulties. — [W3C Understanding SC 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)
- NN/g: password managers sometimes generate passwords that fail undisclosed site rules; requirements should be shown in advance. — [NN/g: Passwordless Accounts](https://www.nngroup.com/articles/passwordless-accounts/)

### Inferences
- A live checklist for length only (no composition) is the NIST-compatible version of a requirements list.

### Gaps
- No authoritative wording found for rate-limit or lockout messages; OWASP only requires they stay generic.

## 5. Password reset; WCAG 2.2 3.3.8

### Takeaway
Same message whether or not the account exists, single-use time-limited token, `Referrer-Policy: no-referrer` on the reset page, do not auto sign in afterwards, notify by email, offer to end other sessions. WCAG 3.3.8 (AA) is met when any non-memory method exists (email link, pasteable/autofillable code, password manager support, social, passkey).

### Cited Findings
- OWASP Forgot Password: "Return a consistent message for both existent and non-existent accounts"; uniform response time; rate-limit per account; tokens cryptographically random, single use, "expire after an appropriate period"; no Host-header-built URLs; HTTPS; Referrer Policy `no-referrer` on the reset page; new password entered twice; same policy as elsewhere; email a change notice; "Don't log the user in automatically"; offer to end all sessions or end them automatically; don't lock accounts in response to forgot-password requests. — [OWASP Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- OWASP (enter twice) conflicts with web.dev (don't ask twice when managers suggest passwords). — [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html); contradicted by [web.dev](https://web.dev/articles/sign-in-form-best-practices)
- WCAG 2.2 SC 3.3.8 (AA): no cognitive function test in any authentication step unless there is an alternative, a mechanism to assist (password manager, paste), object recognition, or personal content. CAPTCHAs triggered after failed attempts still count. Failure F109: preventing password or code re-entry in the same format. — [W3C Understanding SC 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)

### Inferences
- An expired or already-used reset link state is part of a complete reset flow (tokens are single use and time-limited per OWASP), so examples should show it.

### Gaps
- No source found quantifying ideal reset-link lifetime for usability (OWASP says only "appropriate period").

## 6. Post-sign-up onboarding (asking for a name after verification)

### Takeaway
Ask only for what is required, after the account exists, and say whether a field is required or optional. Asking for a name after email verification fits this if the name is genuinely needed; social sign-ins should skip it when the provider supplied a name.

### Cited Findings
- Apple HIG: welcome people as soon as sign-in completes, don't delay with non-required information; clarify required vs recommended data; give people a chance to engage before asking for optional data; welcome people using the name or email they shared. — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple)
- Clerk's verify-then-create flow puts account creation after verification, which is where profile questions naturally follow. — [Clerk: user enumeration protection](https://clerk.com/docs/guides/protect/user-enumeration-protection)

### Inferences
- A single required "Full name" step is acceptable if the product uses the name (receipts, team invites); otherwise make it optional or skippable.

### Gaps
- No quantitative study found on drop-off from post-verification profile steps.

## 7. Audit of our auth examples

Legend: GOOD = follows a proven convention; BREAKS = contradicts one; SILENT = not shown.

### Takeaway
The examples are strong on enumeration-safe copy, passwordless link plus code, autofill, paste, show-password, and generic errors. Clear breaks: password rules in reset-password.vue (8 chars plus letter plus number) contradict NIST 800-63B-4, and the Google button uses a monochrome G. Silent on passkeys, rate-limit/resend throttling, expired-link states, and auth guidance in the guidelines pages.

### Cited Findings

Combined flow and enumeration
- GOOD: one page for sign-in and sign-up, passwordless first; email step always goes to "Check your email" regardless of account (`sign-in.vue:11-13`, `:53-55`); account existence only matters after verification (`sign-in.vue:81-87`). Matches verify-then-branch. — [Clerk](https://clerk.com/docs/guides/protect/user-enumeration-protection); [OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- GOOD: helper text sets expectations for both cases, "We'll email you a link and a code to sign in, or to create your account." (`sign-in.vue:27`).
- GOOD: password error never says which credential was wrong and offers the email link as recovery (`sign-in.vue:47`, `:57`). — [OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- GOOD: forgot-password confirmation reads the same either way, "If {email} has an account, a reset link is on its way." (`forgot-password.vue:17-18`, `:66`). — [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- Minor wording (inference, no source): title "Sign in to Acme Store" (`sign-in.vue:116`) on a page that also creates accounts; helper text covers it, but a heading such as "Sign in or create an account" would match the behaviour.

Link and code
- GOOD: one email carries both link and code; copy says "Open the link, or enter the code here. Both work for 10 minutes." (`sign-in.vue:170-173`). Covers cross-device and in-app browser failures of links. 10 minutes and 6 digits match NIST OOB values. — [Okta](https://developer.okta.com/docs/guides/email-magic-links-overview/-/main/); [NIST §3.1.3.2](https://pages.nist.gov/800-63-4/sp800-63b.html)
- GOOD: `UPinInput` with `otp` and `type="number"` (`sign-in.vue:177-184`) renders `autocomplete="one-time-code"` and `inputmode="numeric"` (reka-ui `PinInputInput.js:163-165`), and its paste handler strips non-digits and fills all boxes from the start when the pasted value is full length (`PinInputInput.js:107-130`). This avoids the WCAG 3.3.8 "paste fills only the first box" barrier. — [W3C 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)
- GOOD: code error is generic and actionable, "That code is wrong or has expired. Check the latest email, or send a new one." (`sign-in.vue:75`); "use a different email" escape (`sign-in.vue:208-212`).
- Minor mismatch: submit label "Email me a sign-in link" (`sign-in.vue:123`) while the email also contains a code (`:27`, `:171`). web.dev asks that buttons say what they do. — [web.dev](https://web.dev/articles/sign-in-form-best-practices)
- SILENT: resend has no throttle or cooldown feedback; it fires a toast each click (`sign-in.vue:89-91`, `forgot-password.vue:28-30`). NIST and OWASP require rate limiting; OWASP warns about inbox flooding. — [NIST §3.2.2](https://pages.nist.gov/800-63-4/sp800-63b.html); [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- SILENT: too-many-attempts state (code or password). No example of rate-limit wording that stays generic. — [OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- Note (not a UI break): NIST says email SHALL NOT be an out-of-band authenticator, so the email link/code flow is suited to consumer, low-assurance apps, not to NIST AAL2+ contexts. Worth one sentence in guidance. — [NIST §3.1.3.2](https://pages.nist.gov/800-63-4/sp800-63b.html)

Social sign-in
- GOOD: "Continue with Google" and "Continue with Apple" use approved titles; both full width, same variant, same size, above the fold (`sign-in.vue:19-22`). Meets Google "at least as prominently" and Apple "no smaller, no scrolling". — [Google](https://developers.google.com/identity/branding-guidelines); [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple)
- BREAKS: Google button uses `i-simple-icons-google` (`sign-in.vue:20`), a single-color glyph rendered in the neutral button color. Google requires the standard multicolor G on a white background; monochrome G is not allowed. Usage fix: swap the icon for a multicolor Google logo icon (for example an Iconify `logos:google-icon` set, if installed) and keep the stock neutral outline button, which already approximates Google's Light theme (white fill, grey 1px stroke, dark text). — [Google branding guidelines](https://developers.google.com/identity/branding-guidelines)
- MOSTLY GOOD: Apple button is neutral outline with a monochrome Apple glyph (`sign-in.vue:21`), close to Apple's "white with outline" style on light backgrounds. Check in dark mode that logo and title are pure white or pure black (Apple disallows custom colors); `text-default` neutral tones may be off-white/off-black. Apple also requires its own logo artwork for custom buttons; a Simple Icons glyph is a stand-in. — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple)
- GOOD: social buttons skip the name step (go straight to overview, `sign-in.vue:20-21`), consistent with Apple's "welcome people right away".

Password fields
- GOOD: email field `type: 'email'`, `autocomplete: 'username'`, visible label with placeholder only as an example (`sign-in.vue:24`, `forgot-password.vue:9`). — [web.dev](https://web.dev/articles/sign-in-form-best-practices)
- GOOD: sign-in password `autocomplete: 'current-password'` (`sign-in.vue:31`); UAuthForm adds a show/hide toggle with `aria-label`, `aria-pressed`, `aria-controls` for every password field (Nuxt UI `AuthForm.vue:170-187`). Paste is never blocked. — [NIST §3.1.1.2](https://pages.nist.gov/800-63-4/sp800-63b.html); [W3C 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)
- GOOD: "Forgot password?" next to the password label (`sign-in.vue:128-133`). — [web.dev](https://web.dev/articles/sign-in-form-best-practices)
- GOOD: reset page `autocomplete="new-password"` on both fields, custom slot keeps the show button and ties the checklist via `aria-describedby` (`reset-password.vue:9-10`, `:49-90`).
- BREAKS: rules "At least 8 characters", "A letter", "A number" (`reset-password.vue:14-18`, enforced at `:21`). NIST 800-63B-4 §3.1.1.2: SHALL NOT impose composition rules; single-factor passwords SHALL be at least 15 characters (8 only when used with MFA). OWASP agrees on 15 without MFA. Usage fix: one rule, "At least 15 characters", and drop letter/number rules (keep the live checklist pattern). Also SILENT on a 64+ max and a breached-password blocklist message ("This password has appeared in a data breach"). — [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html); [OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- TRADE-OFF: confirm-password field (`reset-password.vue:10`, `:23`). OWASP Forgot Password says enter twice; web.dev says asking twice makes no sense with managers that suggest passwords. Both positions are sourced; keeping it is defensible since a show toggle is present. — [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) vs [web.dev](https://web.dev/articles/sign-in-form-best-practices)
- Minor: the two password fields on the reset page have separate show toggles with separate state (custom `showPassword` at `reset-password.vue:26` vs UAuthForm's internal `passwordVisibility` for the confirm field). Each works; noted only for consistency.

Password reset
- GOOD: link lifetime stated, "The link works for 30 minutes." (`forgot-password.vue:66`); spam hint and resend (`:75-82`); back to sign in (`:44-49`, `:83-86`). — [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- GOOD: after reset, goes to sign in rather than signing in automatically, with toast "Password updated. Sign in with your new password." (`reset-password.vue:34-35`). Matches OWASP "Don't log the user in automatically". — [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- SILENT: expired or already-used reset link state (OWASP single-use, time-limited tokens imply one). Pattern: same page shows "This link has expired" with a "Send a new link" button.
- SILENT: copy about other sessions and the change-notice email ("We signed you out on other devices and emailed you a confirmation"). OWASP recommends both. — [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- SILENT: `Referrer-Policy: no-referrer` on the reset page. A one-line usage change: `useHead({ meta: [{ name: 'referrer', content: 'no-referrer' }] })` in `reset-password.vue`. — [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- SILENT (inference, no source fetched): reset form has no username/email field, so password managers may not know which account to update; a hidden or read-only email field with `autocomplete="username"` is a common remedy.

WCAG 2.2 3.3.8
- GOOD: no step requires memory without an alternative: email link (G218), pasteable and autofillable code, properly marked-up email/password inputs (H100), social buttons. No CAPTCHA. — [W3C Understanding SC 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)
- GOOD: errors announced with `role="alert"` (`sign-in.vue:136-143`, `:187-196`); forgot-password confirmation uses `role="status"` (`forgot-password.vue:55`).

Onboarding
- GOOD: name asked only after verification, only for new accounts, one field with `autocomplete: 'name'` (`sign-in.vue:98-101`, `:227-236`), welcome toast uses first name (`:107`). Matches Apple's "welcome people... use the name they shared". — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple)
- TRADE-OFF: the name is required (`sign-in.vue:99`, `:101`). Apple says don't delay with non-required information and label required vs optional. Fine if the product needs a name; otherwise offer "Skip for now".

Passkeys
- SILENT: no passkey option or "add a passkey" prompt anywhere. FIDO index reports 93% vs 63% sign-in success and 36% of sign-ins on passkeys in 2026. — [FIDO Passkey Index 2025](https://fidoalliance.org/wp-content/uploads/2025/10/FIDO-Passkey-Index-October-2025.pdf); [2026](https://fidoalliance.org/wp-content/uploads/2026/10/Passkey-Index-October-2026.pdf)

Layout and guidelines
- GOOD: `layouts/auth.vue` is minimal: brand, one card in `<main>`, `max-w-sm`, no distractions (`auth.vue:3-19`).
- SILENT: `app/components/guidelines/*.vue` has no authentication guidance (enumeration-safe copy, autocomplete tokens, password policy, code entry). The conventions live only in code comments in the examples.

### Inferences
- The two BREAKS are both usage-level fixes (a rules array and an icon name), consistent with the "stock Nuxt UI, no restyling" constraint.
- Highest-value SILENT additions: resend cooldown and too-many-attempts state, expired reset link state, and a short auth section in the guidelines pages.

### Gaps
- Nuxt UI does not ship a multicolor Google icon by itself; whether the repo has an Iconify set with one (e.g. `logos`) was not checked.
- Dark-mode rendering of the Apple button colors was not verified (files read only, app not run).
