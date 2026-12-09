/**
 * Perfis públicos da mesma pessoa e da mesma marca.
 * Preencha a URL quando o perfil existir. Valor vazio não entra no JSON-LD.
 * O site não mostra estes links em nenhum outro lugar; o Instagram é o único confirmado.
 */
export const SAME_AS = {
  instagram: 'https://www.instagram.com/thbarreto_s/',
  linkedin: '',
  github: '',
}

export const sameAsLinks = () => Object.values(SAME_AS).map((url) => url.trim()).filter(Boolean)
