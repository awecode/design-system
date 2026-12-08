<template>
  <!-- Formatting -->
  <section>
    <h2 class="text-2xl font-bold flex items-center gap-2 mb-6">
      <UIcon
        name="i-lucide-scan-text"
        class="size-6 text-muted"
      />
      Formatting
    </h2>
    <div class="grid md:grid-cols-2 gap-6">
      <UCard>
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-calendar-clock"
            class="text-muted size-5"
          />
          Date & time formats
        </h3>
        <p class="text-sm text-muted">
          Always display absolute dates using the <code class="bg-muted/20 px-1 py-0.5 rounded">MMM D, YYYY</code> format (for example, Oct 5, 2024, with no leading zero) instead of numeric structures like <code class="bg-muted/20 px-1 py-0.5 rounded">MM/DD/YYYY</code> to prevent regional confusion. Relative timestamps, such as "2 hours ago", can be mixed alongside this standard for recent events. Forms can use the ISO format (<code class="bg-muted/20 px-1 py-0.5 rounded">YYYY-MM-DD</code>) for easier typing.
        </p>
        <p class="text-sm text-muted mt-2">
          Write ranges with "to" in text: "Nov 5 to Dec 4, 2026", "Showing 1 to 20 of 24". Use a dash only in tight labels, such as a filter button or chip.
        </p>
        <ul class="text-sm text-muted list-disc pl-5 mt-2 space-y-1">
          <li>Write times as "2:00 PM", with a space and a capital PM. Chart axes can shorten them to "2 PM".</li>
          <li>A relative time, such as "2 hours ago", always lets people see the exact date and time, such as "Dec 8, 2026, 2:14 PM", without needing to hover.</li>
          <li>Name the time zone when people may be somewhere else, such as "back by 2:00 PM Nepal time".</li>
        </ul>
      </UCard>

      <UCard>
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-dollar-sign"
            class="text-muted size-5"
          />
          Currency formatting
        </h3>
        <p class="text-sm text-muted">
          Standardize currency displays with the symbol immediately preceding the amount and comma separators for thousands. Include exactly two decimal places for exact financial values (for example, <code class="bg-muted/20 px-1 py-0.5 rounded">$1,000.00</code>), and drop the decimals only in high-level, whole-number summaries (for example, <code class="bg-muted/20 px-1 py-0.5 rounded">$1,000</code>). NPR and INR may use lakh and crore grouping, as in <code class="bg-muted/20 px-1 py-0.5 rounded">Rs 1,23,456.00</code>.
        </p>
      </UCard>

      <UCard>
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-case-sensitive"
            class="text-muted size-5"
          />
          Capitalization and punctuation
        </h3>
        <p class="text-sm text-muted">
          Use <strong>Sentence case</strong> for modern, conversational interfaces. Apply this to all buttons, menus, form labels, and headings, such as "Create new project". Reserve Title Case for proper nouns, brand names, and the page title.
        </p>
        <p class="text-sm text-muted mt-2">
          Use the ellipsis character (…), not three dots, as in "Saving…" or "Search…".
        </p>
      </UCard>
      <UCard>
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-type"
            class="text-muted"
          /> Pluralization
        </h3>
        <p class="text-sm text-muted mb-4">
          Always use proper pluralization. For example, use <code class="bg-muted/20 px-1 py-0.5 rounded">1 person</code> and <code class="bg-muted/20 px-1 py-0.5 rounded">0 people</code>. For words like "company", do not simply append "s"; use the correct plural, such as "companies". Only use the singular form exclusively for the count of 1. Use the plural form for 0, negative values, and indeterminate values.
        </p>
      </UCard>
      <UCard>
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-hash"
            class="text-muted"
          /> Codes and IDs
        </h3>
        <ul class="text-sm text-muted space-y-2 list-disc pl-5">
          <li>Show codes people copy, type or read out, such as a reference code to quote to support, in the mono font. In it, <code class="bg-muted/20 px-1 py-0.5 rounded">I l 1</code> and <code class="bg-muted/20 px-1 py-0.5 rounded">O 0</code> look different.</li>
          <li>Generated codes leave out characters that look alike: <code class="bg-muted/20 px-1 py-0.5 rounded">I l 1 O 0</code>.</li>
          <li>IDs made of a fixed prefix and a number, such as ORD-1048, stay in the normal font, since only digits change.</li>
        </ul>
      </UCard>
      <UCard class="md:col-span-2">
        <h3 class="font-bold mb-2 flex items-center gap-2">
          <UIcon
            name="i-lucide-pen-line"
            class="text-muted"
          /> Writing
        </h3>
        <ul class="text-sm text-muted space-y-2 list-disc pl-5">
          <li>Use plain words and short sentences. Use positive contractions, such as "it's" and "you're", but write negatives in full, such as "cannot" and "do not". They are easier to read for people whose first language is not English. No exclamation marks.</li>
          <li>Start labels, links and toast titles with the words people scan for. A link says where it goes on its own, such as "View all unpaid invoices", not "View all" or "Learn more".</li>
          <li>Write numbers as digits when they state a fact, such as "5 wrong codes", not "Five wrong codes".</li>
          <li>Write roles in lowercase in sentences, such as "Ram is now an admin". Keep the capital in menus, badges and column values.</li>
          <li>Use verbs that work for every input, such as select, choose and enter, not click or tap.</li>
          <li>Write "for example" or "such as", not "e.g.". Screen readers may read "e.g." as a word, and not everyone knows what it means.</li>
          <li>Use the same word for the same thing everywhere.</li>
          <li>Use American English spelling, such as "canceled", not "cancelled".</li>
        </ul>
      </UCard>
    </div>
  </section>
</template>
