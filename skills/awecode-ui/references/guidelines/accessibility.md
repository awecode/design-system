# Accessibility

Contrast, color, icons, alt text, focus, and announcements.

Source: https://awecode.com/design-system/guidelines/accessibility

## Contrast ratio

Ensure all UI elements meet [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/#contrast-minimum) contrast requirements, maintaining a minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text and UI components in both light and dark modes.

**Never use color alone to carry meaning.** Pair it with text or an icon: status badges have a label, chart lines have a legend or direct labels, errors have a message, and destructive buttons name what they do. Red and our primary color can look alike to people with red-green color blindness.

## Icons & tooltips

Use a tooltip for icons without text. Include an `aria-label` to suggest screen readers what the icon does.

## Image alt text

Provide descriptive `alt` text for all meaningful images to support screen readers. For purely decorative images that do not convey essential information, strictly use an empty `alt=""` attribute so assistive technologies can safely skip them.

Meaningful image

```html
<img src="revenue-chart.png" alt="Revenue grew 18% from July to September" />
```

Decorative image

```html
<img src="background-blob.svg" alt="" />
```

## More checks

Nuxt UI components handle keyboard use, focus, and names for their own parts. These depend on how you build the page.

- **Target size.** Controls are at least 24 by 24 pixels, or a 24-pixel circle centered on a smaller one touches nothing else you can click. Checkboxes and radios are 16 pixels by default: with a label they pass, because the label is clickable too, and a row checkbox in a table passes when it has its own column.
- **Consistent help.** Help links and contact details stay in the same place on every page.
- **Do not ask twice.** Prefill what people already entered in the same flow, as choosing a party fills in the invoice.
- **Sign-in without puzzles.** No memory tests or CAPTCHAs. Allow pasting passwords and one-time codes, and work with password managers.
- **Muted text on light surfaces.** Use muted text on the default background or on lightly tinted surfaces, not on solid gray panels, where it falls just under the 4.5:1 text minimum.
- **Reduced motion.** If you add your own animation, turn it off when the person has asked for reduced motion (`prefers-reduced-motion`).
- **Floating bars.** When a bar floats over a scrolling list, add bottom scroll padding the height of the bar, so keyboard focus never lands behind it.

## Focus and announcements

When something changes on screen, screen reader and keyboard users must learn about it too.

- **Page changes.** Give every page its own title and announce it when the page changes (in Nuxt, `<NuxtRouteAnnouncer />` does this).
- **Replaced content.** When the content that had focus is replaced, such as the next wizard step, move focus to its heading. Give the heading `tabindex="-1"`. Focus must never drop back to the top of the page.
- **Status messages.** Put result counts ("Showing 1 to 25 of 140 orders") and short confirmations in `role="status"`, so they are read without moving focus. Use `role="alert"` only for errors that stop the task.
- **Field errors.** Tie each field to its error text with `aria-describedby`, so the error is read with the field.
- **Loading.** Mark a region that is loading with `aria-busy="true"` until its content arrives.
- **Skip link.** Make the first focusable element a "Skip to content" link that is visible when focused.
