# Writing and formatting

Dates, money, capitalization, plurals, codes and IDs, writing, and the brand name.

Source: https://awecode.com/design-system/guidelines/writing

## Formatting

### Date & time formats

Always display absolute dates using the `MMM D, YYYY` format (for example, Oct 5, 2024, with no leading zero) instead of numeric structures like `MM/DD/YYYY` to prevent regional confusion. Relative timestamps, such as "2 hours ago", can be mixed alongside this standard for recent events. Forms can use the ISO format (`YYYY-MM-DD`) for easier typing.

Write ranges with "to" in text: "Nov 5 to Dec 4, 2026", "Showing 1 to 20 of 24". Use a dash only in tight labels, such as a filter button or chip.

- Write times as "2:00 PM", with a space and a capital PM. Chart axes can shorten them to "2 PM".
- A relative time, such as "2 hours ago", always lets people see the exact date and time, such as "Dec 8, 2026, 2:14 PM", without needing to hover.
- Name the time zone when people may be somewhere else, such as "back by 2:00 PM Nepal time".

### Currency formatting

Standardize currency displays with the symbol immediately preceding the amount and comma separators for thousands. Include exactly two decimal places for exact financial values (for example, `$1,000.00`), and drop the decimals only in high-level, whole-number summaries (for example, `$1,000`). NPR and INR may use lakh and crore grouping, as in `Rs 1,23,456.00`.

### Capitalization and punctuation

Use **Sentence case** for modern, conversational interfaces. Apply this to all buttons, menus, form labels, and headings, such as "Create new project". Reserve Title Case for proper nouns, brand names, and the page title.

Use the ellipsis character (…), not three dots, as in "Saving…" or "Search…".

### Pluralization

Always use proper pluralization. For example, use `1 person` and `0 people`. For words like "company", do not simply append "s"; use the correct plural, such as "companies". Only use the singular form exclusively for the count of 1. Use the plural form for 0, negative values, and indeterminate values.

### Codes and IDs

- Show codes people copy, type or read out, such as a reference code to quote to support, in the mono font. In it, `I l 1` and `O 0` look different.
- Generated codes leave out characters that look alike: `I l 1 O 0`.
- IDs made of a fixed prefix and a number, such as ORD-1048, stay in the normal font, since only digits change.

### Writing

- Use plain words and short sentences. Use positive contractions, such as "it's" and "you're", but write negatives in full, such as "cannot" and "do not". They are easier to read for people whose first language is not English. No exclamation marks.
- Start labels, links and toast titles with the words people scan for. A link says where it goes on its own, such as "View all unpaid invoices", not "View all" or "Learn more".
- Write numbers as digits when they state a fact, such as "5 wrong codes", not "Five wrong codes".
- Write roles in lowercase in sentences, such as "Ram is now an admin". Keep the capital in menus, badges and column values.
- Use verbs that work for every input, such as select, choose and enter, not click or tap.
- Write "for example" or "such as", not "e.g.". Screen readers may read "e.g." as a word, and not everyone knows what it means.
- Use the same word for the same thing everywhere.
- Use American English spelling, such as "canceled", not "cancelled".

## Brand naming & terminology

### Writing the brand name

The brand name is a proper noun and should always be written with a single upper-case 'A', accompanied by lower-case letters.

**Correct:** Awecode

**Incorrect:** awecode, AweCode, awe code

### Casing exceptions

- Logo imagery: AWECODE

- Domains and email: awecode.com

### Legal entities

Use these exact names on all legal papers, official letters, and financial vouchers:

- Awecode Solutions Pvt Ltd
- Awecode LLC
