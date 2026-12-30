import prototype from '../generated/prototype.json'
import legacy from '../generated/legacy-copy.json'
import preview from '../generated/preview-copy.json'
import type { Content } from './types'

type PageDoc = Content & { title?: string; description?: string; slug?: string }
type LegacyPage = { title: string; description: string; copy: Record<string, string>; links: Record<string, string> }

const pages = prototype.pages as { slug: string; title: string; description: string; content: Content }[]
const legacyPages = legacy.pages as Record<string, LegacyPage>
const legacySite = legacy.site as { copy: Record<string, string>; links: Record<string, string> }
/** Textos da prévia antes da repaginada da home: também contam como texto anterior, não como edição. */
const previewPages = preview.pages as Record<string, { copy: Record<string, string>; links: Record<string, string> }>

const OLD_SEO: Record<string, { title: string[]; description: string[] }> = {
  index: {
    title: ['Criação de sites e landing pages B2B', 'Criação de sites e landing pages para empresas', 'Desenvolvimento web para empresas'],
    description: [
      'Criação de sites institucionais, e-commerce e landing pages para empresas B2B, com SEO, AEO e GEO e preparados para tráfego pago.',
      'Criação de sites institucionais, e-commerce e landing pages para empresas B2B, com SEO, AEO e GEO, preparados para tráfego pago. Rápidos e sob medida com IA.',
      'Sites institucionais, e-commerce, landing pages e plataformas sob medida com IA para empresas B2B. Rápidos, acessíveis e prontos para crescer.',
    ],
  },
  blog: {
    title: ['Ideias para sites e estratégia digital', 'Blog de SEO, sites e estratégia digital'],
    description: [
      'Ideias para sites que vendem: artigos sobre SEO, AEO, GEO, criação de sites, landing pages e tráfego pago para empresas crescerem na internet.',
      'Artigos sobre SEO, AEO, GEO, criação de sites, landing pages e tráfego pago para empresas que querem vender mais na internet.',
      'Artigos sobre estratégia, design e tecnologia para sites que fazem sentido.',
    ],
  },
}

const NEW_SEO: Record<string, { title: string; description: string }> = {
  index: {
    title: 'IA e Negócios',
    description: 'IA para cortar custos e gerar caixa. Diagnóstico e projetos de agentes de WhatsApp, agentes internos e sistemas de gestão.',
  },
  blog: {
    title: 'IA e negócios para empresas',
    description: 'Conteúdo sobre operação, custos, caixa e inteligência artificial para quem dirige uma empresa. Ideias práticas de IA e negócios.',
  },
}

function overlayList<T extends { key: string }>(saved: T[] | undefined, next: T[] | undefined, previous: Record<string, string>[], field: keyof T) {
  const current = new Map((saved || []).map((entry) => [entry.key, entry]))
  return (next || []).map((entry) => {
    const old = current.get(entry.key)
    if (!old) return entry
    const before = previous.map((map) => map[entry.key]).filter((value) => value !== undefined)
    const value = String(old[field] ?? '')
    if (!before.length || before.includes(value) || value === String(entry[field] ?? '')) return { ...old, ...entry }
    return old
  })
}

/** Mostra o posicionamento novo quando o banco ainda tem o texto anterior. Edição feita no painel permanece. */
export function applyRebrand<T extends PageDoc>(slug: string, doc: T | undefined): T | undefined {
  if (!doc) return doc
  const layout = pages.find((page) => page.slug === slug)
  const previous = legacyPages[slug]
  if (!layout || !previous) return doc
  const seo = NEW_SEO[slug]
  const oldSeo = OLD_SEO[slug]
  const title = seo && (oldSeo?.title.includes(doc.title || '') || doc.title === previous.title || !doc.title) ? seo.title : doc.title
  const description = seo && (oldSeo?.description.includes(doc.description || '') || doc.description === previous.description || !doc.description) ? seo.description : doc.description
  return {
    ...doc,
    title,
    description,
    copy: overlayList(doc.copy, layout.content.copy, [previous.copy, previewPages[slug]?.copy || {}], 'value'),
    links: overlayList(doc.links, layout.content.links, [previous.links, previewPages[slug]?.links || {}], 'href'),
    images: doc.images?.length ? doc.images : layout.content.images,
  }
}

export function applySiteRebrand<T extends Content>(doc: T): T {
  const layout = (prototype.site as { content: Content }).content
  return {
    ...doc,
    copy: overlayList(doc.copy, layout.copy, [legacySite.copy], 'value'),
    links: overlayList(doc.links, layout.links, [legacySite.links], 'href'),
  }
}

export function applySettingsRebrand<T extends { defaultDescription?: string | null }>(settings: T): T {
  const previous = OLD_SEO.index.description
  if (!settings.defaultDescription || previous.includes(settings.defaultDescription)) {
    return { ...settings, defaultDescription: NEW_SEO.index.description }
  }
  return settings
}
