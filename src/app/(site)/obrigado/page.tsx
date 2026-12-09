import { chrome, getSettings, getSiteContent, uploadURL } from '@/lib/content'
import { HeaderScroll } from '@/components/HeaderScroll'
import { Interactions } from '@/components/Interactions'
import { Template } from '@/components/Template'
import { openGraph, twitterCard } from '@/lib/share'
import { DEFAULT_SITE_NAME, pageTitle } from '@/lib/site-title'

export const dynamic = 'force-dynamic'

/** Quem chega em /obrigado ou /obrigado/ (o Next tira a barra) encontra uma página, não um 404. */
export async function generateMetadata() {
  const settings = await getSettings()
  const title = pageTitle('Obrigado', settings.siteName || '', 'obrigado')
  const description = 'A conversa segue no WhatsApp.'
  const graph = openGraph(settings, { title, description, url: '/obrigado' })
  return {
    title, description, robots: { index: false, follow: false },
    alternates: { canonical: '/obrigado' },
    openGraph: graph, twitter: twitterCard(graph),
  }
}

export default async function Obrigado() {
  const [site, settings] = await Promise.all([getSiteContent(), getSettings()])
  const logoURL = uploadURL(settings.logo)
  const logo = logoURL ? { url: logoURL, alt: settings.siteName?.trim() || DEFAULT_SITE_NAME } : undefined
  return <>
    <Template nodes={chrome.header} content={site} offHome logo={logo} anchors={{ '#blog': '/blog' }} />
    <main id="conteudo" className="wrap" tabIndex={-1} style={{ paddingBlock: '6rem' }}>
      <h1>Obrigado</h1>
      <p>Se a conversa no WhatsApp não abriu, volte ao contato.</p>
      <p><a className="text-link" href="/#contato">Voltar ao contato</a></p>
    </main>
    <Template nodes={chrome.footer} content={site} offHome anchors={{ '#blog': '/blog' }} />
    <HeaderScroll />
    <Interactions kind="editorial" />
  </>
}
