/**
 * Formato de um guia de treinamento (treinamento.<domínio>/<slug>). Cada treinamento é um arquivo nesta pasta,
 * registrado em `index.ts`. Campos opcionais só aparecem na página quando preenchidos: nada de espaço vazio.
 */

/** Um prompt para o aluno copiar. */
export type Cartao = {
  /** Quadrado numerado ao lado do título ("1A", "3B"). Sem selo quando o passo tem um único prompt. */
  selo?: string
  titulo: string
  /** Onde ou quando rodar ("Rodar no assistente antigo"). */
  etiqueta?: string
  /** Instrução curta antes do prompt. */
  nota?: string
  /** Texto copiado, exatamente como o aluno deve colar. */
  prompt: string
  /** Texto do botão ("Copiar prompt de exportação"). */
  botao: string
}

/** Lista de dicas em caixa destacada (por exemplo, os caminhos nativos de importação). */
export type Dica = { titulo: string; itens: { rotulo: string; texto: string }[] }

/** Seção recolhível. O `id` é a âncora usada pelos QR codes (#etapa-1-importar). */
export type Passo = {
  id: string
  /** Conteúdo do quadrado azul: "1", "2", "+". */
  selo: string
  /** Passo complementar (bônus): quadrado escuro. */
  extra?: boolean
  titulo: string
  resumo: string
  cartoes: Cartao[]
  dica?: Dica
}

export type Treinamento = {
  slug: string
  /** Título da aba do navegador. */
  tituloPagina: string
  titulo: string
  instrucao: string
  passos: Passo[]
}

/** Prompts com mais caracteres que isto aparecem recolhidos (o botão de copiar continua visível). */
export const PROMPT_LONGO = 600
