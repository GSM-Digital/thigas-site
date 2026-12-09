import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { ArticleContent, Related } from '@/components/Blog/Article'
import { Interactions } from '@/components/Interactions'
import { HeaderScroll } from '@/components/HeaderScroll'
import { Template } from '@/components/Template'
import { chrome, getCMS, getPageContent, getPost, getPosts, getSettings, getSiteContent, templates, uploadURL } from '@/lib/content'
import { coverURL, plainText, toCard } from '@/lib/blog'
import { faqItems, faqPage } from '@/lib/faq'
import { pickRelated, revisedAt } from '@/lib/revised'
import { asset } from '@/lib/assets'
import { siteOrigin, jsonLd, structuredData, whatsappDigits } from '@/lib/seo'
import { openGraph, twitterCard } from '@/lib/share'
import { DEFAULT_SITE_NAME, pageTitle } from '@/lib/site-title'

export const dynamic = 'force-dynamic'
type Args = { params: Promise<{ slug: string }>; searchParams: Promise<{ previa?: string }> }

/** Com ?previa=1 e login no painel, mostra também o rascunho (botão "Prévia" do post). */
async function load({ params, searchParams }: Args) {
  const { slug } = await params
  const { previa } = await searchParams
  const user = previa ? (await (await getCMS()).auth({ headers: await headers() })).user : null
  return { post: await getPost(decodeURIComponent(slug), user), preview: Boolean(user) }
}

export async function generateMetadata(args: Args) {
  const [{ post, preview }, settings] = await Promise.all([load(args), getSettings()])
  if (!post) return { title: 'Post não encontrado' }
  const title = pageTitle(post.seoTitle || post.title, settings.siteName || '', 'post')
  const description = post.seoDescription || post.excerpt || plainText(post.content).replace(/\s+/g, ' ').trim().slice(0, 156) || settings.defaultDescription || undefined
  const url = `/blog/${post.slug}`
  const image = coverURL(post)
  const graph = { ...openGraph(settings, { title, description, url }), type: 'article' as const,
    ...(image ? { images: [image] } : {}), publishedTime: post.publishedAt, modifiedTime: revisedAt(post), authors: post.authorName ? [post.authorName] : undefined }
  return {
    title, description, alternates: { canonical: url },
    ...(preview ? { robots: { index: false, follow: false } } : {}),
    openGraph: graph, twitter: twitterCard(graph),
  }
}

export default async function BlogPost(args: Args) {
  const { post, preview } = await load(args)
  const template = templates.find((item) => item.slug === 'post')
  if (!post || !template) notFound()
  const [page, site, settings, posts] = await Promise.all([getPageContent('post'), getSiteContent(), getSettings(), getPosts()])
  if (!page) notFound()
  // Complementa os links do texto: até 3 outros posts, mesma categoria primeiro.
  const related = pickRelated(posts, post).map(toCard)
  const logoURL = uploadURL(settings.logo)
  const logo = logoURL ? { url: logoURL, alt: settings.siteName?.trim() || DEFAULT_SITE_NAME } : undefined
  const origin = siteOrigin()
  const cover = coverURL(post)
  const url = `/blog/${encodeURIComponent(post.slug)}`
  const description = post.seoDescription || post.excerpt || plainText(post.content).replace(/\s+/g, ' ').trim().slice(0, 156) || undefined
  const category = typeof post.category === 'object' && post.category ? post.category.name : undefined
  const graph = structuredData({
    siteName: settings.siteName, logo: logoURL, whatsapp: whatsappDigits(site), page: {
      path: url, name: post.title, description, image: cover, published: post.publishedAt, modified: revisedAt(post),
      crumbs: [{ name: 'Blog', path: '/blog' }, { name: post.title, path: url }],
    },
  })
  graph['@graph'].push({
    '@type': 'BlogPosting', '@id': `${origin}${url}#article`, headline: post.title, description, inLanguage: 'pt-BR',
    image: cover ? new URL(cover, origin).href : undefined, datePublished: post.publishedAt, dateModified: revisedAt(post),
    author: { '@type': 'Person', name: post.authorName || 'Thiago Barreto', ...(!post.authorName || post.authorName === 'Thiago Barreto' ? { '@id': `${origin}/#thiago-barreto` } : {}) },
    publisher: { '@id': `${origin}/#organization` }, mainEntityOfPage: { '@id': `${origin}${url}#webpage` }, isPartOf: { '@id': `${origin}/blog#webpage` },
    ...(category ? { articleSection: category, keywords: category } : {}), wordCount: plainText(post.content).split(/\s+/).filter(Boolean).length,
  })
  const faq = faqPage(faqItems(post.faq), `${origin}${url}#faq`)
  if (faq) graph['@graph'].push(faq)
  return <>
    <link rel="stylesheet" href={asset('/css/editorial.css')} precedence="default" />
    <Template nodes={chrome.header} content={site} offHome current="/blog" anchors={{ '#blog': '/blog' }} logo={logo} />
    {preview && post._status !== 'published' && <div className="blog-preview-bar">Prévia do rascunho: este post ainda não está publicado.</div>}
    <Template nodes={template.body} content={page} slots={{ article: <ArticleContent post={post} />, related: related.length ? <Related posts={related} /> : null }} emptySlots={related.length ? [] : ['related']} />
    <Template nodes={chrome.footer} content={site} offHome anchors={{ '#blog': '/blog' }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
    <HeaderScroll />
    <Interactions kind="article" />
  </>
}
