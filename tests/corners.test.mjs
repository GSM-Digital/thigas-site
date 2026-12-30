import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { TARGETS, build, boost } from '../scripts/build-corners.mjs'

const read = (file) => fs.readFileSync(file, 'utf8')

test('G2 corner files are up to date with the site CSS (npm run build:corners)', () => {
  for (const target of TARGETS) {
    const css = build(target)
    for (const file of [target.out, target.copy].filter(Boolean)) assert.equal(read(file), css, `${file} desatualizado: rode npm run build:corners`)
  }
})

test('G2 corners are progressive enhancement without clipping', () => {
  const css = read('src/components/Document/corners.css')
  assert.match(css, /^@supports \(corner-shape: squircle\) \{/m)
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /clip-path|mask/)
  // fora do @supports não há nada: navegadores antigos mantêm os cantos redondos
  assert.equal(css.replace(/\/\*[\s\S]*?\*\//g, '').trim().split('@supports').length, 2)
})

test('circles and pills stay round; cards get the compensated squircle', () => {
  const css = read('src/components/Document/corners.css')
  assert.match(css, /\.btn:not\(#\\#g2\) \{ border-radius: var\(--radius-pill\); corner-shape: round \}/)
  assert.match(css, /\.icon-btn:not\(#\\#g2\) \{ border-radius: 50%; corner-shape: round \}/)
  assert.match(css, /\.gal-btn:not\(#\\#g2\) \{ border-radius: 50%; corner-shape: round \}/)
  assert.match(css, /\.sol-card:not\(#\\#g2\) \{ border-radius: var\(--radius-xl\); corner-shape: squircle \}/)
  assert.match(css, /--radius-xl: calc\(1\.75rem\*var\(--g2-k\)\)/)
  assert.match(css, /--radius-pill: 61\.25rem/)
})

test('the layer is loaded by every public document but not by the Payload admin', () => {
  assert.match(read('src/components/Document/index.tsx'), /import '\.\/corners\.css'/)
  assert.match(read('src/app/not-found.tsx'), /corners\.css/)
  for (const file of fs.readdirSync('src/app/(payload)', { recursive: true }).filter((f) => /\.(tsx?|css)$/.test(f))) {
    assert.doesNotMatch(read(`src/app/(payload)/${file}`), /corners\.css|corner-shape/)
  }
  for (const page of ['institucional', 'landing', 'loja', 'portal']) assert.match(read(`public/sims/${page}.html`), new RegExp(`assets/corners-${page}\\.css`))
})

test('specificity boost goes before pseudo-elements', () => {
  assert.equal(boost('.a::before, .b:hover'), '.a:not(#\\#g2)::before,.b:hover:not(#\\#g2)')
  assert.equal(boost('.x:not(.y)::after'), '.x:not(.y):not(#\\#g2)::after')
})
