/**
 * Captura progressiva do formulário de contato (#ct-form, public/js/main.js).
 *
 * O navegador manda o que já foi preenchido (basta o nome) e o servidor repassa para o Apps Script ligado à planilha
 * "Funil de Prospecção - Sites PJ - Thiago Barreto", que grava na aba "Leads parciais". O `id` do lead faz o Apps Script
 * atualizar sempre a mesma linha: status "parcial" enquanto a pessoa digita e "completo" quando ela envia.
 *
 * Variáveis na Vercel:
 * - LEADS_SHEET_WEBHOOK_URL: URL do App da Web do Apps Script (termina em /exec). Sem ela a rota responde 503 e o site
 *   segue funcionando como antes (o WhatsApp não depende desta rota).
 * - LEADS_SHEET_WEBHOOK_SECRET: segredo conferido pelo Apps Script, para ninguém gravar na planilha direto pela URL.
 *
 * A rota fica fora do catch-all do Payload (`(payload)/api/[...slug]`): no App Router o segmento estático tem prioridade.
 */

export const dynamic = 'force-dynamic'

const LIMITS = { nome: 120, telefone: 40, empresa: 120, tipo: 60, origem: 60, resumo: 2000 } as const
type Field = keyof typeof LIMITS
const STATUS = new Set(['parcial', 'completo'])
const ID = /^[A-Za-z0-9-]{8,64}$/

function clean(value: unknown, max: number) {
  return typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max) : ''
}

/** Só aceita chamadas do próprio site (mesmo host), para a rota não virar porta aberta para a planilha. */
function sameSite(request: Request) {
  const origin = request.headers.get('origin') || request.headers.get('referer')
  if (!origin) return false
  try {
    const from = new URL(origin).host
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host
    if (from === host) return true
    const server = process.env.SERVER_URL ? new URL(process.env.SERVER_URL).host : ''
    return Boolean(server) && from === server
  } catch {
    return false
  }
}

const json = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } })

export async function POST(request: Request) {
  if (!sameSite(request)) return json({ ok: false, error: 'origem' }, 403)

  // fetch manda application/json; sendBeacon pode chegar como text/plain. Os dois são JSON no corpo.
  let data: Record<string, unknown>
  try {
    const raw = await request.text()
    if (raw.length > 8000) return json({ ok: false, error: 'tamanho' }, 413)
    data = JSON.parse(raw)
  } catch {
    return json({ ok: false, error: 'json' }, 400)
  }
  if (!data || typeof data !== 'object') return json({ ok: false, error: 'json' }, 400)

  const id = clean(data.id, 64)
  const status = clean(data.status, 10) || 'parcial'
  const lead = Object.fromEntries((Object.keys(LIMITS) as Field[]).map((k) => [k, clean(data[k], LIMITS[k])])) as Record<Field, string>
  if (!ID.test(id) || !STATUS.has(status) || lead.nome.length < 2) return json({ ok: false, error: 'dados' }, 400)

  const url = process.env.LEADS_SHEET_WEBHOOK_URL
  if (!url) return json({ ok: false, error: 'planilha não configurada' }, 503)

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: process.env.LEADS_SHEET_WEBHOOK_SECRET || '', id, status, ...lead }),
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
      cache: 'no-store',
    })
    const text = await res.text()
    let reply: { ok?: boolean; row?: number; error?: string } = {}
    try {
      reply = JSON.parse(text)
    } catch {
      /* Apps Script devolveu HTML (erro de implantação ou de permissão) */
    }
    if (!res.ok || !reply.ok) {
      console.error('leads-parciais: a planilha recusou o registro', res.status, reply.error || text.slice(0, 200))
      return json({ ok: false, error: 'planilha' }, 502)
    }
    return json({ ok: true, status })
  } catch (error) {
    console.error('leads-parciais: falha ao falar com a planilha', error)
    return json({ ok: false, error: 'planilha' }, 502)
  }
}
