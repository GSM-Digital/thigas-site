import type { ReactNode } from 'react'
import type { Viewport } from 'next'
import './treinamento.css'

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#000217' }

/**
 * Documento dos guias de treinamento (treinamento.<domínio>, veja src/proxy.ts). Layout raiz próprio: sem cabeçalho,
 * rodapé, WhatsApp, cookies ou medição do site. A fonte Figtree (a da apresentação) vai embutida no CSS desta área.
 */
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR">
    <body className="tr-guia">{children}</body>
  </html>
}
