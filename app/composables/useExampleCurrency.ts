// The examples store every amount in US dollars. The business currency (Settings, Business)
// decides how amounts show: in Nepalese rupees they are converted at a fixed demo rate and
// use Indian digit grouping. Amount inputs show and accept the business currency.
export const exampleCurrencies = [
  { value: 'USD', label: 'US dollar (USD)' },
  { value: 'NPR', label: 'Nepalese rupee (NPR)' }
]

const NPR_PER_USD = 133

const round2 = (value: number) => Math.round(value * 100) / 100

export function useExampleCurrency() {
  const { business } = useExampleSettings()
  const currency = computed(() => business.value.currency)
  const perUsd = computed(() => currency.value === 'NPR' ? NPR_PER_USD : 1)

  // A stored amount in the business currency, rounded to cents for inputs, and back again.
  const toDisplay = (usd: number) => round2(usd * perUsd.value)
  const fromDisplay = (value: number) => value / perUsd.value

  // A stored amount, formatted. Pass decimals = 0 for whole-number summaries.
  const money = (usd: number, decimals = 2) => formatCurrency(usd * perUsd.value, currency.value, decimals)

  // An amount already in the business currency, such as a total in a form being filled in.
  const formatDisplay = (value: number, decimals = 2) => formatCurrency(value, currency.value, decimals)

  // Short amounts for chart axes, such as "$1.2K" or "Rs 1.2L".
  const moneyCompact = (usd: number) => new Intl.NumberFormat(currency.value === 'NPR' ? 'en-IN' : 'en-US', { style: 'currency', currency: currency.value, currencyDisplay: 'narrowSymbol', notation: 'compact', maximumFractionDigits: 1 }).format(usd * perUsd.value)

  // Number inputs show the symbol, and column labels name it, such as "Rate ($)".
  const formatOptions = computed(() => ({ style: 'currency', currency: currency.value, currencyDisplay: 'narrowSymbol' }) as const)
  // Number inputs group digits the same way: 2,40,276.47 in rupees.
  const locale = computed(() => currency.value === 'NPR' ? 'en-IN' : 'en-US')
  const symbol = computed(() => formatCurrency(0, currency.value).replace(/[\d.,\s]/g, ''))

  return { currency, symbol, locale, toDisplay, fromDisplay, money, moneyCompact, formatDisplay, formatOptions }
}
