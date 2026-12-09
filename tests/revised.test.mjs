import test from 'node:test'
import assert from 'node:assert/strict'
import { editorialKey, pageLastModified, pickRelated, revisionDate, revisedAt, sameDay } from '../src/lib/revised.ts'

const text = (value) => ({ root: { children: [{ type: 'paragraph', children: [{ type: 'text', text: value }] }] } })
const link = (slug) => ({ root: { children: [{ type: 'link', fields: { doc: { relationTo: 'posts', value: { slug } } }, children: [{ type: 'text', text: 'veja' }] }] } })

test('editorial key ignores the cover and changes when a link is added', () => {
  const base = { title: 'Um', excerpt: 'Dois', content: text('veja') }
  assert.equal(editorialKey(base), editorialKey({ ...base, featuredImage: 4 }))
  assert.notEqual(editorialKey(base), editorialKey({ ...base, content: link('outro') }))
  assert.notEqual(editorialKey(base), editorialKey({ ...base, title: 'Outro' }))
})

test('revision date skips the launch burst and keeps a later edit', () => {
  const published = '2026-09-27T15:00:00.000Z'
  const launch = '2026-10-06T18:34:25.000Z'
  const edited = '2026-12-01T14:00:00.000Z'
  const key = editorialKey({ title: 'Um', content: text('texto') })
  const changed = editorialKey({ title: 'Um', content: text('texto novo') })
  assert.equal(revisionDate(published, [
    { at: launch, key },
    { at: '2026-10-06T18:34:26.000Z', key: changed },
  ]), published)
  assert.equal(revisionDate(published, [
    { at: launch, key },
    { at: edited, key: changed },
  ]), edited)
  assert.equal(revisionDate(published, [{ at: launch, key }, { at: edited, key }]), published)
})

test('revisedAt prefers the editorial date over the publication date', () => {
  assert.equal(revisedAt({ publishedAt: '2026-09-27T15:00:00.000Z' }), '2026-09-27T15:00:00.000Z')
  assert.equal(revisedAt({ dateModified: '2026-12-01T14:00:00.000Z', publishedAt: '2026-09-27T15:00:00.000Z' }), '2026-12-01T14:00:00.000Z')
})

test('same day follows America/Sao_Paulo, not UTC', () => {
  assert.equal(sameDay('2026-09-27T15:00:00.000Z', '2026-09-28T01:30:00.000Z'), true)
  assert.equal(sameDay('2026-09-27T15:00:00.000Z', '2026-09-27T02:00:00.000Z'), false)
})

test('home and blog follow the newest post; legal pages keep their own date', () => {
  const page = '2026-10-06T18:34:23.692Z'
  const post = new Date('2026-12-01T14:00:00.000Z')
  assert.equal(pageLastModified('index', page, post).toISOString(), post.toISOString())
  assert.equal(pageLastModified('blog', page, post).toISOString(), post.toISOString())
  assert.equal(pageLastModified('privacidade', page, post).toISOString(), new Date(page).toISOString())
  assert.equal(pageLastModified('index', '2026-12-02T00:00:00.000Z', post).toISOString(), '2026-12-02T00:00:00.000Z')
})

test('related posts put the same category first and stop at three', () => {
  const posts = [
    { id: 1, category: 1 },
    { id: 2, category: 2 },
    { id: 3, category: 1 },
    { id: 4, category: 1 },
    { id: 5, category: 3 },
    { id: 6, category: 1 },
  ]
  assert.deepEqual(pickRelated(posts, { id: 1, category: 1 }).map((post) => post.id), [3, 4, 6])
  assert.deepEqual(pickRelated(posts, { id: 2, category: { id: 2 } }).map((post) => post.id), [1, 3, 4])
})
