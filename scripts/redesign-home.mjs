/**
 * Repaginada da home do posicionamento "Thiago Barreto | IA e Negócios".
 *
 * Roda sobre o src/generated/prototype.json já com o rebrand (scripts/apply-rebrand.mjs) e pode ser executado de novo
 * sem acumular mudanças: cada bloco redesenhado é reconstruído do zero e as chaves novas saem sempre na mesma ordem,
 * a partir de page-t800. Textos que mudaram de sentido ganham chave nova (o banco compartilhado não tem valor para
 * elas, então o overlay de src/lib/rebrand.ts mostra o texto do layout); textos que só ficaram mais curtos mantêm a
 * chave antiga e o overlay reconhece o valor anterior pelo src/generated/legacy-copy.json e pelo
 * src/generated/preview-copy.json.
 *
 * Ilustrações são decorativas (aria-hidden) e não têm chave: não aparecem no painel.
 *
 *   node scripts/redesign-home.mjs && npm run build:sections
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const file = path.join(root, 'src/generated/prototype.json')
const data = JSON.parse(fs.readFileSync(file, 'utf8'))

let nextText = 800
let nextLink = 40
const keyT = () => `page-t${nextText++}`
const keyL = () => `page-l${nextLink++}`
const t = (text, textKey = keyT()) => ({ text, textKey })
const raw = (text) => ({ text })
const el = (tag, attrs = {}, children = []) => ({ tag, attrs, children })
const space = () => ({ text: ' ' })
const cls = (node) => (node?.attrs?.class || '').split(/\s+/)

function walk(nodes, fn) {
  for (const node of nodes || []) {
    fn(node)
    if (node.children) walk(node.children, fn)
  }
}
function find(nodes, test) {
  for (const node of nodes || []) {
    if (test(node)) return node
    const inner = find(node.children, test)
    if (inner) return inner
  }
}
function findAll(nodes, test, out = []) {
  for (const node of nodes || []) {
    if (test(node)) out.push(node)
    findAll(node.children, test, out)
  }
  return out
}
const byClass = (nodes, name) => find(nodes, (node) => cls(node).includes(name))
const byId = (nodes, id) => find(nodes, (node) => node.attrs?.id === id)
function setText(nodes, key, value) {
  let found = false
  walk(nodes, (node) => { if (node.textKey === key) { node.text = value; found = true } })
  if (!found) throw new Error(`chave ${key} não encontrada`)
}

/* ------------------------------------------------------------------ ícones e peças de ilustração */
const svg = (viewBox, children, extra = {}) => el('svg', { viewBox, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', ...extra }, children)
const p = (d, extra = {}) => el('path', { d, ...extra })
const ICON = {
  check: () => svg('0 0 24 24', [p('m5.5 12.5 4 4 9-9')], { 'stroke-width': '2.4' }),
  plus: () => svg('0 0 24 24', [p('M12 5v14M5 12h14')], { 'stroke-width': '2' }),
  arrow: () => svg('0 0 24 24', [p('M5 12h14M13 6l6 6-6 6')]),
  chart: () => svg('0 0 24 24', [p('M4 19V5M4 19h16M8 15l3-4 3 2 4-6')]),
  clock: () => svg('0 0 24 24', [el('circle', { cx: '12', cy: '12', r: '8.5' }), p('M12 7.5V12l3 2')]),
  spark: () => svg('0 0 24 24', [p('M12 3.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5Z'), p('M18.5 15.5c.25 1.6 1 2.35 2.5 2.5-1.5.25-2.25 1-2.5 2.5-.25-1.5-1-2.25-2.5-2.5 1.5-.15 2.25-.9 2.5-2.5Z')], { 'stroke-width': '1.6' }),
  mic: () => svg('0 0 24 24', [el('rect', { x: '9', y: '3.5', width: '6', height: '11', rx: '3' }), p('M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5')]),
  link: () => svg('0 0 24 24', [p('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1'), p('M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1')]),
  user: () => svg('0 0 24 24', [el('circle', { cx: '12', cy: '8.5', r: '3.5' }), p('M5 19.5c1.2-3.3 3.8-5 7-5s5.8 1.7 7 5')]),
  gauge: () => svg('0 0 24 24', [p('M4.5 16a7.5 7.5 0 1 1 15 0'), p('m12 16 3.5-4.5')]),
  lock: () => svg('0 0 24 24', [el('rect', { x: '5', y: '10.5', width: '14', height: '10', rx: '2.2' }), p('M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5')]),
  loop: () => svg('0 0 24 24', [p('M19 8.5A7.5 7.5 0 0 0 5.6 7.3M5 15.5a7.5 7.5 0 0 0 13.4 1.2'), p('M19 4v4.5h-4.5M5 20v-4.5h4.5')]),
  ruler: () => svg('0 0 24 24', [p('M4 9.5 9.5 4 20 14.5 14.5 20Z'), p('m8 8 1.5 1.5M10.5 5.5 12 7M10.5 10.5 12 12M13 8l1.5 1.5M13 13l1.5 1.5')]),
  search: () => svg('0 0 24 24', [el('circle', { cx: '10.5', cy: '10.5', r: '6' }), p('m15 15 4.5 4.5')]),
  blocks: () => svg('0 0 24 24', [el('rect', { x: '4', y: '4', width: '7', height: '7', rx: '1.8' }), el('rect', { x: '13', y: '13', width: '7', height: '7', rx: '1.8' }), p('M11 7.5h4.5V11M13 16.5H8.5V13')]),
  doc: () => svg('0 0 24 24', [p('M7 3.5h7l4 4v13H7Z'), p('M14 3.5v4h4M10 12h5M10 15.5h5')]),
  alert: () => svg('0 0 24 24', [p('M12 8v5M12 16.5v.01')], { 'stroke-width': '2.4' }),
}
const WA_PATH = 'M12 2.6a9.3 9.3 0 0 0-8 14.1L3 21.2l4.6-1.2A9.3 9.3 0 1 0 12 2.6Zm5.4 13.2c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .3-3.4-.7a11.7 11.7 0 0 1-4.6-4.1c-.4-.5-1-1.5-1-2.8 0-1.3.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.6 0l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.7-.1 1.3Z'
const waIcon = () => el('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [p(WA_PATH, { fill: 'currentColor' })])
const dot = (className) => el('span', { class: className })
const line = (className, style) => el('span', style ? { class: className, style } : { class: className })

/* ------------------------------------------------------------------ cards de soluções: quatro ilustrações */
function artWhatsApp() {
  return el('div', { class: 'art art-x art-wa', 'aria-hidden': 'true' }, [
    el('div', { class: 'wa-phone' }, [
      el('div', { class: 'wa-top' }, [
        el('span', { class: 'wa-av' }, [ICON.spark()]),
        el('span', { class: 'wa-who' }, [el('span', { class: 'wa-name' }, [raw('Atendimento')]), el('span', { class: 'wa-on' }, [raw('online agora')])]),
      ]),
      el('div', { class: 'wa-chat' }, [
        el('span', { class: 'wa-msg wa-in' }, [raw('Vocês entregam no sábado?')]),
        el('span', { class: 'wa-msg wa-out' }, [raw('Entregamos, sim. Quer que eu já agende?'), el('span', { class: 'wa-tick' }, [ICON.check()])]),
        el('span', { class: 'wa-msg wa-in wa-short' }, [raw('Quero!')]),
        el('span', { class: 'wa-typing' }, [dot('wa-d'), dot('wa-d'), dot('wa-d')]),
      ]),
    ]),
    el('span', { class: 'wa-logo' }, [waIcon()]),
    el('span', { class: 'art-toast wa-toast' }, [el('span', { class: 'art-ok' }, [ICON.check()]), raw('Pedido agendado')]),
  ])
}

function artAgent() {
  const task = (state, label) => el('span', { class: `ag-task ag-${state}` }, [
    el('span', { class: 'ag-st' }, state === 'run' ? [dot('ag-spin')] : [ICON.check()]),
    el('span', { class: 'ag-label' }, [raw(label)]),
  ])
  return el('div', { class: 'art art-x art-ag', 'aria-hidden': 'true' }, [
    el('div', { class: 'ag-win' }, [
      el('div', { class: 'ag-head' }, [
        el('span', { class: 'ag-badge' }, [ICON.spark()]),
        el('span', { class: 'ag-title' }, [raw('Agente interno')]),
        el('span', { class: 'ag-live' }, [dot('ag-pulse'), raw('ativo')]),
      ]),
      el('div', { class: 'ag-list' }, [
        task('done', 'Nota lançada no financeiro'),
        task('done', 'Estoque atualizado'),
        task('run', 'Conferindo pedidos do dia'),
      ]),
    ]),
    el('span', { class: 'ag-voice' }, [
      el('span', { class: 'ag-mic' }, [ICON.mic()]),
      el('span', { class: 'ag-wave' }, [1, 2, 3, 4, 5, 6, 7].map((n) => line('ag-bar', `--n:${n}`))),
    ]),
    el('span', { class: 'ag-doc' }, [ICON.doc()]),
  ])
}

function artPanel() {
  return el('div', { class: 'art art-x art-pn', 'aria-hidden': 'true' }, [
    el('div', { class: 'pn-dash' }, [
      el('div', { class: 'pn-top' }, [
        el('span', { class: 'pn-av' }),
        el('span', { class: 'pn-h' }, [raw('Caixa da semana')]),
        el('span', { class: 'pn-up' }, [ICON.chart()]),
      ]),
      el('svg', { class: 'pn-chart', viewBox: '0 0 120 48', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [
        el('defs', {}, [el('linearGradient', { id: 'pn-fill', x1: '0', x2: '0', y1: '0', y2: '1' }, [
          el('stop', { offset: '0', 'stop-color': '#0292F2', 'stop-opacity': '.45' }),
          el('stop', { offset: '1', 'stop-color': '#0292F2', 'stop-opacity': '0' }),
        ])]),
        p('M0 40 C12 38 18 30 30 31 S48 22 60 24 S80 12 92 14 S110 6 120 4 V48 H0Z', { fill: 'url(#pn-fill)', stroke: 'none' }),
        p('M0 40 C12 38 18 30 30 31 S48 22 60 24 S80 12 92 14 S110 6 120 4', { class: 'pn-line', fill: 'none', stroke: '#2997FF', 'stroke-width': '1.6', 'vector-effect': 'non-scaling-stroke' }),
      ]),
      el('div', { class: 'pn-kpis' }, [
        el('span', { class: 'pn-kpi' }, [el('span', { class: 'pn-k' }, [raw('Margem')]), line('pn-meter', '--v:72%')]),
        el('span', { class: 'pn-kpi' }, [el('span', { class: 'pn-k' }, [raw('Estoque')]), line('pn-meter', '--v:48%')]),
      ]),
    ]),
    el('span', { class: 'pn-ring' }, [
      el('svg', { viewBox: '0 0 40 40', 'aria-hidden': 'true' }, [
        el('circle', { class: 'pn-track', cx: '20', cy: '20', r: '15' }),
        el('circle', { class: 'pn-val', cx: '20', cy: '20', r: '15' }),
      ]),
      el('span', { class: 'pn-ring-t' }, [raw('Meta')]),
    ]),
    el('span', { class: 'art-toast pn-toast' }, [el('span', { class: 'pn-alert' }, [ICON.alert()]), raw('Gargalo no estoque')]),
  ])
}

function artSite() {
  return el('div', { class: 'art art-x art-st', 'aria-hidden': 'true' }, [
    el('svg', { class: 'st-wire', viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [
      p('M58 62 C70 62 72 24 84 24', { 'vector-effect': 'non-scaling-stroke' }),
      p('M58 62 C70 62 72 80 84 80', { 'vector-effect': 'non-scaling-stroke' }),
    ]),
    el('div', { class: 'st-page' }, [
      el('span', { class: 'st-bar' }, [dot('st-d'), dot('st-d'), dot('st-d')]),
      line('st-h'), line('st-h st-short'), line('st-p'),
      el('span', { class: 'st-form' }, [line('st-field'), line('st-field'), el('span', { class: 'st-btn' }, [raw('Falar agora')])]),
    ]),
    el('span', { class: 'st-node st-node-wa' }, [waIcon()]),
    el('span', { class: 'st-node st-node-pn' }, [ICON.chart()]),
    el('span', { class: 'art-toast st-toast' }, [el('span', { class: 'art-ok' }, [ICON.check()]), raw('Novo contato no painel')]),
  ])
}

/* ------------------------------------------------------------------ página inicial */
const index = data.pages.find((page) => page.slug === 'index')
const main = index.body.find((node) => node.tag === 'main')
const section = (id) => {
  const node = (main.children || []).find((child) => child.attrs?.id === id)
  if (!node) throw new Error(`seção ${id} não encontrada`)
  return node
}
const replace = (id, next) => { main.children[main.children.findIndex((child) => child.attrs?.id === id)] = next }

/* Hero ------------------------------------------------------------- */
const hero = section('inicio')
setText(hero.children, 'page-t4', 'Sou seu parceiro de IA na operação. Encontro onde o tempo e o dinheiro vazam. E implemento o que resolve.')

const screen = byId(hero.children, 'screen')
screen.attrs['data-layout'] = 'whatsapp'
const kpi = (icon, label, value) => el('div', { class: 'op-kpi' }, [
  el('span', { class: 'op-kpi-ic', 'aria-hidden': 'true' }, [icon()]),
  el('span', { class: 'op-kpi-tx' }, [el('small', {}, [t(label)]), el('strong', {}, [t(value)])]),
])
const heroTask = (state, label) => el('span', { class: `op-task op-${state}` }, [
  el('span', { class: 'op-st', 'aria-hidden': 'true' }, state === 'run' ? [dot('ag-spin')] : [ICON.check()]),
  el('span', {}, [raw(label)]),
])
screen.children = [
  space(),
  el('div', { class: 'op-panel' }, [
    el('div', { class: 'op-kpis' }, [
      kpi(ICON.clock, 'Tempo de resposta', 'Segundos'),
      kpi(ICON.user, 'Horas manuais', 'Menos retrabalho'),
      kpi(ICON.chart, 'Caixa', 'Visão do dia'),
    ]),
    el('div', { class: 'op-feed', 'data-feed': 'whatsapp' }, [
      el('div', { class: 'op-chat', 'aria-hidden': 'true' }, [
        el('span', { class: 'op-msg op-in' }, [raw('Boa tarde! Meu pedido já saiu?')]),
        el('span', { class: 'op-msg op-out' }, [raw('Saiu hoje cedo e chega amanhã. Quer o link de rastreio?'), el('span', { class: 'op-tick' }, [ICON.check()])]),
        el('span', { class: 'op-msg op-in' }, [raw('Quero, obrigado!')]),
      ]),
      el('p', { class: 'op-feed-note' }, [el('span', { class: 'op-feed-ic', 'aria-hidden': 'true' }, [ICON.spark()]), t('O agente responde. A equipe entra só quando precisa.')]),
    ]),
    el('div', { class: 'op-feed', 'data-feed': 'interno', hidden: '' }, [
      el('div', { class: 'op-tasks', 'aria-hidden': 'true' }, [
        heroTask('done', 'Entrada de mercadoria registrada'),
        heroTask('done', 'Financeiro conferido com o banco'),
        heroTask('run', 'Separando os pedidos de amanhã'),
      ]),
      el('p', { class: 'op-feed-note' }, [el('span', { class: 'op-feed-ic', 'aria-hidden': 'true' }, [ICON.spark()]), t('A equipe pede por mensagem. O agente executa.')]),
    ]),
    el('div', { class: 'op-feed', 'data-feed': 'painel', hidden: '' }, [
      el('div', { class: 'op-chart', 'aria-hidden': 'true' }, [
        el('svg', { viewBox: '0 0 240 64', preserveAspectRatio: 'none' }, [
          el('defs', {}, [el('linearGradient', { id: 'op-fill', x1: '0', x2: '0', y1: '0', y2: '1' }, [
            el('stop', { offset: '0', 'stop-color': '#0292F2', 'stop-opacity': '.28' }),
            el('stop', { offset: '1', 'stop-color': '#0292F2', 'stop-opacity': '0' }),
          ])]),
          p('M0 52 C20 50 30 40 50 42 S80 30 100 33 S130 20 150 22 S190 10 210 12 S232 6 240 5 V64 H0Z', { fill: 'url(#op-fill)', stroke: 'none' }),
          p('M0 52 C20 50 30 40 50 42 S80 30 100 33 S130 20 150 22 S190 10 210 12 S232 6 240 5', { fill: 'none', stroke: '#0292F2', 'stroke-width': '2', 'vector-effect': 'non-scaling-stroke' }),
        ]),
        el('span', { class: 'op-legend' }, [
          el('span', {}, [dot('op-sw op-sw-1'), raw('Caixa')]),
          el('span', {}, [dot('op-sw op-sw-2'), raw('Margem')]),
          el('span', {}, [dot('op-sw op-sw-3'), raw('Estoque')]),
        ]),
      ]),
      el('p', { class: 'op-feed-note' }, [el('span', { class: 'op-feed-ic', 'aria-hidden': 'true' }, [ICON.spark()]), t('Os números da operação no mesmo lugar.')]),
    ]),
  ]),
]

// Selos: sem tooltip (os textos de ajuda eram do site anterior) e com o ícone sempre redondo.
const chipSpec = [
  ['chip chip-perf', ICON.arrow, 'page-t9', 'Atendimento em segundos', 'page-t10', 'Resposta no WhatsApp'],
  ['chip chip-a11y', ICON.user, 'page-t13', 'Menos trabalho manual', 'page-t515', 'Tarefas repetidas no agente'],
  ['chip chip-live', ICON.chart, 'page-t780', 'Números em tempo real', 'page-t781', 'Caixa, margem e gargalos'],
]
const chips = findAll(hero.children, (node) => cls(node).includes('chip') && node.tag === 'div')
chips.forEach((chip, i) => {
  const [className, icon, k1, v1, k2, v2] = chipSpec[i]
  chip.attrs = { class: className }
  chip.children = [
    el('span', { class: 'chip-icon', 'aria-hidden': 'true' }, [icon()]),
    el('span', { class: 'chip-text' }, [el('strong', {}, [t(v1, k1)]), el('small', {}, [t(v2, k2)])]),
  ]
})

const captions = byId(hero.children, 'tab-panel')
captions.children = [
  space(),
  el('p', { class: 'caption is-active', 'data-caption': 'whatsapp' }, [el('strong', {}, [t('WhatsApp.', 'page-t23')]), t(' Atende e qualifica em segundos, a qualquer hora.')]),
  el('p', { class: 'caption', 'data-caption': 'interno' }, [el('strong', {}, [t('Operação interna.', 'page-t33')]), t(' Registra, consulta e executa junto com a equipe.')]),
  el('p', { class: 'caption', 'data-caption': 'painel' }, [el('strong', {}, [t('Painel.', 'page-t37')]), t(' Caixa, margem e estoque no mesmo lugar.')]),
]

/* Gargalos --------------------------------------------------------- */
function gapArt(kind) {
  if (kind === 1) return el('div', { class: 'gp-art gp-wa', 'aria-hidden': 'true' }, [
    el('span', { class: 'gp-bubble' }, [raw('Oi, alguém pode me atender?')]),
    el('span', { class: 'gp-bubble gp-b2' }, [raw('Ainda está aí?')]),
    el('span', { class: 'gp-wait' }, [ICON.clock(), raw('Sem resposta')]),
  ])
  if (kind === 2) return el('div', { class: 'gp-art gp-sheet', 'aria-hidden': 'true' }, [
    el('span', { class: 'gp-grid gp-g1' }, Array.from({ length: 12 }, (_, i) => line(i % 4 === 0 ? 'gp-cell gp-hd' : 'gp-cell'))),
    el('span', { class: 'gp-grid gp-g2' }, Array.from({ length: 12 }, (_, i) => line(i % 4 === 0 ? 'gp-cell gp-hd' : 'gp-cell'))),
    el('span', { class: 'gp-copy' }, [ICON.loop()]),
  ])
  if (kind === 3) return el('div', { class: 'gp-art gp-scatter', 'aria-hidden': 'true' }, [
    el('span', { class: 'gp-mini gp-m1' }, [line('gp-col', '--h:40%'), line('gp-col', '--h:70%'), line('gp-col', '--h:55%')]),
    el('span', { class: 'gp-mini gp-m2' }, [line('gp-col', '--h:80%'), line('gp-col', '--h:30%'), line('gp-col', '--h:60%')]),
    el('span', { class: 'gp-mini gp-m3' }, [line('gp-col', '--h:50%'), line('gp-col', '--h:65%'), line('gp-col', '--h:25%')]),
    el('span', { class: 'gp-q' }, [raw('?')]),
  ])
  return el('div', { class: 'gp-art gp-person', 'aria-hidden': 'true' }, [
    el('svg', { class: 'gp-lines', viewBox: '0 0 100 60', preserveAspectRatio: 'none' }, [
      p('M50 30 L16 12M50 30 L84 12M50 30 L16 48M50 30 L84 48', { 'vector-effect': 'non-scaling-stroke' }),
    ]),
    el('span', { class: 'gp-node gp-n1' }), el('span', { class: 'gp-node gp-n2' }), el('span', { class: 'gp-node gp-n3 gp-off' }), el('span', { class: 'gp-node gp-n4' }),
    el('span', { class: 'gp-me' }, [ICON.user()]),
    el('span', { class: 'gp-flag' }, [ICON.alert()]),
  ])
}
const gaps = [
  ['Lead esfria no WhatsApp.', 'O cliente espera. E fecha com quem respondeu primeiro.'],
  ['Equipe presa no manual.', 'Gente qualificada copiando dados e refazendo planilhas.'],
  ['Decisão no achismo.', 'Os números existem. Só que estão espalhados.'],
  ['Tudo depende de uma pessoa.', 'Se ela falta, a operação para.'],
]
replace('gargalos', el('section', { class: 'section gaps', id: 'gargalos', 'aria-labelledby': 'gap-title' }, [
  space(),
  el('div', { class: 'wrap' }, [
    space(),
    el('div', { class: 'section-head reveal' }, [
      el('p', { class: 'kicker' }, [t('O problema')]),
      el('h2', { class: 'section-title', id: 'gap-title' }, [t('Onde sua empresa perde tempo e dinheiro.')]),
      el('p', { class: 'section-intro' }, [t('O caixa raramente trava por falta de venda. Trava na operação.')]),
    ]),
    space(),
    el('ol', { class: 'gap-grid', role: 'list' }, gaps.map((item, i) => el('li', { class: 'gap-card reveal', style: `--i:${i}` }, [
      gapArt(i + 1),
      el('span', { class: 'gap-n', 'aria-hidden': 'true' }, [t(String(i + 1).padStart(2, '0'))]),
      el('h3', {}, [t(item[0])]),
      el('p', {}, [t(item[1])]),
    ]))),
    el('p', { class: 'gap-close reveal' }, [
      el('span', { class: 'gap-close-t' }, [t('Antes de vender mais, estanque o vazamento.')]),
      el('a', { class: 'text-link', href: '#solucoes' }, [t('Ver as soluções')]),
    ]),
  ]),
]))

/* Soluções --------------------------------------------------------- */
const solucoes = section('solucoes')
setText(solucoes.children, 'page-t42', 'O que eu implemento.')
setText(solucoes.children, 'page-t43', 'Cada solução nasce do diagnóstico. Só entra o que corta custo, libera tempo ou gera caixa.')
const cardSpec = [
  { title: 'Agentes de IA no WhatsApp', text: 'Atendem em segundos, a qualquer hora. Sua equipe entra só quando precisa.', art: artWhatsApp, dialog: 'dlg-wa', inverse: false },
  { title: 'Agentes internos', text: 'Registram, consultam e executam. O trabalho repetido sai da mão da equipe.', art: artAgent, dialog: 'dlg-int', inverse: false },
  { title: 'Sistemas e painéis', text: 'Caixa, margem e estoque num só lugar. Atualizados em tempo real.', art: artPanel, dialog: 'dlg-sys', inverse: true },
  { title: 'Sites e páginas', text: 'Quando fazem parte da solução. Ligados ao atendimento e aos dados.', art: artSite, dialog: 'dlg-site', inverse: false },
]
const track = byId(solucoes.children, 'sol-track')
const cards = (track.children || []).filter((node) => cls(node).includes('sol-card'))
cards.forEach((card, i) => {
  const spec = cardSpec[i]
  card.attrs.class = spec.inverse ? 'sol-card sol-card--inverse' : 'sol-card'
  const inner = byClass(card.children, 'sol-inner')
  const open = byClass(card.children, 'sol-open')
  open.attrs.commandfor = spec.dialog
  open.attrs['aria-label'] = `Ver detalhes: ${spec.title}`
  inner.attrs['aria-labelledby'] = `sol-${spec.dialog}-t`
  inner.children = [
    el('h3', { class: 'sol-title', id: `sol-${spec.dialog}-t` }, [t(spec.title)]),
    el('p', { class: 'sol-text' }, [t(spec.text)]),
    spec.art(),
    open,
  ]
})

const featSpec = [
  [ICON.link, 'Conversa com o que a empresa já usa.'],
  [ICON.user, 'Feito para quem opera. Sem exigir conhecimento técnico.'],
  [ICON.gauge, 'Cada solução tem um indicador de tempo, custo ou caixa.'],
  [ICON.lock, 'Acesso controlado e dados protegidos, conforme a LGPD.'],
  [ICON.loop, 'Ajustes e evolução depois de entrar no ar.'],
  [ICON.ruler, 'Desenhado a partir do processo real da empresa.'],
]
findAll(solucoes.children, (node) => cls(node).includes('feat')).forEach((feat, i) => {
  const ic = byClass(feat.children, 'feat-ic')
  const text = byClass(feat.children, 'feat-p')
  ic.attrs['aria-hidden'] = 'true'
  ic.children = [featSpec[i][0]()]
  text.children = [t(featSpec[i][1])]
})

// Janelas de detalhe: títulos alinhados aos cards e textos mais curtos.
const dialogSpec = {
  'dlg-wa': { title: 'Agentes de IA no WhatsApp', lead: 'Atendem, qualificam e respondem em segundos, a qualquer hora.' },
  'dlg-int': { title: 'Agentes internos', lead: 'Assistentes que tiram o trabalho repetido do caminho da equipe.' },
  'dlg-sys': { title: 'Sistemas e painéis', lead: 'Sistemas sob medida e painéis com a operação em tempo real.' },
  'dlg-site': { title: 'Sites e páginas', lead: 'O site entra como peça da operação, ligado ao atendimento e aos dados.' },
}
for (const [id, spec] of Object.entries(dialogSpec)) {
  const dlg = byId(solucoes.children, id)
  const keyOf = (node) => node.children.find((child) => child.textKey).textKey
  for (const node of [find(dlg.children, (n) => n.tag === 'h2'), byClass(dlg.children, 'url-text'), byClass(dlg.children, 'g-title')]) node.children = [t(spec.title, keyOf(node))]
  const lead = byClass(dlg.children, 'g-lead')
  lead.children = [t(spec.lead, keyOf(lead))]
}

/* Como funciona ---------------------------------------------------- */
function howArt(kind) {
  if (kind === 1) return el('div', { class: 'hw-art hw-map', 'aria-hidden': 'true' }, [
    el('span', { class: 'hw-flow' }, [line('hw-row', '--w:72%'), line('hw-row', '--w:54%'), line('hw-row', '--w:84%'), line('hw-row', '--w:40%')]),
    el('span', { class: 'hw-spot hw-s1' }, [raw('1')]),
    el('span', { class: 'hw-spot hw-s2' }, [raw('2')]),
    el('span', { class: 'hw-spot hw-s3' }, [raw('3')]),
    el('span', { class: 'hw-lens' }, [ICON.search()]),
  ])
  if (kind === 2) return el('div', { class: 'hw-art hw-build', 'aria-hidden': 'true' }, [
    el('svg', { class: 'hw-wires', viewBox: '0 0 100 60', preserveAspectRatio: 'none' }, [p('M22 30 H78M50 30 V8M50 30 V52', { 'vector-effect': 'non-scaling-stroke' })]),
    el('span', { class: 'hw-node hw-core' }, [ICON.spark()]),
    el('span', { class: 'hw-node hw-left' }, [waIcon()]),
    el('span', { class: 'hw-node hw-right' }, [ICON.chart()]),
    el('span', { class: 'hw-node hw-top' }, [ICON.doc()]),
    el('span', { class: 'hw-node hw-bottom' }, [ICON.user()]),
  ])
  return el('div', { class: 'hw-art hw-grow', 'aria-hidden': 'true' }, [
    el('span', { class: 'hw-cols' }, [1, 2, 3, 4, 5, 6].map((n) => line('hw-col', `--n:${n}`))),
    el('span', { class: 'hw-cycle' }, [ICON.loop()]),
  ])
}
const steps = [
  ['Diagnóstico.', 'Mapeio atendimento, processos, sistemas e números. Você recebe os gargalos em ordem de impacto.'],
  ['Projeto.', 'Implemento o que foi priorizado, integrado ao que já existe. E coloco a equipe para usar.'],
  ['Parceria.', 'Sigo junto. Acompanho, ajusto e encontro a próxima melhoria.'],
]
replace('como-funciona', el('section', { class: 'section process', id: 'como-funciona', 'aria-labelledby': 'how-title' }, [
  space(),
  el('div', { class: 'wrap' }, [
    space(),
    el('div', { class: 'section-head reveal' }, [
      el('p', { class: 'kicker' }, [t('Como funciona')]),
      el('h2', { class: 'section-title', id: 'how-title' }, [t('Três etapas. Sem surpresa.')]),
      el('p', { class: 'section-intro' }, [t('Você sabe o que acontece em cada etapa e decide o próximo passo.')]),
    ]),
    space(),
    el('ol', { class: 'how-grid', role: 'list' }, steps.map((item, i) => el('li', { class: 'how-card reveal', style: `--i:${i}` }, [
      howArt(i + 1),
      el('span', { class: 'how-n', 'aria-hidden': 'true' }, [t(`Etapa ${i + 1}`)]),
      el('h3', {}, [t(item[0])]),
      el('p', {}, [t(item[1])]),
    ]))),
    el('div', { class: 'how-end reveal' }, [
      el('div', { class: 'how-end-t' }, [
        el('p', { class: 'how-note' }, [t('Depois do diagnóstico, você escolhe:')]),
        el('p', { class: 'how-opts' }, [el('span', { class: 'how-opt' }, [t('Projeto pontual')]), el('span', { class: 'how-opt' }, [t('Parceria mensal')])]),
      ]),
      el('a', { class: 'btn', href: '/#contato' }, [t('Solicitar diagnóstico')]),
    ]),
  ]),
]))

/* Na prática ------------------------------------------------------- */
const pratica = section('pratica')
function caseArt(kind) {
  if (kind === 1) return el('div', { class: 'cs-art cs-ind', 'aria-hidden': 'true' }, [
    el('span', { class: 'cs-win' }, [
      el('span', { class: 'cs-tabs' }, [el('span', { class: 'cs-tab is-on' }, [raw('Estoque')]), el('span', { class: 'cs-tab' }, [raw('Produção')]), el('span', { class: 'cs-tab' }, [raw('Financeiro')])]),
      el('span', { class: 'cs-bars' }, [62, 84, 46, 72, 90, 58].map((v) => line('cs-bar', `--v:${v}%`))),
    ]),
    el('span', { class: 'cs-chat' }, [el('span', { class: 'cs-ai' }, [ICON.spark()]), raw('Lote registrado')]),
  ])
  if (kind === 2) return el('div', { class: 'cs-art cs-portal', 'aria-hidden': 'true' }, [
    el('span', { class: 'cs-win' }, [
      el('span', { class: 'cs-ring' }, [
        el('svg', { viewBox: '0 0 40 40' }, [el('circle', { class: 'cs-track', cx: '20', cy: '20', r: '15' }), el('circle', { class: 'cs-val', cx: '20', cy: '20', r: '15' })]),
        el('span', {}, [raw('Pontos')]),
      ]),
      el('span', { class: 'cs-rows' }, [
        el('span', { class: 'cs-row' }, [el('span', { class: 'cs-ok' }, [ICON.check()]), raw('Garantia ativa')]),
        el('span', { class: 'cs-row' }, [el('span', { class: 'cs-ok' }, [ICON.check()]), raw('Bônus disponível')]),
      ]),
    ]),
  ])
  return el('div', { class: 'cs-art cs-agent', 'aria-hidden': 'true' }, [
    el('span', { class: 'cs-msg cs-me' }, [raw('Quais pedidos saem hoje?')]),
    el('span', { class: 'cs-msg cs-bot' }, [el('span', { class: 'cs-ai' }, [ICON.spark()]), raw('Separei a lista e avisei a expedição.')]),
  ])
}
const caseSpec = [
  ['Sistemas e painéis', 'Gestão com assistente de IA', 'Indústria de polpas. Estoque, produção e financeiro num só lugar, com um assistente que registra e consulta.'],
  ['Sistemas e painéis', 'Portal do cliente', 'Rede de saúde auditiva. O cliente acompanha pontos, bônus e garantias.'],
  ['Agentes de IA', 'Agente interno', 'Consultas e tarefas da equipe resolvidas por conversa.'],
]
const caseGrid = byClass(pratica.children, 'case-grid-home')
caseGrid.children = caseSpec.map((item, i) => el('article', { class: 'case-home reveal', style: `--i:${i}` }, [
  caseArt(i + 1),
  el('div', { class: 'case-body' }, [
    el('p', { class: 'pj-tags' }, [el('span', { class: 'pj-type' }, [t(item[0])])]),
    el('h3', {}, [t(item[1])]),
    el('p', {}, [t(item[2])]),
  ]),
]))
const legacy = byClass(pratica.children, 'legacy-sites')
const summary = legacy.children.find((node) => node.tag === 'summary')
const summaryKey = summary.children.find((child) => child.textKey)?.textKey || find(summary.children, (n) => n.textKey)?.textKey
summary.children = [
  el('span', { class: 'legacy-ic', 'aria-hidden': 'true' }, [ICON.doc()]),
  el('span', { class: 'legacy-t' }, [t('Sites e páginas entregues', summaryKey)]),
  el('span', { class: 'legacy-more', 'aria-hidden': 'true' }, [ICON.plus()]),
]

/* Sobre ------------------------------------------------------------ */
const sobre = section('sobre')
setText(sobre.children, 'page-t417', 'Trabalho com IA e negócios. Entro na operação como parceiro para cortar custos e gerar caixa.')
setText(sobre.children, 'page-t419', 'Começo pelo diagnóstico. Depois implemento a solução certa: um agente no WhatsApp, um assistente interno ou um sistema de gestão. E sigo junto para evoluir o que foi implantado.')
const princIcons = [ICON.search, ICON.user, ICON.gauge]
findAll(sobre.children, (node) => cls(node).includes('ab-card')).forEach((card, i) => {
  card.children = card.children.filter((child) => !cls(child).includes('ab-ic'))
  card.children.unshift(el('span', { class: 'ab-ic', 'aria-hidden': 'true' }, [princIcons[i]()]))
})

/* FAQ -------------------------------------------------------------- */
const faqs = [
  ['Preciso trocar os sistemas que já uso?', 'Não necessariamente. Sempre que possível, a solução se integra ao que a empresa já usa, como WhatsApp, planilhas e sistemas de gestão.'],
  ['Minha empresa é pequena. Faz sentido?', 'Faz, quando há trabalho manual repetido, demora no atendimento ou falta de visão dos números. O diagnóstico mostra se existe ganho real.'],
  ['A IA vai substituir minha equipe?', 'O objetivo é tirar o trabalho repetitivo da equipe. Assim as pessoas usam o tempo no que exige decisão e relacionamento.'],
  ['Quanto tempo leva para ver resultado?', 'Depende do gargalo e da solução. O prazo é definido no diagnóstico, junto com o indicador que vamos acompanhar.'],
  ['Como funciona a parceria mensal?', 'Depois da implantação, sigo junto: acompanho a operação, ajusto as soluções e proponho as próximas melhorias. O formato é combinado após o diagnóstico.'],
  ['Vocês ainda fazem sites?', 'Sim, quando fazem parte de uma solução maior, como captação ligada ao atendimento ou área do cliente.'],
  ['Atende empresas fora de Goiânia?', 'Sim. Atendo empresas de todo o Brasil, de forma remota.'],
]
replace('faq', el('section', { class: 'section faq-home', id: 'faq', 'aria-labelledby': 'faq-title' }, [
  space(),
  el('div', { class: 'wrap faq-grid' }, [
    space(),
    el('div', { class: 'faq-side reveal' }, [
      el('p', { class: 'kicker' }, [t('Dúvidas')]),
      el('h2', { class: 'section-title', id: 'faq-title' }, [t('Perguntas frequentes.')]),
      el('div', { class: 'faq-help' }, [
        el('span', { class: 'faq-help-ic', 'aria-hidden': 'true' }, [waIcon()]),
        el('p', {}, [el('strong', {}, [t('Ficou alguma dúvida?')]), t(' Pergunte direto pelo WhatsApp.')]),
        el('a', { class: 'text-link', href: '/#contato' }, [t('Falar com o Thiago')]),
      ]),
    ]),
    el('div', { class: 'faq-list reveal' }, faqs.map((item) => el('details', { class: 'faq-item' }, [
      el('summary', {}, [el('span', { class: 'faq-q' }, [t(item[0])]), el('span', { class: 'faq-plus', 'aria-hidden': 'true' }, [ICON.plus()])]),
      el('p', {}, [t(item[1])]),
    ]))),
  ]),
]))

/* Contato e blog --------------------------------------------------- */
const contato = section('contato')
setText(contato.children, 'page-t450', 'Conte um pouco da sua operação. Eu retorno pelo WhatsApp e vemos juntos se o diagnóstico faz sentido.')

/* ------------------------------------------------------------------ chaves do conteúdo */
function collect(nodes, content) {
  const oldCopy = new Map(content.copy.map((item) => [item.key, item]))
  const oldImages = new Map(content.images.map((item) => [item.key, item]))
  const oldLinks = new Map(content.links.map((item) => [item.key, item]))
  const copy = [], images = [], links = []
  const seen = { copy: new Set(), images: new Set(), links: new Set() }
  walk(nodes, (node) => {
    if (node.tag === 'a' && node.attrs?.href && !node.linkKey) node.linkKey = keyL()
    if (node.textKey && !seen.copy.has(node.textKey)) {
      seen.copy.add(node.textKey)
      const prev = oldCopy.get(node.textKey)
      copy.push({ key: node.textKey, label: prev && prev.value === node.text ? prev.label : node.text, value: node.text })
    }
    if (node.imageKey && !seen.images.has(node.imageKey)) {
      seen.images.add(node.imageKey)
      images.push(oldImages.get(node.imageKey))
    }
    if (node.linkKey && !seen.links.has(node.linkKey)) {
      seen.links.add(node.linkKey)
      const prev = oldLinks.get(node.linkKey)
      links.push({ key: node.linkKey, label: prev?.label || node.attrs?.href, href: node.attrs?.href || prev?.href })
    }
  })
  content.copy = copy
  content.images = images
  content.links = links
}
collect(index.body, index.content)

const visible = []
walk(index.body, (node) => { if (!node.tag && node.text) visible.push(node.text) })
const banned = visible.filter((text) => /\brotina\b|\bpra\b|—|…|\.\.\.|Frutalize|R\$/i.test(text))
if (banned.length) throw new Error(`texto fora das regras: ${banned.join(' | ')}`)

fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`)
console.log('Home repaginada em', path.relative(root, file), `(chaves page-t800 a page-t${nextText - 1})`)
