import fs from 'node:fs'
import path from 'node:path'

/**
 * Cantos contínuos (G2, estilo Apple) com `corner-shape: squircle`.
 *
 * Lê o CSS do site e grava um espelho só com os raios, dentro de
 * `@supports (corner-shape: squircle)`. Navegador sem suporte ignora o bloco e
 * continua com os cantos redondos de hoje. Sem clip-path nem máscara: borda,
 * sombra, anel de foco e overflow seguem o próprio canto.
 *
 * - Canto contínuo: o squircle no mesmo raio parece menor e mais "quadrado". O raio
 *   é multiplicado por `--g2-k` só onde há suporte, para o canto ter o mesmo
 *   tamanho aparente (mesma área cortada e quase a mesma profundidade na diagonal).
 * - Círculos (50%) e pílulas (`--radius-pill`) continuam `corner-shape: round`,
 *   sem mudar o raio. `inherit` herda também o formato do pai.
 * - Cada regra do espelho repete o seletor original com o mesmo reforço de
 *   especificidade (`:not(#\#g2)`): ganha do CSS original sem depender da ordem de
 *   carregamento e mantém entre si a mesma ordem de cascata.
 * - Raio misto (`.375rem .375rem 50% 50%`) recebe formato por canto.
 * - `ROUND`, `KEEP` e `EXTRA` cobrem o que só a medida revela (pílula feita com 1rem numa
 *   barra de 4px, balão de conversa quase pílula). Saíram da auditoria no navegador, que
 *   compara cada elemento com e sem esta camada.
 *
 * Uso: `node scripts/build-corners.mjs` grava; `--check` só confere (o teste usa).
 */

const root = path.resolve(import.meta.dirname, '..')
const K = 1.6
const BOOST = ':not(#\\#g2)'

/**
 * Pílulas e círculos pela medida: o CSS usa um comprimento (1rem numa barra de 4px), não 50% nem `--radius-pill`.
 * Ficam `corner-shape: round`; o raio, maior que a metade da altura, já é limitado pelo navegador.
 */
const ROUND = ['.ld-prog', '.ld-btn', '.ld-nav', '.ld-p', '.st-p', '.ag-bar', '.bar-end i', '.tabs-progress']

/**
 * Quase pílulas (raio entre ~1/3 e 1/2 da altura): com o fator, o squircle chegaria ao limite da altura e pareceria
 * mais fino que hoje. Mantêm o canto redondo e o raio de hoje. Testado contra cada parte do seletor da regra original.
 */
const KEEP = [/\.(cs|op|wa)-(msg|me|bot|in|out|typing)\b/, /\.gp-bubble\b/]

/** Regras escritas à mão, por estado (com dois reforços, ganham das regras espelhadas). */
const EXTRA = [
  // Barra "sites anteriores" fechada é uma cápsula de 4rem de altura; aberta vira cartão e segue o squircle.
  ['.legacy-sites:not([open]), .legacy-sites:not([open]) summary', 'border-radius: 1.75rem; corner-shape: round'],
]

const RADIUS = /^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/
const SKIP_AT = /^@(-webkit-)?(keyframes|font-face|property|page|counter-style|font-feature-values)\b/i

