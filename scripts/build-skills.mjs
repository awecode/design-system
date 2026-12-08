// Builds the agent skills in skills/ from the site, so the site stays the only place to edit.
//   node scripts/build-skills.mjs          write skills/
//   node scripts/build-skills.mjs --check  fail if skills/ is out of date
// Generated: guideline references, example sources, and setup files. Hand-written: each SKILL.md
// (kept in scripts/skills/<name>/SKILL.md and copied as is).
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'

const root = join(dirname(new URL(import.meta.url).pathname), '..')
const read = path => readFileSync(join(root, path), 'utf8')
const siteUrl = 'https://awecode.com/design-system'

// ---- A small parser for the Vue templates of the guideline pages ----

const VOID = new Set(['br', 'hr', 'img', 'input'])

function parseTemplate(source) {
  const start = source.indexOf('<template>')
  const end = source.lastIndexOf('</template>')
  const html = source.slice(start + '<template>'.length, end).replace(/<!--[\s\S]*?-->/g, '')
  const rootNode = { tag: '#root', attrs: {}, children: [] }
  const stack = [rootNode]
  const tagRe = /<\/([A-Za-z][\w.-]*)\s*>|<([A-Za-z][\w.-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>/g
  let last = 0
  for (const m of html.matchAll(tagRe)) {
    if (m.index > last) stack.at(-1).children.push({ text: html.slice(last, m.index) })
    last = m.index + m[0].length
    if (m[1]) {
      // Close up to the matching tag.
      const i = stack.findLastIndex(n => n.tag === m[1])
      if (i > 0) stack.length = i
      continue
    }
    const attrs = {}
    for (const a of m[3].matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g)) attrs[a[1]] = a[2] ?? a[3] ?? true
    const node = { tag: m[2], attrs, children: [] }
    stack.at(-1).children.push(node)
    if (!m[4] && !VOID.has(m[2])) stack.push(node)
  }
  if (last < html.length) stack.at(-1).children.push({ text: html.slice(last) })
  return rootNode
}

const decode = text => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, '\'').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
const isComponent = tag => /^[A-Z]/.test(tag)
const KEYS = { meta: 'Ctrl or ⌘', enter: 'Enter', escape: 'Esc', backspace: 'Backspace', shift: 'Shift', alt: 'Alt' }

// Inline content: text with bold, code, keys and links.
function inline(node) {
  if ('text' in node) return decode(node.text.replace(/\{\{[\s\S]*?\}\}/g, '')).replace(/\s+/g, ' ')
  const inner = () => node.children.map(inline).join('')
  switch (node.tag) {
    case 'strong': case 'b': return wrap('**', inner())
    case 'em': case 'i': return wrap('*', inner())
    case 'code': case 'kbd': return wrap('`', inner().trim())
    case 'br': return '\n'
    case 'UKbd': return ` \`${KEYS[node.attrs.value] ?? node.attrs.value}\` `
    case 'UIcon': return node.attrs.name === 'i-lucide-ellipsis' ? '"…"' : ''
    case 'a': case 'NuxtLink': case 'ULink': {
      const href = node.attrs.href ?? node.attrs.to
      const url = typeof href === 'string' && href.startsWith('/') ? siteUrl + href : href
      return url ? `[${inner().trim()}](${url})` : inner()
    }
    default: return isComponent(node.tag) ? '' : inner()
  }
}

// Text of every leaf, joined, for demos such as the correct and incorrect brand names.
function leafTexts(node) {
  if ('text' in node) {
    const t = clean(inline(node))
    return t ? [t] : []
  }
  return node.children.flatMap(leafTexts)
}

const elements = node => node.children.filter(c => !('text' in c) || c.text.trim())

function wrap(mark, text) {
  const t = text.trim()
  if (!t) return ''
  // Keep the spaces around the marks outside them.
  return `${text.match(/^\s*/)[0]}${mark}${t}${mark}${text.match(/\s*$/)[0]}`
}

const clean = text => text.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/` (?=[-.,:;)])/g, '`').trim()

