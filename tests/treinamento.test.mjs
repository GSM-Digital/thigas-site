import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { TREINAMENTO_ROUTE, slugTreinamento, isRotaInternaTreinamento, isTreinamentoHost } from '../src/lib/treinamentos/rota.ts'
import { agentesDeIa3ads } from '../src/lib/treinamentos/agentes-de-ia-3ads.ts'

const slugs = [agentesDeIa3ads.slug]

test('only the treinamento subdomain is routed to the training guides', () => {
  for (const host of ['treinamento.thbarreto.com.br', 'TREINAMENTO.thbarreto.com.br', 'treinamento.localhost:3500']) assert.ok(isTreinamentoHost(host), host)
  for (const host of ['thbarreto.com.br', 'www.thbarreto.com.br', 'localhost:3500', '', null, undefined, 'meutreinamento.com.br']) assert.ok(!isTreinamentoHost(host), String(host))
})

test('the subdomain serves known slugs and 404s everything else, including the root', () => {
  assert.equal(slugTreinamento('/agentes-de-ia-3ads', slugs), 'agentes-de-ia-3ads')
  assert.equal(slugTreinamento('/agentes-de-ia-3ads/', slugs), 'agentes-de-ia-3ads')
  for (const path of ['/', '/outro-treinamento', '/agentes-de-ia-3ads/x', '/gestao', '/api/users', '/blog', `${TREINAMENTO_ROUTE}/agentes-de-ia-3ads`]) {
    assert.equal(slugTreinamento(path, slugs), null, path)
  }
})

test('next.config.mjs rewrites the subdomain with the same host rule and internal route', () => {
  const config = fs.readFileSync(path.resolve(import.meta.dirname, '../next.config.mjs'), 'utf8')
  assert.ok(config.includes(`const TREINAMENTO_ROUTE = '${TREINAMENTO_ROUTE}'`))
  const host = new RegExp(`^${config.match(/const TREINAMENTO_HOST = '(.+)'/)[1].replace(/\\\\/g, '\\')}$`)
  assert.ok(host.test('treinamento.thbarreto.com.br'))
  assert.ok(!host.test('thbarreto.com.br') && !host.test('www.thbarreto.com.br'))
})

test('the internal route is recognised so the main domain can hide it', () => {
  assert.ok(isRotaInternaTreinamento(TREINAMENTO_ROUTE))
  assert.ok(isRotaInternaTreinamento(`${TREINAMENTO_ROUTE}/agentes-de-ia-3ads`))
  assert.ok(!isRotaInternaTreinamento(`${TREINAMENTO_ROUTE}-x`))
  assert.ok(!isRotaInternaTreinamento('/blog'))
})

test('the 3ADS guide keeps the QR code anchors and follows the writing rules', () => {
  assert.deepEqual(agentesDeIa3ads.passos.map((passo) => passo.id), ['etapa-1-importar', 'etapa-2-entrevista', 'etapa-3-tarefas', 'bonus-entrevista-avancada'])
  const visible = JSON.stringify(agentesDeIa3ads)
  assert.doesNotMatch(visible, /—|…|\.\.\./)
  assert.doesNotMatch(visible, /\bpra\b/i)
  for (const passo of agentesDeIa3ads.passos) assert.ok(passo.cartoes.length > 0, passo.id)
})
