import type { CollectionBeforeChangeHook, Payload } from 'payload'
import { editorialKey, revisionDate } from '../lib/revised'

/** Não deixa capa, SEO automático ou o preenchimento inicial avançarem a data de atualização. */
export const skipDateModified = { skipDateModified: true }

/**
 * Na criação, a data de atualização nasce igual à de publicação.
 * Numa edição do título, do resumo, do texto ou de um link, passa a ser agora.
 */
export const touchDateModified: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  if (!data || req.context?.skipDateModified) return data
  if (operation === 'create') {
    if (!data.dateModified) data.dateModified = data.publishedAt || new Date().toISOString()
    return data
  }
  if (operation === 'update' && originalDoc) {
    const next = {
      title: data.title !== undefined ? data.title : originalDoc.title,
      excerpt: data.excerpt !== undefined ? data.excerpt : originalDoc.excerpt,
      content: data.content !== undefined ? data.content : originalDoc.content,
      faq: data.faq !== undefined ? data.faq : originalDoc.faq,
    }
    if (editorialKey(next) !== editorialKey(originalDoc)) data.dateModified = new Date().toISOString()
  }
  return data
}

/** Preenche `dateModified` dos posts que ainda não têm, a partir do histórico de versões. Roda uma vez por post. */
export async function backfillRevisionDates(payload: Payload) {
  const posts = await payload.find({ collection: 'posts', depth: 0, limit: 500, pagination: false, overrideAccess: true })
  let filled = 0
  for (const post of posts.docs) {
    if (post.dateModified) continue
    const versions = await payload.findVersions({
      collection: 'posts', depth: 0, limit: 100, pagination: false, sort: 'createdAt', overrideAccess: true,
      where: { parent: { equals: post.id } },
    })
    const date = revisionDate(post.publishedAt, versions.docs.map((doc) => ({ at: doc.createdAt, key: editorialKey(doc.version) })))
    if (!date) continue
    // Grava direto na coluna: um rascunho sem texto reprova a validação do painel e derrubava o build.
    await payload.db.updateOne({ collection: 'posts', id: post.id, data: { dateModified: date }, returning: false })
    filled += 1
  }
  if (filled) payload.logger.info(`Data de atualização preenchida em ${filled} posts, a partir do histórico.`)
}
