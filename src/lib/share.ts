import type { Metadata } from 'next'
import { uploadURL, type Settings, type Upload } from './content'
import { DEFAULT_SITE_NAME } from './site-title'

/**
 * O Next substitui o `openGraph` do layout pelo da página em vez de mesclar,
 * então nome do site e imagem de compartilhamento entram aqui em todas.
 */
export function openGraph(settings: Settings, page: { title?: string; description?: string; url?: string; image?: Upload } = {}): Metadata['openGraph'] {
  // A imagem de destaque da página vem antes da imagem padrão do site.
  const { image: featured, ...rest } = page
  const image = uploadURL(featured) || uploadURL(settings.shareImage)
  return {
    siteName: settings.siteName?.trim() || DEFAULT_SITE_NAME, locale: 'pt_BR', type: 'website',
    ...rest, ...(image ? { images: [image] } : {}),
  }
}

/** O cartão do Twitter não herda a imagem do Open Graph sozinho. Usa a mesma foto. */
export function twitterCard(graph: Metadata['openGraph']): Metadata['twitter'] {
  const title = graph && 'title' in graph ? graph.title : undefined
  const description = graph && 'description' in graph ? graph.description : undefined
  const images = graph && 'images' in graph ? graph.images : undefined
  return { card: 'summary_large_image', ...(title ? { title } : {}), ...(description ? { description } : {}), ...(images ? { images } : {}) }
}
