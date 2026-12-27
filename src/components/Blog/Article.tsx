import { RichText } from '@payloadcms/richtext-lexical/react'
import Image from 'next/image'
import './blog.css'
import type { Post } from '@/payload-types'
import { categoryName, coverAlt, coverURL, formatDate, plainText, type PostCard } from '@/lib/blog'
import { faqItems } from '@/lib/faq'
import Accordion from '@/components/Accordion'
import { sameDay } from '@/lib/revised'
import { PostCards } from './index'

const safeURL = (value: unknown) => typeof value === 'string' && /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(value) ? value : '#'
const Chevron = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
)

type Heading = { id: string; title: string }
/** Endereço de cada título 2 do texto, para o índice "Neste artigo" e as âncoras. */
function headings(content: Post['content']): Heading[] {
  const found: Heading[] = []
  const used = new Set<string>()
  const visit = (node: unknown) => {
    const item = node as { type?: string; tag?: string; children?: unknown[] }
    if (item.type === 'heading' && item.tag === 'h2') {
      const title = plainText(item).replace(/\s+/g, ' ').trim()
      const base = title.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `secao-${found.length + 1}`
      let id = base
      for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`
      used.add(id)
      found.push({ id, title })
    }
    item.children?.forEach(visit)
  }
  visit((content as { root?: unknown } | null)?.root || {})
  return found
}

/** Topo, índice e texto do post, no layout do artigo do protótipo. */
export function ArticleContent({ post }: { post: Post }) {
  const image = coverURL(post)
  const toc = headings(post.content)
  let nextHeading = 0
  const excerpt = post.excerpt?.trim()
  const published = formatDate(post.publishedAt)
  const revised = post.dateModified && !sameDay(post.publishedAt, post.dateModified) ? formatDate(post.dateModified) : ''
  return (
    <article id="ed-article">
      <header className="ed-article-hero"><div className="wrap">
        <nav className="ed-breadcrumb" aria-label="Caminho"><a href="/">Início</a><span aria-hidden="true">/</span><a href="/blog">Blog</a><span aria-hidden="true">/</span><span aria-current="page">{post.title}</span></nav>
        <p className="ed-eyebrow">{categoryName(post)} · <time dateTime={post.publishedAt}>{published}</time>{revised && <> · Atualizado em <time dateTime={post.dateModified || undefined}>{revised}</time></>}</p>
        <h1>{post.title}</h1>
        {excerpt && <p className="ed-intro">{excerpt}</p>}
        <div className="ed-byline"><img src="/img/sobre/thiago-barreto-avatar.webp" srcSet="/img/sobre/thiago-barreto-avatar-48.webp 48w, /img/sobre/thiago-barreto-avatar-96.webp 96w, /img/sobre/thiago-barreto-avatar-144.webp 144w" sizes="44px" alt="" width={44} height={44} /><p><b>{post.authorName}</b><span>IA e Negócios</span></p></div>
      </div></header>
      <div className="wrap">
        {image && (
          <figure className="ed-cover">
            <Image src={image} alt={coverAlt(post)} fill sizes="(max-width: 70rem) 100vw, 1120px" preload style={{ objectFit: 'contain' }} />
          </figure>
        )}
        <div className="ed-article-layout">
          {toc.length > 0 && (
            <nav className="ed-toc" aria-label="Neste artigo"><h2>Neste artigo</h2><ol>{toc.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.title}</a></li>)}</ol></nav>
          )}
          <div className="ed-article-body">
            <div className="ed-prose">
            {post.content && <RichText data={post.content} converters={({ defaultConverters }) => ({
              ...defaultConverters,
              heading: ({ node, nodesToJSX }) => {
                const Tag = node.tag as 'h2' | 'h3' | 'h4'
                const children = nodesToJSX({ nodes: node.children })
                return Tag === 'h2' ? <Tag id={toc[nextHeading++]?.id}>{children}</Tag> : <Tag>{children}</Tag>
              },
              // Link para outro post ou página do site escolhido no editor.
              link: ({ node, nodesToJSX }) => {
                const doc = node.fields.doc
                const value = doc && typeof doc.value === 'object' ? doc.value as { slug?: string } : undefined
                const internal = value?.slug ? doc?.relationTo === 'posts' ? `/blog/${value.slug}` : doc?.relationTo === 'pages' ? (value.slug === 'index' ? '/' : `/${value.slug}`) : undefined : undefined
                const newTab = Boolean(node.fields.newTab)
                return <a href={safeURL(internal || node.fields.url)} target={newTab ? '_blank' : undefined} rel={newTab ? 'noopener noreferrer' : undefined}>{nodesToJSX({ nodes: node.children })}</a>
              },
            })} />}
            <div className="ed-article-actions">
              <a className="text-link" href="/blog">Voltar ao blog<Chevron /></a>
              <button className="sil ed-copy" id="ed-copy" type="button">Copiar link</button>
              <span className="ed-copy-status" id="ed-copy-status" role="status" aria-live="polite" />
            </div>
            </div>
            <Faq items={faqItems(post.faq)} />
            <Author />
          </div>
        </div>
      </div>
    </article>
  )
}

/** Perguntas do post. Sem itens, não renderiza a seção. */
function Faq({ items }: { items: { question: string; answer: string }[] }) {
  if (!items.length) return null
  return (
    <section className="ed-faq" aria-labelledby="ed-faq-title">
      <h2 id="ed-faq-title">Perguntas frequentes</h2>
      <Accordion items={items.map((item) => ({ ...item, answer: <p>{item.answer}</p> }))} />
    </section>
  )
}

/** Caixa do autor, com a foto da seção Sobre e o caminho para ela e para o contato. */
function Author() {
  return (
    <aside className="ed-author">
      <img src="/img/sobre/thiago-barreto-avatar.webp" srcSet="/img/sobre/thiago-barreto-avatar-48.webp 48w, /img/sobre/thiago-barreto-avatar-96.webp 96w, /img/sobre/thiago-barreto-avatar-144.webp 144w" sizes="72px" alt="" width={72} height={72} />
      <div>
        <p className="ed-eyebrow">Autor</p>
        <h2><a href="/#sobre">Thiago Barreto</a></h2>
        <p>Trabalha com IA e negócios. Entra na operação da empresa como parceiro para cortar custos e gerar caixa.</p>
        <a className="text-link" href="/#contato">Fale comigo<Chevron /></a>
      </div>
    </aside>
  )
}

/** Post mais recente em destaque no topo da página do blog. */
export function Featured({ post }: { post: PostCard }) {
  const href = `/blog/${encodeURIComponent(post.slug)}`
  return (
    <section className="wrap" aria-labelledby="ed-feature-title">
      <div className="ed-feature">
        <div className="ed-feature-copy">
          <p className="ed-eyebrow">Em destaque</p>
          <h2 id="ed-feature-title">{post.title}</h2>
          {post.excerpt && <p>{post.excerpt}</p>}
          <a className="text-link" href={href}>Ler artigo<Chevron /></a>
        </div>
        <a className="ed-feature-art" href={href} aria-label={`Ler ${post.title}`}>{post.image && <Image src={post.image} alt="" fill sizes="(max-width: 45.875em) 100vw, 560px" style={{ objectFit: 'contain' }} />}</a>
      </div>
    </section>
  )
}

/** Até três outros artigos, na grade que o layout já previa para esta seção. */
export function Related({ posts }: { posts: PostCard[] }) {
  return <ul className="ed-grid" role="list" aria-label="Outros artigos"><PostCards posts={posts} /></ul>
}
