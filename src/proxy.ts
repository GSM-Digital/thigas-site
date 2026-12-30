import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { ADMIN_ROUTE } from './lib/routes'
import { buildCSP, cspHeaderName } from './lib/csp'
import { slugTreinamento, isRotaInternaTreinamento, isTreinamentoHost, PAGINA_404_TREINAMENTO } from './lib/treinamentos/rota'
import { TREINAMENTO_SLUGS } from './lib/treinamentos'

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname

  // treinamento.<domínio>: só os guias existem (src/lib/treinamentos); o resto é um 404 simples, sem nada do site.
  // A troca para a rota interna é um rewrite com `has: host` em next.config.mjs (um rewrite aqui viraria proxy externo).
  const treinamento = isTreinamentoHost(request.headers.get('host'))
  if (treinamento && !slugTreinamento(path, TREINAMENTO_SLUGS)) {
    return new NextResponse(PAGINA_404_TREINAMENTO, {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' },
    })
  }
  const naoIndexar = treinamento || isRotaInternaTreinamento(path)

  const internal = path.startsWith(ADMIN_ROUTE) || path.startsWith('/api/')

  // O painel do Payload injeta scripts próprios: só o site público recebe a CSP com nonce.
  let response: NextResponse
  if (internal) {
    response = NextResponse.next()
  } else {
    const nonce = btoa(crypto.randomUUID())
    const csp = buildCSP(nonce)
    const headers = new Headers(request.headers)
    // O Next lê a CSP da requisição para pôr o nonce nos próprios scripts; as páginas leem x-nonce (src/lib/nonce.ts).
    headers.set('x-nonce', nonce)
    headers.set(cspHeaderName(), csp)
    response = NextResponse.next({ request: { headers } })
    response.headers.set(cspHeaderName(), csp)
  }

  if (process.env.SITE_ENV !== 'production' || internal || naoIndexar) response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}
export const config = { matcher: ['/((?!_next/static|_next/image|css/|js/|img/|fonts/|sims/).*)'] }
