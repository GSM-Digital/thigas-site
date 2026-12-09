export type FaqItem = { question: string; answer: string }

/** Itens com pergunta e resposta. Linha vazia ou pela metade não aparece e não entra no JSON-LD. */
export function faqItems(faq?: { question?: string | null; answer?: string | null }[] | null): FaqItem[] {
  return (faq || []).flatMap((item) => {
    const question = item.question?.trim() || ''
    const answer = item.answer?.trim() || ''
    return question && answer ? [{ question, answer }] : []
  })
}

/** FAQPage do schema.org. Sem itens, não há o que publicar. */
export function faqPage(items: FaqItem[], id: string) {
  if (!items.length) return undefined
  return {
    '@type': 'FAQPage', '@id': id,
    mainEntity: items.map((item) => ({
      '@type': 'Question', name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}
