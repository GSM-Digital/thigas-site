import { SitePage } from '@/components/SitePage'
import { getPageContent, getSettings } from '@/lib/content'
import { pageTitle } from '@/lib/site-title'
import { openGraph, twitterCard } from '@/lib/share'
export const dynamic = 'force-dynamic'
export async function generateMetadata() {
  const [page, settings] = await Promise.all([getPageContent('index'), getSettings()])
  const title = pageTitle(page?.title, settings.siteName || '', 'index')
  const description = page?.description || settings.defaultDescription || undefined
  const graph = openGraph(settings, { title, description, url: '/', image: page?.featuredImage })
  return { title, description, openGraph: graph, twitter: twitterCard(graph), alternates: { canonical: '/', languages: { 'pt-BR': '/' } } }
}
export default function Home() { return <SitePage slug="index" /> }