/** Árvore mínima de CSS: regras, at-rules com bloco e declarações. Sem aninhamento de seletores. */
export function parse(css) {
  let i = 0
  const n = css.length
  function skipComment() {
    if (css[i] === '/' && css[i + 1] === '*') { const end = css.indexOf('*/', i + 2); i = end < 0 ? n : end + 2; return true }
    return false
  }
  function readUntil(stops) {
    let out = ''
    let depth = 0
    while (i < n) {
      if (skipComment()) continue
      const c = css[i]
      if (c === '"' || c === "'") {
        let j = i + 1
        while (j < n && css[j] !== c) j += css[j] === '\\' ? 2 : 1
        out += css.slice(i, j + 1); i = j + 1; continue
      }
      if (c === '(' || c === '[') depth++
      else if (c === ')' || c === ']') depth--
      else if (depth === 0 && stops.includes(c)) break
      out += c; i++
    }
    return out
  }
  function block() {
    const nodes = []
    while (i < n) {
      if (skipComment()) continue
      if (/\s/.test(css[i])) { i++; continue }
      if (css[i] === '}') { i++; break }
      const prelude = readUntil('{;}').trim()
      if (css[i] === ';') { i++; continue }
      if (css[i] === '}') { i++; break }
      i++ // {
      if (prelude.startsWith('@')) {
        if (SKIP_AT.test(prelude)) { decls(); nodes.push({ type: 'skip', prelude }); continue }
        nodes.push({ type: 'at', prelude, children: block() })
      } else nodes.push({ type: 'rule', selector: prelude, decls: decls() })
    }
    return nodes
  }
  function decls() {
    const list = []
    let depth = 1
    let text = ''
    while (i < n && depth > 0) {
      if (skipComment()) continue
      const c = css[i]
      if (c === '"' || c === "'") { let j = i + 1; while (j < n && css[j] !== c) j += css[j] === '\\' ? 2 : 1; text += css.slice(i, j + 1); i = j + 1; continue }
      if (c === '{') depth++
      if (c === '}') depth--
      if (depth > 0) text += c
      i++
    }
    let part = ''
    let paren = 0
    for (const c of text + ';') {
      if (c === '(') paren++
      if (c === ')') paren--
      if (c === ';' && paren === 0) {
        const at = part.indexOf(':')
        if (at > 0) {
          let value = part.slice(at + 1).trim()
          const important = /!\s*important$/i.test(value)
          if (important) value = value.replace(/\s*!\s*important$/i, '')
          list.push({ prop: part.slice(0, at).trim(), value, important })
        }
        part = ''
      } else part += c
    }
    return list
  }
  return block()
}

/** Divide por vírgulas de nível zero. */
function splitTop(text) {
  const parts = []
  let depth = 0
  let cur = ''
  for (const c of text) {
    if (c === '(' || c === '[') depth++
    if (c === ')' || c === ']') depth--
    if (c === ',' && depth === 0) { parts.push(cur.trim()); cur = '' } else cur += c
  }
  if (cur.trim()) parts.push(cur.trim())
  return parts
}

/** Acrescenta o reforço ao último composto, antes de um pseudo-elemento. */
export function boost(selector, times = 1) {
  const add = BOOST.repeat(times)
  return splitTop(selector).map((sel) => {
    let depth = 0
    for (let j = 0; j < sel.length; j++) {
      const c = sel[j]
      if (c === '(' || c === '[') depth++
      else if (c === ')' || c === ']') depth--
      else if (depth === 0 && c === ':' && (sel[j + 1] === ':' || /^:(before|after|first-line|first-letter)\b/i.test(sel.slice(j)))) {
        return sel.slice(0, j) + add + sel.slice(j)
      }
    }
    return sel + add
  }).join(',')
}

const PX = { px: 1, rem: 16, em: 16 }
const LENGTH = /(-?\d*\.?\d+)(rem|px|em|cqi|cqw|cqh|cqmin|cqmax|vw|vh|vmin|vmax|svh|dvh|ch)\b/g
const PERCENT = /(\d*\.?\d+)%/g

export const TARGETS = [
  {
    out: 'src/components/Document/corners.css',
    title: 'site público (cabeçalho, inicial, janelas, blog, artigos, páginas legais, rodapé)',
    sources: ['public/css/styles.css', 'src/components/Document/enhance.css', 'src/components/Template/template.css', 'src/components/Blog/blog.css', 'src/app/(editorial)/editorial.css', 'public/css/legal.css'],
    round: ROUND,
    keep: KEEP,
    extra: EXTRA,
  },
  ...[['institucional', 'inst', ['.hd-nav a::after']], ['landing', 'landing', []], ['loja', 'loja', ['.dots button::after']], ['portal', 'portal', []]].map(([page, sheet, round]) => ({
    out: `public/sims/assets/corners-${page}.css`,
    // O import do protótipo recopia `overrides/` sobre `public/`; a cópia mantém o arquivo depois de um novo import.
    copy: `overrides/sims/assets/corners-${page}.css`,
    title: `simulação ${page}.html (aberta nas janelas das soluções)`,
    sources: ['public/sims/assets/sim.css', `public/sims/assets/${sheet}.css`, 'overrides/sims/assets/faq-accordion.css'],
    round,
  })),
]