// Block content: headings, paragraphs and lists. Live demos (components) are left out.
function blocks(node, out, depth) {
  for (const child of node.children) {
    if ('text' in child) {
      const t = clean(inline(child))
      if (t) out.push(t)
      continue
    }
    const { tag, attrs } = child
    if (tag === 'GuidelinesHeading') {
      out.push(`${'#'.repeat(Number(attrs[':level'] ?? 2))} ${decode(attrs.title)}`)
    } else if (tag === 'GuidelinesRule') {
      out.push(`${'#'.repeat(Number(attrs[':level'] ?? 3))} ${decode(attrs.title)}`)
      blocks(child, out, depth)
    } else if (tag === 'p' || tag === 'h4' || tag === 'span') {
      const t = clean(child.children.map(inline).join(''))
      if (t) out.push(tag === 'h4' ? `**${t}**` : t)
    } else if (tag === 'UAlert') {
      const text = attrs.description ?? leafTexts(child).join(', ')
      out.push(`**${decode(attrs.title)}:** ${text}`)
    } else if (tag === 'UButton' && attrs.to && attrs.label) {
      out.push(`[${decode(attrs.label)}](${attrs.to.startsWith('/') ? siteUrl + attrs.to : attrs.to})`)
    } else if (tag === 'div' && elements(child).length === 2 && elements(child).every(c => c.tag === 'p')) {
      // A label and its value, such as the casing exceptions.
      const [label, value] = elements(child).map(c => clean(c.children.map(inline).join('')))
      out.push(`- ${label}: ${value}`)
    } else if (tag === 'ul' || tag === 'ol') {
      list(child, out, depth, tag === 'ol')
    } else if (tag === 'code' && /\bblock\b/.test(attrs.class ?? '')) {
      out.push('```html\n' + clean(child.children.map(inline).join('')) + '\n```')
    } else if (!isComponent(tag) || tag === 'template') {
      blocks(child, out, depth)
    }
  }
}

function list(node, out, depth, ordered) {
  const items = []
  let n = 1
  for (const li of node.children.filter(c => c.tag === 'li')) {
    const parts = elements(li).filter(c => c.tag !== 'ul' && c.tag !== 'ol')
    const text = parts.length > 1 && parts.every(c => c.tag === 'span' || c.tag === 'UKbd')
      ? `${clean(inline(parts[0]))}: ${parts.slice(1).map(c => clean(inline(c))).join(' ')}`
      : clean(parts.map(inline).join(''))
    if (text) items.push(`${'  '.repeat(depth)}${ordered ? `${n++}.` : '-'} ${text}`)
    for (const sub of li.children.filter(c => c.tag === 'ul' || c.tag === 'ol')) {
      const nested = []
      list(sub, nested, depth + 1, sub.tag === 'ol')
      items.push(...nested)
    }
  }
  if (items.length) out.push(items.join('\n'))
}

// ---- Guideline pages ----

