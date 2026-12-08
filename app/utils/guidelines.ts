// The guideline pages, in reading order. Each lists the files in components/guidelines that make it up.
export const guidelinePages = [
  { slug: 'foundations', title: 'Foundations', icon: 'i-lucide-palette', sections: ['core', 'layout'], description: 'Color, typography, spacing, layers, widths, the app shell, radii and surfaces.' },
  { slug: 'writing', title: 'Writing and formatting', icon: 'i-lucide-type', sections: ['formatting', 'naming'], description: 'Dates, money, capitalization, plurals, codes and IDs, writing, and the brand name.' },
  { slug: 'interaction', title: 'Interaction', icon: 'i-lucide-mouse-pointer-click', sections: ['interaction'], description: 'Density, color restraint, status, motion, keyboard shortcuts, and menus.' },
  { slug: 'components', title: 'Components and patterns', icon: 'i-lucide-layout-template', sections: ['buttons', 'patterns'], description: 'Buttons, modals, tables, filters, and forms.' },
  { slug: 'feedback', title: 'Feedback and data', icon: 'i-lucide-bell', sections: ['feedback', 'data'], description: 'Toasts, alerts, empty states, error pages, loading, and bulk actions.' },
  { slug: 'accessibility', title: 'Accessibility', icon: 'i-lucide-accessibility', sections: ['accessibility'], description: 'Contrast, color, icons, alt text, focus, and announcements.' },
  { slug: 'technology', title: 'Technology', icon: 'i-lucide-blocks', sections: ['technology'], description: 'The libraries and icon sets we build with.' }
] as const

export type GuidelinePage = typeof guidelinePages[number]

// The anchor for a heading, such as "Date & time formats" -> "date-and-time-formats".
export function guidelineId(title: string) {
  return title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export interface GuidelineTocLink { id: string, text: string, depth: number, children?: GuidelineTocLink[] }

// "On this page" links, read from the headings in the page's guideline files. Server only, so the
// sources stay out of the browser bundle; the result reaches the browser in the payload.
export function readGuidelineToc(page: GuidelinePage): GuidelineTocLink[] {
  if (!import.meta.server) return []
  const sources = import.meta.glob('../components/guidelines/*.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
  const links: GuidelineTocLink[] = []
  for (const section of page.sections) {
    const source = sources[`../components/guidelines/${section}.vue`] ?? ''
    for (const [, tag, attrs] of source.matchAll(/<Guidelines(Heading|Rule)\b([^>]*)>/g)) {
      const text = attrs!.match(/\btitle="([^"]*)"/)?.[1]
      if (!text) continue
      const level = attrs!.match(/:level="(\d)"/)?.[1]
      const depth = level ? Number(level) : tag === 'Rule' ? 3 : 2
      const link = { id: guidelineId(text), text, depth }
      const parent = links.at(-1)
      if (depth === 3 && parent?.depth === 2) (parent.children ??= []).push(link)
      else links.push(link)
    }
  }
  return links
}
