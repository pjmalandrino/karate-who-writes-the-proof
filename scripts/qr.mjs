// Styled QR codes for the speaker slide: node scripts/qr.mjs -> public/qr/*.svg
// Error correction H (30%), logo knocked out of the centre, white card with its own quiet zone.
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { encode } from 'uqr'

const here = new URL('.', import.meta.url)
const read = f => fs.readFileSync(new URL(`logos/${f}`, here))
const f = n => +n.toFixed(3)

// module shapes: (x, y, on) => path data, `on(x, y)` tells whether a neighbour is dark
const circle = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0z`
const shapes = {
  dots: (x, y) => circle(x + 0.5, y + 0.5, 0.46),
  // horizontal strokes, like test lanes
  strokes: (x, y, on) => {
    if (on(x - 1, y)) return ''
    let n = 1
    while (on(x + n, y)) n++
    return `M${x + 0.45} ${y + 0.08}h${f(n - 0.9)}a.42 .42 0 0 1 0 .84h${f(-(n - 0.9))}a.42 .42 0 0 1 0 -.84z`
  },
  // soft tiles, like page blocks
  tiles: (x, y) => `M${f(x + 0.3)} ${f(y + 0.04)}h.4a.26 .26 0 0 1 .26 .26v.4a.26 .26 0 0 1 -.26 .26h-.4a.26 .26 0 0 1 -.26 -.26v-.4a.26 .26 0 0 1 .26 -.26z`,
  // lattice of alternating triangles
  triangles: (x, y) => (x + y) % 2
    ? `M${f(x + 0.5)} ${f(y - 0.1)}L${f(x + 1.1)} ${f(y + 1)}H${f(x - 0.1)}z`
    : `M${f(x - 0.1)} ${y}H${f(x + 1.1)}L${f(x + 0.5)} ${f(y + 1.1)}z`,
}

const rr = (x, y, s, r) => `M${x + r} ${y}h${s - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${s - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(s - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(s - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`

// logos are drawn in a unit box centred on 0,0
const ph = JSON.parse(fs.readFileSync(createRequire(import.meta.url).resolve('@iconify-json/ph/icons.json')))
const karate = read('karate.svg').toString().match(/<g>[\s\S]*<\/g>/)[0]
const logos = {
  linkedin: `<g color="#0A66C2" transform="scale(${1.1 / 256}) translate(-128 -128)">${ph.icons['linkedin-logo-fill'].body}</g>`,
  karate: `<g transform="scale(${1.12 / 16}) translate(-8 -8)">${karate}</g>`,
  'docling-studio': `<image x="-.66" y="-.68" width="1.32" height="1.32" href="data:image/png;base64,${read('docling-studio.png').toString('base64')}"/>`,
  // the Tetra mark (llvq-tetra, docs/brand/svg/favicon.svg)
  'llvq-tetra': `<g transform="scale(${1.0 / 24}) translate(-12 -13)"><path fill="#B4502D" d="M12 3 L22.392 21 L19.621 21 L12 7.8 L4.379 21 L1.608 21 Z"/><path fill="#17171B" d="M12 11 L17.774 21 L15.002 21 L12 15.8 L8.998 21 L6.226 21 Z"/></g>`,
}

const codes = {
  linkedin: { url: 'https://www.linkedin.com/in/pier-jean-malandrino', shape: 'dots', ink: '#1f4fd1', eye: '#13151a', r: 2.4 },
  karate: { url: 'https://karatelabs.io', shape: 'strokes', ink: '#13151a', eye: '#13151a', r: 1 },
  'docling-studio': { url: 'https://github.com/scub-france/docling-Studio', shape: 'tiles', ink: '#d9590b', eye: '#13151a', r: 1.8 },
  'llvq-tetra': { url: 'https://github.com/pjmalandrino/llvq-tetra', shape: 'triangles', ink: '#b4502d', eye: '#17171b', r: 0.2 },
}

const out = new URL('../public/qr/', here)
fs.mkdirSync(out, { recursive: true })
for (const [name, c] of Object.entries(codes)) {
  const { data, size } = encode(c.url, { ecc: 'H', border: 0 })
  const mid = size / 2, hole = size * 0.135, Q = 3, total = size + 2 * Q
  const inEye = (x, y) => (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7)
  const on = (x, y) => x >= 0 && y >= 0 && x < size && y < size && data[y][x] && !inEye(x, y)
    && Math.hypot(x + 0.5 - mid, y + 0.5 - mid) > hole + 0.4
  let d = ''
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (on(x, y)) d += shapes[c.shape](x, y, on)
  let eyes = '', pupils = ''
  for (const [x, y] of [[0, 0], [size - 7, 0], [0, size - 7]]) {
    eyes += rr(x, y, 7, c.r) + rr(x + 1, y + 1, 5, Math.max(0.1, c.r - 0.9))
    pupils += rr(x + 2, y + 2, 3, Math.min(1.5, c.r * 0.6))
  }
  fs.writeFileSync(new URL(`${name}.svg`, out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-Q} ${-Q} ${total} ${total}"><rect x="${-Q}" y="${-Q}" width="${total}" height="${total}" rx="2.4" fill="#fff"/><path fill="${c.ink}" d="${d}"/><path fill="${c.eye}" fill-rule="evenodd" d="${eyes}"/><path fill="${c.ink}" d="${pupils}"/><g transform="translate(${mid} ${mid}) scale(${f(hole * 1.75)})">${logos[name]}</g></svg>\n`)
  console.log(name, size, c.url)
}
