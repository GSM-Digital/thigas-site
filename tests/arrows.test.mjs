import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const read = (file) => fs.readFileSync(file, 'utf8')
const proto = read('src/generated/prototype.json')
const css = read('public/css/styles.css')
const sound = read('public/js/press-sound.js')

test('round prev/next arrows use the silicone class the click sound already listens for', () => {
  for (const name of ['blog-arrow sil', 'gal-btn sil', 'bar-btn sil', 'bar-btn bar-fwd sil']) {
    assert.ok(proto.includes(`"class": "${name}"`), name)
  }
  assert.equal(proto.includes('"class": "bar-btn bar-reload sil"'), false)
  assert.match(sound, /closest\('\.sil,\.ct-chip'\)/)
  assert.match(sound, /\[disabled\],\[aria-disabled="true"\],\[inert\]/)
  assert.match(css, /button\.blog-arrow\.sil:disabled[\s\S]*cursor:not-allowed/)
  assert.match(css, /button\.blog-arrow\.sil:active:not\(:disabled\)[\s\S]*var\(--neu-in-deep\)/)
  assert.match(css, /prefers-reduced-motion:reduce\)\{button\.blog-arrow\.sil/)
})