function collectVars(trees) {
  const used = new Set()
  const defs = new Map() // nome -> [{ selector, value, static }]
  const walk = (nodes, inAt) => {
    for (const node of nodes) {
      if (node.type === 'at') walk(node.children, true)
      if (node.type !== 'rule') continue
      for (const d of node.decls) {
        if (RADIUS.test(d.prop)) for (const m of d.value.matchAll(/var\(\s*(--[\w-]+)/g)) used.add(m[1])
        if (d.prop.startsWith('--')) {
          const list = defs.get(d.prop) || []
          list.push({ selector: node.selector, value: d.value, static: !inAt && /^(:root|html)$/.test(node.selector.trim()) })
          defs.set(d.prop, list)
        }
      }
    }
  }
  for (const tree of trees) walk(tree, false)
  // tokens: definidos só no :root (recebem o fator na definição) · dynamic: definidos por elemento (--r da vitrine)
  const tokens = new Map()
  const dynamic = new Set()
  for (const name of used) {
    const list = defs.get(name) || []
    if (list.length && list.every((d) => d.static)) tokens.set(name, list[list.length - 1].value)
    else if (list.length) dynamic.add(name)
  }
  return { used, tokens, dynamic }
}

/** Divide por espaços de nível zero. */
function words(value) {
  const out = []
  let depth = 0
  let cur = ''
  for (const c of value.trim()) {
    if (c === '(') depth++
    if (c === ')') depth--
    if (/\s/.test(c) && depth === 0) { if (cur) out.push(cur); cur = '' } else cur += c
  }
  if (cur) out.push(cur)
  return out
}

/** Formato de um raio: round (círculo/pílula) · squircle · inherit · null (depende de variável por elemento). */
function classify(value, vars) {
  const v = value.trim().toLowerCase()
  if (v === 'inherit') return 'inherit'
  if (/^(initial|unset|revert|revert-layer)$/.test(v)) return 'squircle'
  const pct = [...v.matchAll(PERCENT)].map((m) => parseFloat(m[1]))
  if (pct.some((p) => p >= 50)) return 'round'
  const names = [...v.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1])
  for (const name of names) {
    if (/pill/.test(name)) return 'round'
    const token = vars.tokens.get(name)
    if (token && classify(token, vars) === 'round') return 'round'
  }
  for (const m of v.matchAll(LENGTH)) if (PX[m[2]] && parseFloat(m[1]) * PX[m[2]] >= 160) return 'round'
  if (names.some((name) => vars.dynamic.has(name))) return null
  return 'squircle'
}

const scale = (value) => value.replace(LENGTH, (all, num) => (parseFloat(num) === 0 ? all : `calc(${all}*var(--g2-k))`))
  .replace(PERCENT, (all, num) => (parseFloat(num) === 0 ? all : `calc(${all}*var(--g2-k))`))
/** Raio de hoje: tokens do :root voltam ao valor original (o espelho multiplica os tokens). */
const original = (value, vars) => value.replace(/var\(\s*(--[\w-]+)\s*(?:,[^()]*)?\)/g, (all, name) => vars.tokens.get(name) ?? all)

/** `border-radius` com 1 a 4 valores: valor espelhado e formato por canto (ordem: sup. esq., sup. dir., inf. dir., inf. esq.). */
function shorthand(value, vars) {
  if (value.includes('/')) {
    const kind = classify(value, vars)
    return { value: kind === 'round' || kind === 'inherit' ? value : scale(value), shape: kind }
  }
  const list = words(value)
  const kinds = list.map((w) => classify(w, vars))
  const value2 = list.map((w, i) => (kinds[i] === 'round' || kinds[i] === 'inherit' ? w : scale(w))).join(' ')
  if (kinds.includes(null)) return { value: value2, shape: null }
  const four = [kinds[0], kinds[1] ?? kinds[0], kinds[2] ?? kinds[0], kinds[3] ?? kinds[1] ?? kinds[0]]
  return { value: value2, shape: four.every((k) => k === four[0]) ? four[0] : four.join(' ') }
}

