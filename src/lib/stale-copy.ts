/**
 * Decide se o valor salvo no banco é um texto anterior ao posicionamento novo (e pode dar lugar ao texto do layout)
 * ou uma edição feita no painel (e deve ficar).
 *
 * Anterior é:
 * - igual a um dos textos anteriores conhecidos (site antigo ou prévia antes da repaginada); ou
 * - só as primeiras frases inteiras de um texto anterior conhecido, quando o layout mudou o texto dessa chave.
 *   O banco compartilhado guarda versões assim, recortadas no fim de uma frase (ex.: "Cada projeto começa pelo
 *   objetivo do negócio." sem "A tecnologia vem depois, na medida certa."). Continua sendo a copy do site antigo.
 *
 * Qualquer outro valor conta como edição. Chaves cujo texto não mudou no layout nunca usam a regra das frases,
 * para não desfazer um corte feito de propósito num texto que continua valendo.
 */
const normalize = (value: string) => value.replace(/\s+/g, ' ').trim()

/** `value` são as primeiras frases inteiras de `previous` (termina em . ! ou ? e o resto começa numa frase nova). */
export function isLeadingSentences(value: string, previous: string): boolean {
  const head = normalize(value)
  const full = normalize(previous)
  if (!head || head.length >= full.length || !/[.!?]$/.test(head)) return false
  return full.startsWith(head) && full.charAt(head.length) === ' '
}

export function isStaleValue(value: string, previous: string[], next: string): boolean {
  if (!previous.length || value === next || previous.includes(value)) return true
  // Só recortes de um texto anterior que o layout substituiu: se o texto anterior continua igual ao do layout, o
  // corte foi uma edição de propósito.
  return previous.some((before) => normalize(before) !== normalize(next) && isLeadingSentences(value, before))
}
