// Pages with a fixed address. Record pages such as an order or invoice are left out:
// they are sample data, and the lists that link to them are listed here.
const paths = [
  '/',
  '/guidelines',
  '/guidelines/foundations',
  '/guidelines/writing',
  '/guidelines/interaction',
  '/guidelines/components',
  '/guidelines/feedback',
  '/guidelines/accessibility',
  '/guidelines/technology',
  '/skills',
  '/config',
  '/kitchen-sink',
  '/examples',
  '/examples/overview',
  '/examples/orders',
  '/examples/orders/new',
  '/examples/invoices',
  '/examples/invoices/new',
  '/examples/import',
  '/examples/settings',
  '/examples/settings/invoicing',
  '/examples/settings/members',
  '/examples/settings/notifications',
  '/examples/auth/sign-in',
  '/examples/auth/forgot-password',
  '/examples/auth/reset-password',
  '/examples/errors/404'
]

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const urls = paths.map(path => `  <url><loc>${config.public.siteUrl}${config.app.baseURL}${path.slice(1)}</loc></url>`)
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
})
