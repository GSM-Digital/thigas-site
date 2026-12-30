import { asset } from '@/lib/assets'
// Mesmos cantos contínuos G2 do resto do site (gerado por scripts/build-corners.mjs).
import '@/components/Document/corners.css'

/** Rotas que não existem. O layout raiz não cobre todos os grupos, então a página traz o documento inteiro. */
export default function NotFound() {
  return <html lang="pt-BR">
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Página não encontrada | Thiago Barreto</title>
      <link rel="stylesheet" href={asset('/css/styles.css')} />
    </head>
    <body>
      <main id="conteudo" className="wrap" tabIndex={-1} style={{ paddingBlock: '6rem' }}>
        <h1>Página não encontrada</h1>
        <p>Esse endereço não existe neste site.</p>
        <p><a className="text-link" href="/">Voltar ao início</a></p>
      </main>
    </body>
  </html>
}
