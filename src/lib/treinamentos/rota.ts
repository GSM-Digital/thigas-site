/**
 * Roteamento por host dos guias de treinamento. Sem imports para poder rodar no proxy e nos testes (node --test).
 *
 * treinamento.<domínio>/<slug> é reescrito para a rota interna TREINAMENTO_ROUTE/<slug> (rewrites de next.config.mjs). No
 * subdomínio, qualquer outro caminho (inclusive a raiz) é 404 (src/proxy.ts). No domínio principal, a rota interna é 404
 * como qualquer endereço inexistente.
 */

/** Rota interna das páginas de treinamento (src/app/(treinamento)/treinamento-subdominio/[slug]). Só o subdomínio chega aqui. */
export const TREINAMENTO_ROUTE = '/treinamento-subdominio'

/** Mesma regra do `has: host` em next.config.mjs. Hosts como treinamento.thbarreto.com.br (e treinamento.localhost para testar). Porta e maiúsculas não importam. */
export function isTreinamentoHost(host: string | null | undefined) {
  return /^treinamento\./.test((host || '').trim().toLowerCase())
}

export const isRotaInternaTreinamento = (path: string) => path === TREINAMENTO_ROUTE || path.startsWith(`${TREINAMENTO_ROUTE}/`)

/** Slug do treinamento pedido no subdomínio, ou `null` quando o caminho não é um treinamento (404). */
export function slugTreinamento(path: string, slugs: readonly string[]) {
  const slug = path.replace(/^\/+|\/+$/g, '')
  return slugs.includes(slug) ? slug : null
}

/** Resposta curta para o que não existe no subdomínio: não carrega nada do site principal. */
export const PAGINA_404_TREINAMENTO = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Página não encontrada</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#000217;color:#fff;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px}h1{font-size:22px;margin:0 0 6px}p{margin:0;color:#b8c7e0}</style></head><body><main><h1>Página não encontrada</h1><p>Confira o endereço do QR code do treinamento.</p></main></body></html>`
