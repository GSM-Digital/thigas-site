import { agentesDeIa3ads } from './agentes-de-ia-3ads'
import type { Treinamento } from './tipos'

/** Treinamentos publicados em treinamento.<domínio>/<slug>. Para um novo, crie o arquivo nesta pasta e acrescente aqui. */
const TREINAMENTOS: readonly Treinamento[] = [agentesDeIa3ads]

export const TREINAMENTO_SLUGS = TREINAMENTOS.map((treinamento) => treinamento.slug)
export const getTreinamento = (slug: string) => TREINAMENTOS.find((treinamento) => treinamento.slug === slug)
