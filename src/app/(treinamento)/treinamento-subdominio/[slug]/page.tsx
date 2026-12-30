import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GuiaTreinamento } from '@/components/Treinamento'
import { getTreinamento } from '@/lib/treinamentos'
import { getNonce } from '@/lib/nonce'

type Props = { params: Promise<{ slug: string }> }

const NAO_INDEXAR = { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const treinamento = getTreinamento((await params).slug)
  return {
    title: treinamento?.tituloPagina || 'Página não encontrada',
    description: treinamento?.instrucao,
    robots: NAO_INDEXAR,
    icons: { icon: [{ url: '/img/favicon-32.png', sizes: '32x32', type: 'image/png' }], apple: '/img/apple-touch-icon.png' },
  }
}

/** Só é alcançada por treinamento.<domínio>/<slug> (src/proxy.ts); no domínio principal esta rota responde 404. */
export default async function Page({ params }: Props) {
  const treinamento = getTreinamento((await params).slug)
  if (!treinamento) notFound()
  return <GuiaTreinamento treinamento={treinamento} nonce={await getNonce()} />
}
