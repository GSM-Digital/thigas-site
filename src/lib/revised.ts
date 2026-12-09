/**
 * Janela da publicação inicial. O seed, o SEO automático e as capas gravam várias versões em segundos;
 * isso não é uma atualização do texto. Uma edição feita depois (no painel) conta.
 */
export const REVISION_BURST_MS = 10 * 60 * 1000

/** Mesma leitura de `plainText` em blog.ts, copiada aqui para este arquivo não depender de outro módulo. */
function plainText(content: unknown): string {
  if (!content || typeof content !== 'object') return ''
  const node = content as { text?: string; root?: unknown; children?: unknown[] }
  if (typeof node.text === 'string') return node.text
  if (node.root) return plainText(node.root)
  return (node.children || []).map(plainText).join(' ')
}

type Editorial = { title?: string | null; excerpt?: string | null; content?: unknown; faq?: { question?: string | null; answer?: string | null }[] | null }

/** Links do editor, na ordem: um link interno muda o artigo mesmo quando o texto visível continua igual. */
function links(content: unknown): string[] {
  const found: string[] = []
  const visit = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) { node.forEach(visit); return }
    const item = node as { type?: string; fields?: { url?: string; doc?: { relationTo?: string; value?: unknown } }; children?: unknown[]; root?: unknown }
    if (item.type === 'link') {
      const value = item.fields?.doc?.value
      const slug = value && typeof value === 'object' && 'slug' in value ? String((value as { slug?: unknown }).slug || '') : typeof value === 'number' || typeof value === 'string' ? String(value) : ''
      found.push(`${item.fields?.doc?.relationTo || ''}|${slug}|${item.fields?.url || ''}`)
    }
    if (item.root) visit(item.root)
    if (Array.isArray(item.children)) item.children.forEach(visit)
  }
  visit(content)
  return found
}

/** O que conta como alteração do artigo: título, resumo, texto e links. Capa, SEO e o updatedAt do banco ficam de fora. */
export function editorialKey(doc?: Editorial | null) {
  return JSON.stringify({
    title: doc?.title || '',
    excerpt: doc?.excerpt || '',
    text: plainText(doc?.content).replace(/\s+/g, ' ').trim(),
    links: links(doc?.content),
    faq: (doc?.faq || []).map((item) => ({ question: item.question?.trim() || '', answer: item.answer?.trim() || '' })),
  })
}

/**
 * Data da última alteração de verdade. Sem edição depois da publicação, fica a data de publicação
 * (não o instante em que o banco foi semeado). Cada versão posterior com texto ou link diferente avança a data.
 */
export function revisionDate(publishedAt: string | null | undefined, versions: { at: string; key: string }[]) {
  const sorted = [...versions].filter((version) => !Number.isNaN(new Date(version.at).getTime())).sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
  let date = publishedAt || undefined
  let previous: string | undefined
  let firstAt: number | undefined
  for (const version of sorted) {
    const at = new Date(version.at).getTime()
    if (previous === undefined) {
      previous = version.key
      firstAt = at
      if (!date) date = version.at
      continue
    }
    if (version.key !== previous && firstAt !== undefined && at - firstAt >= REVISION_BURST_MS) date = version.at
    previous = version.key
  }
  return date
}

/** Data que o Google e o sitemap devem usar. Nunca o updatedAt cru: ele muda em tarefas automáticas. */
export const revisedAt = (post: { dateModified?: string | null; publishedAt?: string | null }) => post.dateModified || post.publishedAt || undefined

const calendarDay = (value: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value))

/** Mesmo dia no fuso de Brasília: "Atualizado em" só aparece quando o dia mudou. */
export function sameDay(a?: string | null, b?: string | null) {
  if (!a || !b) return false
  return calendarDay(a) === calendarDay(b)
}

/**
 * Páginas estáticas: a data do próprio documento. A inicial e o blog também mostram posts,
 * então acompanham o post revisado mais recentemente quando ele é mais novo que a página.
 */
export function pageLastModified(slug: string, updatedAt: string, latestPost?: Date) {
  const own = new Date(updatedAt)
  if ((slug === 'index' || slug === 'blog') && latestPost && latestPost > own) return latestPost
  return own
}

const categoryId = (value: number | { id: number } | null | undefined) => typeof value === 'object' && value ? value.id : value

/** Outros posts para o fim do artigo: mesma categoria primeiro, depois os mais recentes, no máximo três. */
export function pickRelated<T extends { id: number; category?: number | { id: number } | null }>(posts: T[], current: { id: number; category?: number | { id: number } | null }, limit = 3) {
  const currentCategory = categoryId(current.category)
  return posts.filter((item) => item.id !== current.id)
    .sort((a, b) => Number(categoryId(b.category) === currentCategory) - Number(categoryId(a.category) === currentCategory))
    .slice(0, limit)
}
