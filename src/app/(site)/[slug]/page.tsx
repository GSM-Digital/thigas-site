import { redirect } from 'next/navigation'
import { SitePage } from '@/components/SitePage'
import { getPageContent, getSettings } from '@/lib/content'
import { pageTitle } from '@/lib/site-title'
import { openGraph, twitterCard } from '@/lib/share'
export const dynamic = 'force-dynamic'
type Args = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Args) {
  const { slug } = await params
  const [page, settings] = await Promise.all([getPageContent(slug), getSettings()])
  if (!page) return { title: pageTitle('Página não encontrada', settings.siteName || '', slug), robots: { index: false, follow: false } }
  const title = pageTitle(page?.title, settings.siteName || '', slug)
  const description = page?.description || settings.defaultDescription || undefined
  const graph = openGraph(settings, { title, description, url: `/${slug}`, image: page?.featuredImage })
  return { title, description, openGraph: graph, twitter: twitterCard(graph), alternates: { canonical: `/${slug}`, languages: { 'pt-BR': `/${slug}` } } }
}
export default async function Page({ params }: Args) {
  const { slug } = await params
  // `post` é só o modelo dos artigos (cada post tem seu endereço em /blog/…) e `index` é a página inicial.
  if (slug === 'post') redirect('/blog')
  if (slug === 'index') redirect('/')
  return <SitePage slug={slug} />
}
