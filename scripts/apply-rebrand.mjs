/**
 * Aplica o posicionamento "Thiago Barreto | IA e Negócios" no layout gerado.
 * Mantém as chaves antigas quando o nó continua no ar, para o painel e o overlay
 * conseguirem reconhecer o texto anterior.
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const file = path.join(root, 'src/generated/prototype.json')
const data = JSON.parse(fs.readFileSync(file, 'utf8'))

const t = (text, textKey) => ({ text, textKey })
const el = (tag, attrs = {}, children = []) => ({ tag, attrs, children })
const space = () => ({ text: ' ' })

let nextText = 500
let nextLink = 20
const keyT = () => `page-t${nextText++}`
const keyL = () => `page-l${nextLink++}`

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

function setText(nodes, key, value) {
  let found = false
  walk(nodes, (node) => {
    if (node.textKey === key) {
      node.text = value
      found = true
    }
  })
  return found
}

function setHref(nodes, key, href) {
  walk(nodes, (node) => {
    if (node.linkKey === key && node.attrs) node.attrs.href = href
  })
}

function setCopy(content, key, value) {
  const entry = content.copy.find((item) => item.key === key)
  if (entry) {
    entry.value = value
    entry.label = entry.label.replace(/ · .*$/, ` · ${value.slice(0, 90)}`)
  } else content.copy.push({ key, label: value, value })
}

function setLink(content, key, href, label) {
  const entry = content.links.find((item) => item.key === key)
  if (entry) {
    entry.href = href
    if (label) entry.label = label
  } else content.links.push({ key, label: label || href, href })
}

function collect(nodes, content) {
  const copy = []
  const images = []
  const links = []
  const seen = { copy: new Set(), images: new Set(), links: new Set() }
  const oldCopy = new Map(content.copy.map((item) => [item.key, item]))
  const oldImages = new Map(content.images.map((item) => [item.key, item]))
  const oldLinks = new Map(content.links.map((item) => [item.key, item]))
  walk(nodes, (node) => {
    if (node.textKey && !seen.copy.has(node.textKey)) {
      seen.copy.add(node.textKey)
      const prev = oldCopy.get(node.textKey)
      copy.push({ key: node.textKey, label: prev?.label || node.text, value: node.text })
    }
    if (node.imageKey && !seen.images.has(node.imageKey)) {
      seen.images.add(node.imageKey)
      images.push(oldImages.get(node.imageKey) || { key: node.imageKey, label: node.attrs?.alt || node.attrs?.src, src: node.attrs?.src, alt: node.attrs?.alt || '' })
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

function sectionById(main, id) {
  return (main.children || []).find((node) => node.attrs?.id === id)
}

function replaceSection(main, id, next) {
  const index = (main.children || []).findIndex((node) => node.attrs?.id === id)
  if (index < 0) throw new Error(`seção ${id} não encontrada`)
  main.children[index] = next
}

const index = data.pages.find((page) => page.slug === 'index')
const main = index.body.find((node) => node.tag === 'main')
const hero = sectionById(main, 'inicio')
const solucoes = sectionById(main, 'solucoes')
const sobre = sectionById(main, 'sobre')
const blog = sectionById(main, 'blog')
const contato = sectionById(main, 'contato')

index.title = 'Thiago Barreto | IA e Negócios'
index.description = 'IA para cortar custos e gerar caixa. Parceiro de IA na operação da sua empresa, com diagnóstico e projetos de agentes de WhatsApp, agentes internos e sistemas de gestão.'

const copy = {
  'page-t1': 'IA e Negócios',
  'page-t2': 'IA para cortar custos',
  'page-t3': 'e gerar caixa.',
  'page-t4': 'Entro na sua empresa como parceiro de IA na operação. Faço o diagnóstico, encontro onde o tempo e o dinheiro estão vazando e implemento as soluções que resolvem.',
  'page-t5': 'Solicitar diagnóstico',
  'page-t6': 'Ver como funciona',
  'page-t7': 'Painel da operação',
  'page-t42': 'O que eu implemento na sua operação.',
  'page-t43': 'Cada solução nasce do diagnóstico. Entra só o que reduz custo, libera tempo ou ajuda a gerar caixa.',
  'page-t59': 'Em toda solução.',
  'page-t415': 'Prazer,',
  'page-t416': 'Thiago Barreto.',
  'page-t417': 'Trabalho com IA e negócios. Entro na operação da empresa como parceiro para cortar custos e gerar caixa.',
  'page-t419': 'Começo pelo diagnóstico: entendo como a empresa funciona, onde a equipe perde tempo e onde o dinheiro escapa. Depois implemento a solução certa, seja um agente no WhatsApp, um assistente interno ou um sistema de gestão. E sigo junto para ajustar e evoluir o que foi implantado.',
  'page-t422': ', agência de marketing digital focada em Growth, onde atuo em projetos para empresas de diferentes portes e segmentos. É desse dia a dia que vem a visão de negócio aplicada a cada solução.',
  'page-t432': 'Solicitar diagnóstico',
  'page-t433': 'Ver na prática',
  'page-t434': 'Uma boa solução de IA equilibra três coisas.',
  'page-t436': 'Problema certo.',
  'page-t437': 'Começa pelo gargalo que custa dinheiro, não pela tecnologia.',
  'page-t439': 'Uso simples.',
  'page-t440': 'A equipe adota porque é fácil de usar no dia a dia.',
  'page-t442': 'Resultado medido.',
  'page-t443': 'Cada solução acompanha o efeito no tempo, no custo ou no caixa.',
  'page-t444': 'Ideias sobre IA',
  'page-t445': 'e negócios.',
  'page-t446': 'Conteúdo sobre operação, custos, caixa e inteligência artificial para quem dirige uma empresa.',
  'page-t448': 'Vamos encontrar onde sua empresa',
  'page-t449': 'perde tempo e caixa?',
  'page-t450': 'Conte um pouco sobre a sua operação. Eu retorno pelo WhatsApp para entender o cenário e ver se faz sentido fazermos o diagnóstico.',
  'page-t451': 'O que você quer resolver?',
  'page-t452': 'Atendimento no WhatsApp',
  'page-t453': 'Trabalho manual da equipe',
  'page-t454': 'Controle e números da operação',
  'page-t455': 'Sistema de gestão',
  'page-t456': 'Ainda não sei',
  'page-t466': 'Sobre a operação',
  'page-t467': 'Onde sua equipe perde mais tempo hoje? Duas ou três frases bastam.',
}

for (const [key, value] of Object.entries(copy)) setText(index.body, key, value)
setHref(index.body, 'page-l2', '#como-funciona')
setHref(index.body, 'page-l14', '/#contato')
setHref(index.body, 'page-l15', '#pratica')

const leadLink = find(hero.children, (node) => node.linkKey === 'page-l2')
if (leadLink) leadLink.attrs.href = '#como-funciona'

// Hero: painel da operação no lugar da vitrine de sites.
const urlText = find(hero.children, (node) => node.attrs?.id === 'url-text')
if (urlText) urlText.children = [t('Painel da operação', 'page-t7')]

const screen = find(hero.children, (node) => node.attrs?.id === 'screen')
screen.attrs['data-layout'] = 'whatsapp'
screen.children = [
  space(),
  el('div', { class: 'op-panel' }, [
    el('div', { class: 'op-kpis' }, [
      el('article', { class: 'op-kpi' }, [el('small', {}, [t('Tempo de resposta', keyT())]), el('strong', {}, [t('Segundos', keyT())]), el('span', {}, [t('Quem chama no WhatsApp', keyT())])]),
      el('article', { class: 'op-kpi' }, [el('small', {}, [t('Horas manuais', keyT())]), el('strong', {}, [t('Menos retrabalho', keyT())]), el('span', {}, [t('Tarefas repetidas da equipe', keyT())])]),
      el('article', { class: 'op-kpi' }, [el('small', {}, [t('Caixa', keyT())]), el('strong', {}, [t('Visão do dia', keyT())]), el('span', {}, [t('Números para decidir', keyT())])]),
    ]),
    el('div', { class: 'op-feed', 'data-feed': 'whatsapp' }, [
      el('p', { class: 'op-feed-k' }, [t('WhatsApp', keyT())]),
      el('p', {}, [t('Cliente pediu o status do pedido. O agente respondeu e passou para a equipe só o que precisava de uma pessoa.', keyT())]),
    ]),
    el('div', { class: 'op-feed', 'data-feed': 'interno', hidden: '' }, [
      el('p', { class: 'op-feed-k' }, [t('Operação interna', keyT())]),
      el('p', {}, [t('A equipe registra estoque e consulta o financeiro por conversa, sem copiar dados de uma planilha para outra.', keyT())]),
    ]),
    el('div', { class: 'op-feed', 'data-feed': 'painel', hidden: '' }, [
      el('p', { class: 'op-feed-k' }, [t('Painel', keyT())]),
      el('p', {}, [t('Caixa, margem e gargalos aparecem juntos, no mesmo lugar, para a decisão não esperar o fechamento da planilha.', keyT())]),
    ]),
  ]),
]

const chips = findAll(hero.children, (node) => (node.attrs?.class || '').split(' ').includes('chip'))
if (chips[0]) {
  chips[0].attrs.class = 'chip chip-perf'
  chips[0].children = [
    el('span', { class: 'chip-icon', 'aria-hidden': 'true' }, [el('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }, [el('path', { d: 'M5 12h14M13 6l6 6-6 6' })])]),
    el('span', { class: 'chip-text' }, [el('strong', {}, [t('Atendimento em segundos', 'page-t9')]), el('small', {}, [t('Resposta no WhatsApp', 'page-t10')])]),
  ]
}
if (chips[1]) {
  chips[1].attrs.class = 'chip chip-a11y'
  chips[1].children = [
    el('span', { class: 'chip-icon', 'aria-hidden': 'true' }, [el('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }, [el('path', { d: 'M4 19V5M4 19h16M8 15l3-4 3 2 4-6' })])]),
    el('span', { class: 'chip-text' }, [el('strong', {}, [t('Menos trabalho manual', 'page-t13')]), el('small', {}, [t('Números em tempo real', keyT())])]),
  ]
}

const tabs = find(hero.children, (node) => node.attrs?.id === 'tabs')
tabs.attrs['aria-label'] = 'Áreas da operação'
const tabButtons = findAll(tabs.children, (node) => node.attrs?.role === 'tab')
const tabSpec = [
  { id: 'tab-whatsapp', layout: 'whatsapp', label: 'WhatsApp', key: 'page-t17', selected: true },
  { id: 'tab-interno', layout: 'interno', label: 'Operação interna', key: 'page-t19', selected: false },
  { id: 'tab-painel', layout: 'painel', label: 'Painel', key: 'page-t22', selected: false },
]
tabButtons.forEach((button, index) => {
  const spec = tabSpec[index]
  if (!spec) {
    button.attrs.hidden = ''
    return
  }
  button.attrs.id = spec.id
  button.attrs['data-layout'] = spec.layout
  button.attrs['data-url'] = 'Painel da operação'
  button.attrs['aria-selected'] = spec.selected ? 'true' : 'false'
  button.attrs.tabindex = spec.selected ? '0' : '-1'
  delete button.attrs['aria-label']
  button.children = [t(spec.label, spec.key)]
})
if (tabButtons[3]) tabButtons[3].attrs.hidden = ''

const captions = find(hero.children, (node) => node.attrs?.id === 'tab-panel')
captions.attrs['aria-labelledby'] = 'tab-whatsapp'
captions.children = [
  space(),
  el('p', { class: 'caption is-active', 'data-caption': 'whatsapp' }, [el('strong', {}, [t('WhatsApp.', 'page-t23')]), t(' Atende, qualifica e responde em segundos. A equipe recebe só o que precisa de uma pessoa.', keyT())]),
  el('p', { class: 'caption', 'data-caption': 'interno' }, [el('strong', {}, [t('Operação interna.', 'page-t33')]), t(' Assistentes registram, consultam e executam tarefas repetidas junto com a equipe.', keyT())]),
  el('p', { class: 'caption', 'data-caption': 'painel' }, [el('strong', {}, [t('Painel.', 'page-t37')]), t(' Caixa, margem, estoque e gargalos no mesmo lugar, atualizados para decidir com dados.', keyT())]),
]

const proof = find(hero.children, (node) => (node.attrs?.class || '').split(' ').includes('proof'))
if (proof) {
  proof.children = [
    el('li', {}, [el('strong', {}, [t('Diagnóstico', keyT())]), t(' antes de qualquer implantação', keyT())]),
    el('li', {}, [el('strong', {}, [t('Brasil', keyT())]), t(' atendimento remoto', keyT())]),
  ]
}

// Soluções: quatro cards na ordem do novo posicionamento.
const track = find(solucoes.children, (node) => node.attrs?.id === 'sol-track')
const cards = (track.children || []).filter((node) => (node.attrs?.class || '').includes('sol-card'))
const cardCopy = [
  { title: 'Agentes de IA no WhatsApp', text: 'Atendem, qualificam e respondem clientes em segundos, a qualquer hora. Passam para a sua equipe só o que precisa de uma pessoa.', dialog: 'dlg-wa', inverse: false },
  { title: 'Agentes internos para a operação', text: 'Assistentes que trabalham junto com a equipe: registram informações, consultam dados, leem documentos e executam tarefas repetidas.', dialog: 'dlg-int', inverse: false },
  { title: 'Sistemas e painéis de gestão', text: 'Sistemas sob medida para organizar a operação e painéis que mostram caixa, margem, estoque e gargalos em tempo real.', dialog: 'dlg-sys', inverse: true },
  { title: 'Sites e páginas quando fazem parte da solução', text: 'Quando o projeto pede, o site, a landing page ou a área do cliente entra como uma peça da operação, ligada ao atendimento e aos dados.', dialog: 'dlg-site', inverse: false },
]
cards.forEach((card, index) => {
  const spec = cardCopy[index]
  card.attrs.class = spec.inverse ? 'sol-card sol-card--inverse' : 'sol-card'
  const title = find(card.children, (node) => (node.attrs?.class || '').includes('sol-title'))
  const text = find(card.children, (node) => (node.attrs?.class || '').includes('sol-text'))
  const open = find(card.children, (node) => (node.attrs?.class || '').includes('sol-open'))
  const art = find(card.children, (node) => (node.attrs?.class || '').split(' ').includes('art'))
  if (title) {
    title.attrs.id = `sol-${spec.dialog}-t`
    title.children = [t(spec.title, title.children.find((child) => child.textKey)?.textKey || keyT())]
  }
  if (text) text.children = [t(spec.text, text.children.find((child) => child.textKey)?.textKey || keyT())]
  if (open) {
    open.attrs.commandfor = spec.dialog
    open.attrs['aria-label'] = `Ver detalhes: ${spec.title}`
  }
  if (art) {
    art.attrs.class = `art art-op art-op-${index + 1}`
    art.children = [
      el('div', { class: 'op-mini' }, [
        el('span', {}, [t(['WhatsApp', 'Equipe', 'Painel', 'Site'][index], keyT())]),
        el('b', {}, [t(['Resposta imediata', 'Menos retrabalho', 'Caixa e margem', 'Captação ligada'][index], keyT())]),
      ]),
    ]
  }
  const article = find(card.children, (node) => node.tag === 'article')
  if (article) article.attrs['aria-labelledby'] = `sol-${spec.dialog}-t`
})

const features = findAll(solucoes.children, (node) => (node.attrs?.class || '').split(' ').includes('feat'))
const featureCopy = [
  ['Integrado', 'Conversa com os sistemas que a empresa já usa.'],
  ['Simples para a equipe', 'Feito para quem opera, sem exigir conhecimento técnico.'],
  ['Medido', 'Cada solução acompanha um indicador de tempo, custo ou caixa.'],
  ['Seguro', 'Acesso controlado e cuidado com os dados, conforme a LGPD.'],
  ['Acompanhado', 'Ajustes e evolução depois de entrar no ar.'],
  ['Sob medida', 'Desenhado a partir do processo real da empresa.'],
]
features.forEach((feat, index) => {
  const title = find(feat.children, (node) => (node.attrs?.class || '').includes('feat-t'))
  const text = find(feat.children, (node) => (node.attrs?.class || '').includes('feat-p'))
  if (title) title.children = [t(featureCopy[index][0], title.children.find((child) => child.textKey)?.textKey || keyT())]
  if (text) text.children = [t(featureCopy[index][1], keyT())]
})

function dialog(id, title, lead, paraQuem, entra, acompanha) {
  const titleKey = keyT()
  return el('dialog', { class: 'sol-dialog page-dialog', id, 'aria-labelledby': `${id}-t`, closedby: 'any' }, [
    el('h2', { class: 'sr-only', id: `${id}-t` }, [t(title, titleKey)]),
    el('div', { class: 'browser-bar page-bar' }, [
      el('span', { class: 'dots', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i')]),
      el('p', { class: 'url-text' }, [t(title, keyT())]),
      el('button', { class: 'dlg-close', type: 'button', commandfor: id, command: 'close', 'aria-label': 'Fechar' }, [t('Fechar', keyT())]),
    ]),
    el('div', { class: 'guide guide-open-static' }, [
      el('div', { class: 'guide-in' }, [
        el('p', { class: 'g-kicker' }, [t('Sobre a solução', keyT())]),
        el('h3', { class: 'g-title' }, [t(title, keyT())]),
        el('p', { class: 'g-lead' }, [t(lead, keyT())]),
        el('h4', {}, [t('Para quem é', keyT())]),
        el('p', {}, [t(paraQuem, keyT())]),
        el('h4', {}, [t('O que entra', keyT())]),
        el('ul', { role: 'list' }, entra.map((item) => el('li', {}, [t(item, keyT())]))),
        el('h4', {}, [t('O que acompanhamos', keyT())]),
        el('ul', { role: 'list' }, acompanha.map((item) => el('li', {}, [t(item, keyT())]))),
        el('div', { class: 'g-prazo' }, [
          el('span', { class: 'g-prazo-k' }, [t('Próximo passo', keyT())]),
          el('b', {}, [t('Definido no diagnóstico', keyT())]),
          el('a', { class: 'g-prazo-l', href: '#como-funciona' }, [t('Ver como funciona', keyT())]),
        ]),
        el('a', { class: 'btn', href: '/#contato' }, [t('Solicitar diagnóstico', keyT())]),
      ]),
    ]),
  ])
}

solucoes.children = solucoes.children.filter((node) => node.tag !== 'dialog')
solucoes.children.push(
  dialog('dlg-wa', 'Agentes de IA no WhatsApp', 'Atendem, qualificam e respondem clientes em segundos, a qualquer hora.', 'Empresas em que o cliente chama no WhatsApp e espera tempo demais por uma resposta.', ['Resposta imediata para quem chama.', 'Qualificação e encaminhamento do lead.', 'Integração com agenda, CRM e sistemas que você já usa.'], ['Tempo de primeira resposta', 'Leads encaminhados para a equipe', 'Conversas resolvidas sem fila']),
  dialog('dlg-int', 'Agentes internos para a operação', 'Assistentes que trabalham junto com a equipe e tiram o trabalho repetido do caminho.', 'Empresas em que pessoas qualificadas gastam horas copiando dados, conferindo planilhas e refazendo tarefas.', ['Lançamentos e registros feitos por conversa, texto, áudio ou foto.', 'Consulta rápida a estoque, financeiro e clientes.', 'Menos retrabalho e menos dependência de planilha.'], ['Horas manuais da equipe', 'Retrabalho', 'Adoção pelo time']),
  dialog('dlg-sys', 'Sistemas e painéis de gestão', 'Sistemas sob medida e painéis que mostram a operação em tempo real.', 'Empresas com números espalhados entre planilhas, sistemas e conversas.', ['Processos da empresa em um só lugar.', 'Indicadores atualizados para decidir com dados.', 'Integração entre as áreas.'], ['Caixa', 'Margem', 'Estoque e gargalos']),
  dialog('dlg-site', 'Sites e páginas quando fazem parte da solução', 'O site entra como peça da operação, ligado ao atendimento e aos dados.', 'Projetos em que a captação ou a área do cliente precisa conversar com o restante da operação.', ['Captação ligada direto ao agente de WhatsApp.', 'Área do cliente para reduzir chamados.'], ['Contatos gerados', 'Chamados evitados', 'Uso da área do cliente']),
)

const gargalos = el('section', { class: 'section gaps', id: 'gargalos', 'aria-labelledby': 'gap-title' }, [
  space(),
  el('div', { class: 'wrap' }, [
    space(),
    el('div', { class: 'section-head reveal' }, [
      el('h2', { class: 'section-title', id: 'gap-title' }, [t('Onde sua empresa perde tempo e dinheiro.', keyT())]),
      el('p', { class: 'section-intro' }, [t('Na maioria das empresas, o caixa não trava por falta de venda. Trava em gargalos da operação que quase ninguém mede.', keyT())]),
    ]),
    space(),
    el('ol', { class: 'gap-grid', role: 'list' }, [
      ['Lead que esfria no WhatsApp.', 'O cliente chama, espera horas por resposta e fecha com quem respondeu primeiro.'],
      ['Equipe cara em trabalho manual.', 'Pessoas qualificadas gastam horas copiando dados, conferindo planilhas e refazendo tarefas repetidas.'],
      ['Decisão no achismo.', 'Os números estão espalhados entre planilhas, sistemas e conversas, e ninguém consegue cruzar tudo na hora certa.'],
      ['Processo que depende de uma pessoa.', 'Quando alguém falta, a operação para, porque o conhecimento está na cabeça de quem executa.'],
    ].map((item, index) => el('li', { class: 'gap-card reveal', style: `--i:${index}` }, [
      el('span', { class: 'gap-n', 'aria-hidden': 'true' }, [t(String(index + 1).padStart(2, '0'), keyT())]),
      el('h3', {}, [t(item[0], keyT())]),
      el('p', {}, [t(item[1], keyT())]),
    ]))),
    el('p', { class: 'gap-close reveal' }, [t('Antes de buscar mais vendas, vale estancar esse vazamento.', keyT())]),
  ]),
])

const como = el('section', { class: 'section process', id: 'como-funciona', 'aria-labelledby': 'how-title' }, [
  space(),
  el('div', { class: 'wrap' }, [
    space(),
    el('div', { class: 'section-head reveal' }, [
      el('h2', { class: 'section-title', id: 'how-title' }, [t('Como funciona trabalhar comigo.', keyT())]),
      el('p', { class: 'section-intro' }, [t('Você sabe o que acontece em cada etapa e decide o próximo passo com clareza.', keyT())]),
    ]),
    space(),
    el('ol', { class: 'how-grid', role: 'list' }, [
      ['Diagnóstico.', 'Entendo como a empresa opera hoje: atendimento, processos, sistemas e números. Você recebe um mapa dos gargalos e das oportunidades de IA, em ordem de impacto no custo e no caixa.'],
      ['Projeto.', 'Implemento as soluções priorizadas, integro com o que já existe e coloco a equipe para usar.'],
      ['Parceria.', 'Continuo junto da operação: acompanho os resultados, ajusto o que foi implantado e identifico as próximas melhorias.'],
    ].map((item, index) => el('li', { class: 'how-card reveal', style: `--i:${index}` }, [
      el('span', { class: 'how-n', 'aria-hidden': 'true' }, [t(String(index + 1).padStart(2, '0'), keyT())]),
      el('h3', {}, [t(item[0], keyT())]),
      el('p', {}, [t(item[1], keyT())]),
    ]))),
    el('p', { class: 'how-note reveal' }, [t('Depois do diagnóstico, você segue com um projeto pontual ou com uma parceria mensal.', keyT())]),
    el('p', { class: 'how-cta reveal' }, [el('a', { class: 'btn', href: '/#contato' }, [t('Solicitar diagnóstico', keyT())])]),
  ]),
])

const pratica = el('section', { class: 'section projects', id: 'pratica', 'aria-labelledby': 'pj-title' }, [
  space(),
  el('div', { class: 'wrap' }, [
    space(),
    el('div', { class: 'section-head reveal' }, [
      el('h2', { class: 'section-title', id: 'pj-title' }, [t('Na prática.', 'page-t195')]),
      el('p', { class: 'section-intro' }, [t('Soluções de IA e sistemas aplicados na operação de empresas reais.', 'page-t196')]),
    ]),
    space(),
    el('div', { class: 'case-grid-home' }, [
      el('article', { class: 'case-home reveal' }, [
        el('p', { class: 'pj-tags' }, [el('span', { class: 'pj-type' }, [t('Sistemas e painéis', keyT())])]),
        el('h3', {}, [t('Sistema de gestão com assistente de IA para uma indústria de polpas', keyT())]),
        el('p', {}, [t('Estoque, produção e financeiro em um só lugar, com assistente que registra e consulta informações pela operação.', keyT())]),
      ]),
      el('article', { class: 'case-home reveal' }, [
        el('p', { class: 'pj-tags' }, [el('span', { class: 'pj-type' }, [t('Sistemas e painéis', keyT())])]),
        el('h3', {}, [t('Portal do cliente para uma rede de saúde auditiva', keyT())]),
        el('p', {}, [t('O cliente acompanha pontos, bônus e garantias em um só lugar.', keyT())]),
      ]),
      el('article', { class: 'case-home reveal' }, [
        el('p', { class: 'pj-tags' }, [el('span', { class: 'pj-type' }, [t('Agentes de IA', keyT())])]),
        el('h3', {}, [t('Agente de IA para uso interno', keyT())]),
        el('p', {}, [t('Consultas e tarefas da equipe resolvidas por conversa.', keyT())]),
      ]),
    ]),
    space(),
    el('details', { class: 'legacy-sites' }, [
      el('summary', {}, [t('Sites e páginas entregues', keyT())]),
      el('div', { class: 'pj-filters' }, [
        el('div', { class: 'pj-group seg seg--sil', role: 'group', 'aria-label': 'Filtrar por tipo', id: 'pj-tipo' }, [
          el('span', { class: 'seg-thumb', 'aria-hidden': 'true' }),
          el('button', { class: 'pj-chip', type: 'button', 'data-v': 'todos', 'aria-pressed': 'true' }, [t('Todos', 'page-t197')]),
          el('button', { class: 'pj-chip', type: 'button', 'data-v': 'institucional', 'aria-pressed': 'false' }, [t('Sites institucionais', 'page-t198')]),
          el('button', { class: 'pj-chip', type: 'button', 'data-v': 'landing', 'aria-pressed': 'false' }, [t('Landing pages', 'page-t199')]),
          el('button', { class: 'pj-chip', type: 'button', 'data-v': 'contato', 'aria-pressed': 'false' }, [t('Páginas de contato', 'page-t200')]),
        ]),
        el('p', { class: 'pj-count', id: 'pj-count', 'aria-live': 'polite' }),
      ]),
      el('ul', { class: 'pj-grid', id: 'pj-grid', role: 'list' }),
      el('noscript', {}, [t('Ative o JavaScript para ver os sites e páginas entregues.', 'page-t201')]),
      el('div', { class: 'pj-more' }, [
        el('button', { class: 'pj-more-btn', type: 'button', id: 'pj-more', 'aria-controls': 'pj-grid', hidden: '' }, [t('Ver todos os projetos', 'page-t202')]),
      ]),
    ]),
    el('div', { class: 'pj-quotes', id: 'pj-quotes', hidden: '' }, [
      el('h3', { class: 'pj-quotes-t' }, [t('O que dizem os clientes', 'page-t203')]),
      el('ul', { id: 'pj-quotes-l', role: 'list' }),
    ]),
    el('div', { class: 'pj-end reveal' }, [
      el('h3', {}, [t('Sua operação pode ser a próxima.', 'page-t204')]),
      el('p', {}, [t('Conte onde sua empresa perde tempo hoje.', 'page-t205')]),
      el('a', { class: 'btn', href: '/#contato' }, [t('Solicitar diagnóstico', 'page-t206')]),
    ]),
  ]),
])

// Mantém a janela de case dos sites, para os 12 projetos continuarem abrindo.
const oldProjects = sectionById(main, 'projetos')
const caseDialog = find(oldProjects.children, (node) => node.attrs?.id === 'case')
const caseTemplate = find(oldProjects.children, (node) => node.tag === 'template')
if (caseDialog) pratica.children.push(caseDialog)
if (caseTemplate) pratica.children.push(caseTemplate)

const faq = el('section', { class: 'section faq-home', id: 'faq', 'aria-labelledby': 'faq-title' }, [
  space(),
  el('div', { class: 'wrap' }, [
    space(),
    el('div', { class: 'section-head reveal' }, [
      el('h2', { class: 'section-title', id: 'faq-title' }, [t('Perguntas frequentes.', keyT())]),
    ]),
    el('div', { class: 'faq-list' }, [
      ['Preciso trocar os sistemas que já uso?', 'Não necessariamente. Sempre que possível, a solução é integrada ao que a empresa já usa, como WhatsApp, planilhas e sistemas de gestão.'],
      ['Minha empresa é pequena. Faz sentido?', 'Faz, quando existe trabalho manual repetido, demora no atendimento ou falta de visão dos números. O diagnóstico mostra se há ganho real.'],
      ['A IA vai substituir minha equipe?', 'O objetivo é tirar da equipe o trabalho repetitivo, para que as pessoas usem o tempo no que exige decisão e relacionamento com o cliente.'],
      ['Quanto tempo leva para ver resultado?', 'Depende do gargalo e da solução. O prazo é definido no diagnóstico, junto com o indicador que será acompanhado.'],
      ['Como funciona a parceria mensal?', 'Depois da implantação, sigo acompanhando a operação, ajustando as soluções e propondo as próximas melhorias. O formato é combinado após o diagnóstico.'],
      ['Vocês ainda fazem sites?', 'Sites e páginas entram quando fazem parte de uma solução maior, como captação ligada ao atendimento ou área do cliente.'],
      ['Atende empresas fora de Goiânia?', 'Sim. Atendo empresas de todo o Brasil, de forma remota.'],
    ].map((item) => el('details', { class: 'faq-item' }, [
      el('summary', {}, [t(item[0], keyT())]),
      el('p', {}, [t(item[1], keyT())]),
    ]))),
  ]),
])

// Sobre: tira os números antigos e inclui o atendimento remoto.
const stats = find(sobre.children, (node) => (node.attrs?.class || '').split(' ').includes('ab-stats'))
if (stats) {
  const body = find(sobre.children, (node) => (node.attrs?.class || '').split(' ').includes('ab-body'))
  body.children = body.children.filter((node) => node !== stats)
  const cta = find(body.children, (node) => (node.attrs?.class || '').split(' ').includes('ab-cta'))
  const remote = el('p', { class: 'ab-remote' }, [t('Atendo empresas de todo o Brasil, de forma remota.', keyT())])
  const ctaIndex = body.children.indexOf(cta)
  body.children.splice(ctaIndex < 0 ? body.children.length : ctaIndex, 0, remote)
}

// Contato: novo campo opcional e novos valores dos chips.
const radios = findAll(contato.children, (node) => node.tag === 'input' && node.attrs?.name === 'tipo')
const radioValues = ['whatsapp', 'manual', 'numeros', 'sistema', '?']
radios.forEach((input, index) => { input.attrs.value = radioValues[index] })
const fields = find(contato.children, (node) => (node.attrs?.class || '').split(' ').includes('ct-fields'))
const phoneField = findAll(fields.children, (node) => node.attrs?.id === 'ct-telefone')[0]
const phoneWrap = fields.children.find((node) => find([node], (child) => child.attrs?.id === 'ct-telefone'))
const companyKey = keyT()
const company = el('div', { class: 'field' }, [
  el('label', { for: 'ct-empresa' }, [t('Nome da empresa', companyKey), t(' (opcional)', keyT())]),
  el('input', { type: 'text', id: 'ct-empresa', name: 'empresa', autocomplete: 'organization' }),
  el('p', { class: 'field-helper', id: 'ct-empresa-h', 'aria-live': 'polite' }),
])
const phoneIndex = fields.children.indexOf(phoneWrap)
fields.children.splice(phoneIndex + 1, 0, space(), company)
const msg = find(contato.children, (node) => node.attrs?.id === 'ct-msg')
if (msg) msg.attrs.placeholder = 'Ex.: a equipe perde tempo respondendo as mesmas perguntas no WhatsApp.'

// Reordena a home.
const keep = (main.children || []).filter((node) => node.tag === 'section')
const byId = Object.fromEntries(keep.map((node) => [node.attrs.id, node]))
main.children = [
  space(),
  space(),
  byId.inicio,
  space(),
  gargalos,
  space(),
  byId.solucoes,
  space(),
  como,
  space(),
  pratica,
  space(),
  byId.sobre,
  space(),
  faq,
  space(),
  byId.contato,
  space(),
  byId.blog,
  space(),
]

collect(index.body, index.content)
// Religa os links novos criados nas seções.
walk(index.body, (node) => {
  if (node.tag === 'a' && node.attrs?.href && !node.linkKey) {
    node.linkKey = keyL()
    index.content.links.push({ key: node.linkKey, label: node.attrs.href, href: node.attrs.href })
  }
})
collect(index.body, index.content)

function updateChrome(nodes, content, map, hrefs) {
  for (const [key, value] of Object.entries(map)) setText(nodes, key, value)
  for (const [key, href] of Object.entries(hrefs)) setHref(nodes, key, href)
  collect(nodes, content)
}

const headerMap = {
  'header-t3': 'IA e Negócios',
  'header-t5': 'Como funciona',
  'header-t6': 'Na prática',
  'header-t10': 'Solicitar diagnóstico',
  'header-t12': 'Como funciona',
  'header-t13': 'Na prática',
  'header-t17': 'Solicitar diagnóstico',
}
const headerHrefs = {
  'header-l4': '#como-funciona',
  'header-l5': '#pratica',
  'header-l11': '#como-funciona',
  'header-l12': '#pratica',
}
updateChrome(data.site.header, data.site.content, headerMap, headerHrefs)

// Reordena o menu: Soluções, Como funciona, Na prática, Sobre, Blog, Contato.
function reorderNav(list) {
  if (!list?.children) return
  const items = list.children.filter((node) => node.tag === 'li')
  const spaces = list.children.filter((node) => !node.tag)
  const label = (item) => find(item.children, (node) => node.textKey)?.text
  const order = ['Soluções', 'Como funciona', 'Na prática', 'Sobre', 'Blog', 'Contato']
  const sorted = order.map((name) => items.find((item) => label(item) === name)).filter(Boolean)
  if (sorted.length === items.length) list.children = sorted.flatMap((item, index) => index ? [spaces[0] || space(), item] : [item])
}
walk(data.site.header, (node) => {
  if (node.attrs?.class === 'nav-links' || (node.tag === 'ul' && find(node.children, (child) => child.attrs?.href === '#como-funciona'))) reorderNav(node)
})

const footerMap = {
  'footer-t5': 'Vamos construir uma operação',
  'footer-t6': 'mais enxuta.',
  'footer-t7': 'Solicitar diagnóstico',
  'footer-t9': 'Thiago Barreto | IA e Negócios. Parceiro de IA na sua operação.',
  'footer-t12': 'Como funciona',
  'footer-t13': 'Na prática',
  'footer-t18': 'Agentes de IA no WhatsApp',
  'footer-t19': 'Agentes internos',
  'footer-t20': 'Sistemas e painéis',
  'footer-t21': 'Sites e páginas',
}
const footerHrefs = {
  'footer-l4': '#como-funciona',
  'footer-l5': '#pratica',
}
updateChrome(data.site.footer, data.site.content, footerMap, footerHrefs)
walk(data.site.footer, (node) => {
  if (node.attrs?.['aria-label']?.includes('—')) node.attrs['aria-label'] = 'Thiago Barreto, voltar ao início'
})
walk(data.site.footer, (node) => {
  if (node.tag === 'ul' && find(node.children, (child) => child.linkKey === 'footer-l3')) {
    const items = node.children.filter((child) => child.tag === 'li')
    const label = (item) => find(item.children, (child) => child.textKey)?.text
    const order = ['Soluções', 'Como funciona', 'Na prática', 'Sobre', 'Blog', 'Contato']
    const sorted = order.map((name) => items.find((item) => label(item) === name)).filter(Boolean)
    if (sorted.length === items.length) node.children = sorted
  }
})
collect([...data.site.header, ...data.site.footer], data.site.content)

const blogPage = data.pages.find((page) => page.slug === 'blog')
blogPage.title = 'IA e negócios para quem dirige uma empresa'
blogPage.description = 'Conteúdo sobre operação, custos, caixa e inteligência artificial para quem dirige uma empresa. Ideias práticas de IA e negócios.'
setText(blogPage.body, 'page-t2', 'IA e negócios')
setText(blogPage.body, 'page-t3', 'para quem dirige uma empresa.')
setText(blogPage.body, 'page-t4', 'Conteúdo sobre operação, custos, caixa e inteligência artificial para quem dirige uma empresa.')
collect(blogPage.body, blogPage.content)

for (const slug of ['privacidade', 'termos', 'cookies']) {
  const page = data.pages.find((item) => item.slug === slug)
  setText(page.body, 'page-t3', 'IA e Negócios')
  walk(page.body, (node) => {
    if (node.attrs?.['aria-label']?.includes('Desenvolvimento web')) node.attrs['aria-label'] = node.attrs['aria-label'].replace('Desenvolvimento web', 'IA e Negócios')
  })
  collect(page.body, page.content)
}

const priv = data.pages.find((page) => page.slug === 'privacidade')
setText(priv.body, 'page-t18', 'O responsável pelas decisões sobre o tratamento dos dados neste site é Thiago Barreto, profissional de IA e negócios, no endereço ')
setText(priv.body, 'page-t25', 'O formulário de contato pede o que você quer resolver, nome, telefone, nome da empresa (opcional), como você conheceu meu trabalho e uma descrição da operação. O telefone é validado no navegador e não entra na prévia nem na mensagem do WhatsApp. O site não envia o formulário a um servidor próprio; a mensagem só é transmitida depois que você confirma o envio no WhatsApp.')
collect(priv.body, priv.content)

const termos = data.pages.find((page) => page.slug === 'termos')
setText(termos.body, 'page-t19', 'Este site apresenta o trabalho de Thiago Barreto em IA e negócios, exemplos de soluções e meios de contato. Para dúvidas sobre o site, use o ')
collect(termos.body, termos.content)

fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`)
console.log('Rebrand aplicado em', file)
