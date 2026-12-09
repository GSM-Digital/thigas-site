import { SitePage } from '@/components/SitePage'
import { getPageContent, getSettings } from '@/lib/content'
import { pageTitle } from '@/lib/site-title'
import { openGraph, twitterCard } from '@/lib/share'
export const dynamic = 'force-dynamic'
export async function generateMetadata() {
  const [page, settings] = await Promise.all([getPageContent('blog'), getSettings()])
  const title = pageTitle(page?.title, settings.siteName || '', 'blog')
  const description = page?.description || settings.defaultDescription || undefined
  const graph = openGraph(settings, { title, description, url: '/blog', image: page?.featuredImage })
  return { title, description, openGraph: graph, twitter: twitterCard(graph), alternates: { canonical: '/blog', languages: { 'pt-BR': '/blog' } } }
}
export default function Blog() { return <SitePage slug="blog" /> }
