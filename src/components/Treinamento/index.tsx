import type { Cartao as CartaoDados, Passo as PassoDados, Treinamento } from '@/lib/treinamentos/tipos'
import { PROMPT_LONGO } from '@/lib/treinamentos/tipos'
import { GUIA_SCRIPT } from './script'

const Seta = () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
  <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
</svg>

function Cartao({ cartao, id }: { cartao: CartaoDados; id: string }) {
  const longo = cartao.prompt.length > PROMPT_LONGO
  return <article className="tr-cartao">
    <div className="tr-cartao-topo">
      {cartao.selo && <span className="tr-selo tr-selo--p" aria-hidden="true">{cartao.selo}</span>}
      <div>
        <h3>{cartao.selo && <span className="sr-only">{cartao.selo}. </span>}{cartao.titulo}</h3>
        {cartao.etiqueta && <p className="tr-etiqueta">{cartao.etiqueta}</p>}
      </div>
    </div>
    {cartao.nota && <p className="tr-nota">{cartao.nota}</p>}
    <div className={longo ? 'tr-prompt tr-prompt--longo' : 'tr-prompt'} id={id} data-fechado={longo ? '' : undefined}>{cartao.prompt}</div>
    {longo && <button type="button" className="tr-dobrar" aria-expanded="false" aria-controls={id} data-dobrar="">
      <span className="tr-dobrar-mais">Ver prompt completo</span><span className="tr-dobrar-menos">Recolher prompt</span><Seta />
    </button>}
    <button type="button" className="tr-copiar" data-copiar={id}>
      <span className="tr-copiar-rotulo">{cartao.botao}</span>
      <span className="tr-copiar-ok">Copiado!</span>
      <span className="tr-copiar-erro">Selecione o texto e copie</span>
    </button>
  </article>
}

function Passo({ passo }: { passo: PassoDados }) {
  return <details className="tr-passo" id={passo.id}>
    <summary>
      <span className={passo.extra ? 'tr-selo tr-selo--extra' : 'tr-selo'} aria-hidden="true">{passo.selo}</span>
      <h2>{!passo.extra && <span className="sr-only">Passo {passo.selo}: </span>}{passo.titulo}</h2>
      <span className="tr-seta"><Seta /></span>
    </summary>
    <div className="tr-passo-corpo">
      <p className="tr-resumo">{passo.resumo}</p>
      {passo.cartoes.map((cartao, i) => <Cartao key={i} cartao={cartao} id={`${passo.id}-prompt-${i + 1}`} />)}
      {passo.dica && <aside className="tr-dica">
        <h3>{passo.dica.titulo}</h3>
        <ul>{passo.dica.itens.map((item) => <li key={item.rotulo}><b>{item.rotulo}:</b> {item.texto}</li>)}</ul>
      </aside>}
    </div>
  </details>
}

/** Guia do aluno: topo curto e um passo recolhível por seção. O comportamento fica em ./script.ts. */
export function GuiaTreinamento({ treinamento, nonce }: { treinamento: Treinamento; nonce?: string }) {
  return <>
    <header className="tr-topo">
      <div className="tr-largura">
        <h1>{treinamento.titulo}</h1>
        <p>{treinamento.instrucao}</p>
      </div>
    </header>
    <main className="tr-largura tr-passos">
      {treinamento.passos.map((passo) => <Passo key={passo.id} passo={passo} />)}
    </main>
    <p className="sr-only" role="status" data-aviso="" suppressHydrationWarning />
    <script nonce={nonce} dangerouslySetInnerHTML={{ __html: GUIA_SCRIPT }} />
  </>
}
