export const siteName = 'Awecode Design System'

// A page's title and description, plus the share preview copies (og:title, og:description),
// so the link preview always matches the page. The title template adds the site name to the title.
export function usePageSeo(meta: { title: MaybeRefOrGetter<string>, description: string }) {
  useSeoMeta({
    title: meta.title,
    description: meta.description,
    ogTitle: () => `${toValue(meta.title)} | ${siteName}`,
    ogDescription: meta.description
  })
}