function declarations(node, vars, keep) {
  const lines = []
  let shape
  for (const d of node.decls) {
    const imp = d.important ? ' !important' : ''
    if (RADIUS.test(d.prop)) {
      if (keep) { lines.push(`${d.prop}: ${original(d.value, vars)}${imp}`); if (d.prop === 'border-radius') shape = 'round'; continue }
      if (d.prop === 'border-radius') {
        const r = shorthand(d.value, vars)
        lines.push(`${d.prop}: ${r.value}${imp}`)
        if (r.shape) shape = r.shape
      } else {
        const kind = classify(d.value, vars)
        lines.push(`${d.prop}: ${kind === 'round' || kind === 'inherit' ? d.value : scale(d.value)}${imp}`)
        if (kind === 'round') lines.push(`${d.prop.replace(/^border-(.*)-radius$/, 'corner-$1-shape')}: round`)
      }
    } else if (vars.used.has(d.prop)) {
      // Variável de raio: tokens do :root e variáveis por elemento (--r) recebem o fator na definição.
      const kind = classify(d.value, vars)
      lines.push(`${d.prop}: ${kind === 'round' ? d.value : scale(d.value)}${imp}`)
      // O formato acompanha a mesma cascata da variável no elemento que a usa.
      if (vars.dynamic.has(d.prop) && kind && kind !== 'inherit') shape ||= kind
    }
  }
  if (lines.length && shape) lines.push(`corner-shape: ${shape}`)
  return lines
}

function mirror(nodes, vars, keepList, depth = 1) {
  const pad = '  '.repeat(depth)
  let out = ''
  for (const node of nodes) {
    if (node.type === 'at') {
      if (!/^@(media|supports|container|layer|scope)\b/i.test(node.prelude)) continue
      const inner = mirror(node.children, vars, keepList, depth + 1)
      if (inner) out += `${pad}${node.prelude.replace(/\s+/g, ' ')} {\n${inner}${pad}}\n`
      continue
    }
    if (node.type !== 'rule') continue
    const parts = splitTop(node.selector.replace(/\s+/g, ' '))
    const kept = parts.filter((sel) => keepList.some((re) => re.test(sel)))
    const rest = parts.filter((sel) => !kept.includes(sel))
    for (const [list, keep] of [[rest, false], [kept, true]]) {
      if (!list.length) continue
      const lines = declarations(node, vars, keep)
      if (lines.length) out += `${pad}${boost(list.join(','))} { ${lines.join('; ')} }\n`
    }
  }
  return out
}

export function build(target) {
  const trees = target.sources.map((file) => parse(fs.readFileSync(path.join(root, file), 'utf8')))
  const vars = collectVars(trees)
  let body = ''
  target.sources.forEach((file, index) => {
    const inner = mirror(trees[index], vars, target.keep || [])
    if (inner) body += `\n  /* ${file} */\n${inner}`
  })
  if (target.round?.length) body += `\n  /* Pílulas e círculos pela medida */\n  ${target.round.map((s) => boost(s, 2)).join(',\n  ')} { corner-shape: round }\n`
  for (const [selector, decls] of target.extra || []) body += `  ${boost(selector, 2)} { ${decls} }\n`
  return `/* Gerado por scripts/build-corners.mjs a partir do CSS do ${target.title}. Não edite à mão: rode \`npm run build:corners\`.
   Cantos contínuos G2 (squircle) só onde há corner-shape; os demais navegadores ficam com os cantos redondos atuais.
   Sem clip-path/máscara: sombras e anéis de foco não são cortados. */
@supports (corner-shape: squircle) {
  :root { --g2-k: ${K} }
  *, *::before, *::after { corner-shape: squircle }
${body}}
`
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const check = process.argv.includes('--check')
  let stale = 0
  for (const target of TARGETS) {
    const css = build(target)
    for (const file of [target.out, target.copy].filter(Boolean)) {
      const full = path.join(root, file)
      const now = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : ''
      if (now === css) continue
      if (check) { stale++; console.error(`desatualizado: ${file}`) } else { fs.writeFileSync(full, css); console.log(`gravado: ${file}`) }
    }
  }
  if (stale) process.exit(1)
}