function guidelinePages() {
  const source = read('app/utils/guidelines.ts')
  return [...source.matchAll(/\{ slug: '([^']+)', title: '([^']+)', icon: '[^']*', sections: \[([^\]]*)\], description: '([^']+)' \}/g)]
    .map(([, slug, title, sections, description]) => ({ slug, title, description, sections: [...sections.matchAll(/'([^']+)'/g)].map(s => s[1]) }))
}

function guidelineMarkdown(page) {
  const out = [`# ${page.title}`, page.description, `Source: ${siteUrl}/guidelines/${page.slug}`]
  for (const section of page.sections) blocks(parseTemplate(read(`app/components/guidelines/${section}.vue`)), out, 0)
  const isLabel = b => /^\*\*[^*]+\*\*$/.test(b)
  return out.filter((b, i) => !isLabel(b) || !(out[i + 1] === undefined || isLabel(out[i + 1]) || out[i + 1].startsWith('#'))).join('\n\n') + '\n'
}

function guidelinesOverview(pages) {
  const index = read('app/pages/guidelines/index.vue')
  const intro = clean(index.match(/<p class="max-w-prose">([\s\S]*?)<\/p>/)[1])
  return [
    '# Awecode design guidelines',
    intro,
    pages.map(p => `- [${p.title}](${p.slug}.md): ${p.description}`).join('\n')
  ].join('\n\n') + '\n'
}

// ---- Examples ----

// Which files make up each example card. Card titles and descriptions come from the examples page.
const exampleFiles = {
  'Dashboard overview': ['app/pages/examples/overview.vue', 'app/components/DateRangeFilter.vue', 'app/utils/dateRange.ts'],
  'Data table': ['app/pages/examples/orders/index.vue', 'app/composables/useListQuery.ts', 'app/composables/useSortableHeader.ts', 'app/composables/useExampleOrders.ts'],
  'Detail page': ['app/pages/examples/orders/[id]/index.vue', 'app/composables/useUndoToast.ts'],
  'Create / edit form': ['app/pages/examples/orders/new.vue', 'app/pages/examples/orders/[id]/edit.vue', 'app/components/examples/OrderForm.vue', 'app/components/examples/UnsavedChangesModal.vue', 'app/composables/useCharacterCount.ts', 'app/utils/focusFirstError.ts'],
  'Invoice list': ['app/pages/examples/invoices/index.vue'],
  'Invoice form': ['app/pages/examples/invoices/new.vue', 'app/composables/useExampleInvoices.ts', 'app/components/DatePicker.vue'],
  'Invoice': ['app/pages/examples/invoices/[id].vue'],
  'Settings': ['app/pages/examples/settings.vue', 'app/pages/examples/settings/index.vue', 'app/pages/examples/settings/invoicing.vue', 'app/pages/examples/settings/members.vue', 'app/pages/examples/settings/notifications.vue', 'app/composables/useExampleSettings.ts'],
  'Import wizard': ['app/pages/examples/import.vue', 'app/composables/useExampleProductImport.ts', 'app/utils/csv.ts'],
  'Sign-in pages': ['app/pages/examples/auth/sign-in.vue', 'app/pages/examples/auth/forgot-password.vue', 'app/pages/examples/auth/reset-password.vue', 'app/layouts/auth.vue'],
  'Error pages': ['app/pages/examples/errors/[type].vue'],
  'Kitchen sink': ['app/pages/kitchen-sink.vue']
}

// The app shell and helpers every example uses.
const sharedFiles = ['app/layouts/dashboard.vue', 'app/components/examples/UserMenu.vue', 'app/composables/useExampleSearch.ts', 'app/composables/usePageCommands.ts', 'app/composables/useSingleKeyShortcuts.ts', 'app/composables/useExampleCurrency.ts', 'app/composables/useTheme.ts', 'app/composables/usePageSeo.ts', 'app/plugins/theme.client.ts', 'app/utils/format.ts', 'app/app.config.ts', 'app/assets/css/main.css']

// Packages the example sources import, other than Nuxt, Vue and Nuxt UI (with its own dependencies).
function examplePackages() {
  const builtIn = /^(vue|vue-router|#.*|~.*|@nuxt\/ui.*|@internationalized\/date)$/
  const names = new Set()
  for (const file of [...Object.values(exampleFiles).flat(), ...sharedFiles]) {
    for (const m of read(file).matchAll(/from '([^']+)'/g)) {
      if (builtIn.test(m[1])) continue
      names.add(m[1].startsWith('@') ? m[1].split('/').slice(0, 2).join('/') : m[1].split('/')[0])
    }
  }
  return [...names].sort()
}

function examplesIndex() {
  const page = read('app/pages/examples/index.vue')
  const cards = [...page.matchAll(/to: '([^']+)',\s*label: '([^']+)',\s*description: '([^']+)'/g)]
    .map(([, to, label, description]) => [null, label, to, description])
  const out = [
    '# Examples',
    'Working pages built with the guidelines. Each lists its source files, copied from the design system repository into `source/`. Read the files of the example closest to the task before building a similar page, and keep its patterns.',
    `Every example also uses the app shell and shared helpers: ${sharedFiles.map(f => `\`source/${f}\``).join(', ')}.`,
    `Besides Nuxt UI, the examples import: ${examplePackages().map(p => `\`${p}\``).join(', ')}. Sample data lives in the \`useExample*\` composables; replace it with the app's own data.`
  ]
  for (const [, label, to, description] of cards) {
    const files = exampleFiles[label]
    if (!files) continue
    out.push(`## ${label}\n\n${description}\n\nLive: ${to.startsWith('/') ? siteUrl + to : to}\n\n${files.map(f => `- \`source/${f}\``).join('\n')}`)
  }
  const missing = Object.keys(exampleFiles).filter(label => !cards.some(c => c[1] === label))
  if (missing.length) throw new Error(`Example cards not found on the examples page: ${missing.join(', ')}`)
  return out.join('\n\n') + '\n'
}

// ---- Setup files, from the Configuration page ----

function configLiteral(name) {
  const page = read('app/pages/config.vue')
  const m = page.match(new RegExp(`const ${name} = (?:computed\\(\\(\\) => )?\`([\\s\\S]*?)\`\\)?\\n`))
  if (!m) throw new Error(`Configuration snippet ${name} not found`)
  // The theme line only appears for a non-default theme; the setup skill explains it instead.
  return m[1].replace(/\$\{themeConfig\.value\}/g, '') + '\n'
}

// ---- Build ----

function write(dir, path, content) {
  const file = join(dir, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

function build(dir) {
  const pages = guidelinePages()
  const guidelineFiles = { 'overview.md': guidelinesOverview(pages) }
  for (const page of pages) guidelineFiles[`${page.slug}.md`] = guidelineMarkdown(page)

  for (const name of ['awecode-ui', 'awecode-setup', 'awecode-ui-review']) {
    write(dir, `${name}/SKILL.md`, read(`scripts/skills/${name}/SKILL.md`))
  }
  for (const [file, content] of Object.entries(guidelineFiles)) {
    write(dir, `awecode-ui/references/guidelines/${file}`, content)
    write(dir, `awecode-ui-review/references/guidelines/${file}`, content)
  }

  write(dir, 'awecode-ui/references/examples.md', examplesIndex())
  const sources = new Set([...Object.values(exampleFiles).flat(), ...sharedFiles])
  for (const file of sources) write(dir, `awecode-ui/references/source/${file}`, read(file))

  write(dir, 'awecode-setup/assets/nuxt/main.css', configLiteral('nuxtCss'))
  write(dir, 'awecode-setup/assets/nuxt/app.config.ts', configLiteral('nuxtAppConfig'))
  write(dir, 'awecode-setup/assets/nuxt/nuxt.config.ts', configLiteral('nuxtConfig'))
  write(dir, 'awecode-setup/assets/tailwind/main.css', configLiteral('tailwindThemeCss'))
}

function listFiles(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { recursive: true }).map(String).filter(f => statSync(join(dir, f)).isFile()).sort()
}

const target = join(root, 'skills')
if (process.argv.includes('--check')) {
  const temp = mkdtempSync(join(tmpdir(), 'skills-'))
  build(temp)
  const a = listFiles(temp)
  const b = listFiles(target)
  const stale = [...new Set([...a, ...b])].filter(f => !a.includes(f) || !b.includes(f) || readFileSync(join(temp, f), 'utf8') !== readFileSync(join(target, f), 'utf8'))
  rmSync(temp, { recursive: true })
  if (stale.length) {
    console.error(`skills/ is out of date. Run pnpm skills. Changed: ${stale.slice(0, 10).join(', ')}${stale.length > 10 ? ', …' : ''}`)
    process.exit(1)
  }
  console.log('skills/ is up to date.')
} else {
  rmSync(target, { recursive: true, force: true })
  build(target)
  console.log(`Wrote ${listFiles(target).length} files to ${relative(process.cwd(), target) || 'skills'}/.`)
}
