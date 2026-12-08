---
name: awecode-ui-review
description: Review user interface code, copy, and pages against the Awecode design system guidelines and report every deviation. Use when asked to review, audit, or check a page, component, pull request, or diff for Awecode design system compliance, accessibility, or UI copy.
---

# Awecode UI review

Review the given files, diff, or page against the Awecode design guidelines in `references/guidelines/`.

## Process

1. Work out what to review: the files or diff the user named, or the uncommitted changes if they named nothing.
2. Read `references/guidelines/overview.md`, then every guideline page. Each `###` heading is one rule (`##` on the accessibility page).
3. For each rule, check whether the code or copy follows it. Check visible text (labels, buttons, headings, messages, empty states) as closely as the markup.
4. Report only real deviations. For each one, give:
   - the file and line (`path:line`),
   - the rule it breaks (page and heading),
   - what is wrong, quoting the code or text,
   - the fix.
5. Order the findings with accessibility and broken behavior first, then copy and formatting.
6. If nothing deviates, say so, and list the guideline pages you checked.

Do not change files unless the user asks for fixes.
