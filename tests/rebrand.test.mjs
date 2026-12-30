import test from 'node:test'
import assert from 'node:assert/strict'
import { isLeadingSentences, isStaleValue } from '../src/lib/stale-copy.ts'

const OLD = 'Cada projeto começa pelo objetivo do negócio. A tecnologia vem depois, na medida certa.'
const NEW = 'Cada solução nasce do diagnóstico. Só entra o que corta custo, libera tempo ou gera caixa.'

test('the first whole sentences of a previous text count as previous text', () => {
  assert.equal(isLeadingSentences('Cada projeto começa pelo objetivo do negócio.', OLD), true)
  assert.equal(isLeadingSentences('Cada projeto começa', OLD), false)
  assert.equal(isLeadingSentences('Cada projeto começa pelo objetivo do', OLD), false)
  assert.equal(isLeadingSentences(OLD, OLD), false)
})

test('the overlay shows the new text over previous texts, even trimmed at a sentence', () => {
  assert.equal(isStaleValue(OLD, [OLD], NEW), true)
  assert.equal(isStaleValue('Cada projeto começa pelo objetivo do negócio.', [OLD], NEW), true)
  assert.equal(isStaleValue(NEW, [OLD], NEW), true)
  assert.equal(isStaleValue('qualquer valor', [], NEW), true)
  // Texto do site antigo recortado, quando a prévia já tinha o texto atual.
  assert.equal(isStaleValue('Cada projeto começa pelo objetivo do negócio.', [OLD, NEW], NEW), true)
})

test('panel edits stay', () => {
  assert.equal(isStaleValue('Texto escrito no painel.', [OLD], NEW), false)
  assert.equal(isStaleValue('Cada projeto começa pelo objetivo do negócio. E termina no caixa.', [OLD], NEW), false)
  // Chave que o rebrand não mudou: um corte feito no painel continua valendo.
  assert.equal(isStaleValue('Cada projeto começa pelo objetivo do negócio.', [OLD], OLD), false)
})
