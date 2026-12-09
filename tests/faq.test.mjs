import test from 'node:test'
import assert from 'node:assert/strict'
import { SAME_AS, sameAsLinks } from '../src/lib/entity.ts'
import { faqItems, faqPage } from '../src/lib/faq.ts'
import { editorialKey } from '../src/lib/revised.ts'

test('sameAs keeps the known Instagram profile and skips empty placeholders', () => {
  assert.equal(SAME_AS.instagram, 'https://www.instagram.com/thbarreto_s/')
  assert.equal(SAME_AS.linkedin, '')
  assert.equal(SAME_AS.github, '')
  assert.deepEqual(sameAsLinks(), ['https://www.instagram.com/thbarreto_s/'])
})

test('faq items drop blanks and the page is omitted when nothing remains', () => {
  assert.deepEqual(faqItems(null), [])
  assert.deepEqual(faqItems([{ question: '  ', answer: 'x' }, { question: 'Pergunta?', answer: ' Resposta. ' }]), [{ question: 'Pergunta?', answer: 'Resposta.' }])
  assert.equal(faqPage([], 'https://thbarreto.com.br/blog/a#faq'), undefined)
  const page = faqPage([{ question: 'Pergunta?', answer: 'Resposta.' }], 'https://thbarreto.com.br/blog/a#faq')
  assert.equal(page['@type'], 'FAQPage')
  assert.equal(page.mainEntity[0].acceptedAnswer.text, 'Resposta.')
})

test('a faq edit counts as a revision of the post', () => {
  const base = { title: 'Um', content: { root: { children: [] } }, faq: [] }
  const next = { ...base, faq: [{ question: 'Pergunta?', answer: 'Resposta.' }] }
  assert.notEqual(editorialKey(base), editorialKey(next))
})
