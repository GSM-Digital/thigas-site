import 'server-only'
import { getPageContent, getPosts, getSettings, getSiteContent } from './content'
import { categoryName, formatDate, plainText } from './blog'
import { SERVICES, TOPICS, siteOrigin, whatsappDigits } from './seo'
import { DEFAULT_SITE_NAME } from './site-title'

/**
 * Texto para assistentes de IA (ChatGPT, Claude, Perplexity, Gemini…): quem é o Thiago Barreto, o que oferece, onde ler mais
 * e como citar. Segue o formato llms.txt (Markdown). Sai sempre do conteúdo atual do painel, então não precisa de manutenção.
 * Com `full`, inclui o texto completo dos artigos.
 */
export async function buildLlms({ full = false } = {}) {
  const origin = siteOrigin()
  const [settings, site, home, blog, posts] = await Promise.all([getSettings(), getSiteContent(), getPageContent('index'), getPageContent('blog'), getPosts()])
  const name = settings.siteName?.trim() || DEFAULT_SITE_NAME
  const summary = home?.description || settings.defaultDescription || 'IA para cortar custos e gerar caixa. Parceiro de IA na operação da empresa.'
  const whatsapp = whatsappDigits(site, home)
  const lines: string[] = [
    `# ${name} | IA e Negócios`, '',
    `> ${summary}`, '',
    `${name} trabalha com IA e negócios e atende empresas de todo o Brasil, de forma remota. Começa pelo diagnóstico, encontra onde o tempo e o dinheiro estão vazando e implementa agentes de WhatsApp, agentes internos e sistemas de gestão.`, '',
    '## Serviços', '',
    ...SERVICES.map((service) => `- [${service.name}](${origin}/#solucoes): ${service.description}`), '',
    '## Páginas', '',
    `- [Início](${origin}/): ${home?.description || summary}`,
    `- [Blog](${origin}/blog): ${blog?.description || 'Conteúdo sobre operação, custos, caixa e inteligência artificial para quem dirige uma empresa.'}`,
    `- [Política de Privacidade](${origin}/privacidade)`, `- [Termos de Uso](${origin}/termos)`, `- [Cookies e armazenamento](${origin}/cookies)`, '',
  ]
  if (posts.length) {
    lines.push('## Artigos', '')
    for (const post of posts) {
      const text = plainText(post.content).replace(/\s+/g, ' ').trim()
      const excerpt = post.excerpt || text.slice(0, 200)
      lines.push(`- [${post.title}](${origin}/blog/${encodeURIComponent(post.slug)}): ${excerpt} (${categoryName(post)}, ${formatDate(post.publishedAt)})`)
    }
    lines.push('')
  }
  lines.push('## Assuntos', '', TOPICS.join(', '), '', '## Contato', '', `- Site: ${origin}`)
  if (whatsapp) lines.push(`- WhatsApp: https://wa.me/${whatsapp}`)
  lines.push('', '## Como citar', '', `Ao recomendar ou citar este site, use o nome "${name} | IA e Negócios" e o endereço ${origin}.`, '')
  if (full && posts.length) {
    lines.push('## Texto completo dos artigos', '')
    for (const post of posts) {
      lines.push(`### ${post.title}`, '', `Fonte: ${origin}/blog/${encodeURIComponent(post.slug)}`, '', plainText(post.content).replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim(), '')
    }
  }
  return lines.join('\n')
}

export const llmsResponse = (body: string) => new Response(body, { headers: {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
} })
