// Run at project root: node tests/audit.cjs
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict')
const env = vm.createContext({ units: [], guides: [] })
env.window = env
for (const file of [
  'scope',
  'math',
  'science',
  'japanese',
  'society',
  'kanji',
  'map',
  'math-guide',
  'jp-guide',
  'rs-guide',
  'lab',
  'challenge',
  'reading',
])
  vm.runInContext(fs.readFileSync(file + '.js', 'utf8'), env)
let { units, scope, kanji, readingTexts, challenges } = env
assert.equal(units.length, 57)
const seen = new Set(),
  cards = new Set(),
  ids = new Set()
function check(id, path = []) {
  assert(scope[id] && !path.includes(id), id)
  scope[id][2].forEach((pre) => check(pre, path.concat(id)))
}
const ledger = [
  '# 単元と教材の対応',
  '',
  '作成基準日 2026-12-26。各IDの演習・カードはアプリ内の表示順。末尾の列は設計上の項目名が講義・例・演習・カードの文中に完全一致しなかったもの。言い換えや表記違いも含む。文字列一致だけで内容の充足を判定できない。',
  '',
  '|ID|講義|前提|演習|カード|要照合の語|',
  '|---|---|---|---:|---:|---|',
]
for (let u of units) {
  check(u.id)
  assert(!ids.has(u.id))
  ids.add(u.id)
  for (let k of ['title', 'why', 'lesson', 'example', 'solution']) assert(u[k]?.trim(), u.id + ' ' + k)
  assert(u.qs.length >= 5 && u.cards.length)
  for (let q of u.qs) {
    assert(q.length >= 4 && q.slice(0, 4).every((x) => x?.trim()), u.id)
    assert(!seen.has(q[0]), q[0])
    seen.add(q[0])
  }
  for (let c of u.cards) {
    assert(c[0]?.trim() && c[1]?.trim() && !cards.has(c[0]), c[0])
    cards.add(c[0])
  }
  let gaps = scope[u.id][0]
    .split('、')
    .filter((s) => !JSON.stringify([u, ...env.guides.filter((g) => g[0] === u.id)]).includes(s))
  ledger.push(
    '|' +
      [u.id, u.title, scope[u.id][2].join('・'), u.qs.length, u.cards.length, gaps.join('、')].join('|') +
      '|',
  )
}
assert.equal(env.jpMap.locations.length, 47)
assert.equal(kanji.length, 2052)
assert.equal(new Set(kanji.filter((_, i) => i % 2).map((c) => c[1])).size, 1026)
for (let [id, , title, paras, qs] of readingTexts) {
  for (let [q, refs, ans, rubric, why, max] of qs) {
    assert(
      id &&
        q &&
        ans &&
        why &&
        rubric.length &&
        refs.every((r) => paras[r - 1]) &&
        Array.from(ans).length <= (max ?? Infinity),
      title,
    )
  }
}
for (let c of challenges) assert(ids.has(c.id) && c.qs.every((q) => q.length >= 4))
for (let k of 'MEJRS') {
  let a = units.filter((u) => u.id[0] === k)
  console.log(k, a.length, a.flatMap((u) => u.qs).length, a.flatMap((u) => u.cards).length)
}
console.log(
  'Questions',
  seen.size,
  'cards',
  cards.size,
  'kanji',
  kanji.length,
  'reading',
  readingTexts.flatMap((x) => x[4]).length,
  'challenge',
  challenges.flatMap((x) => x.qs).length,
)
fs.writeFileSync('coverage.md', ledger.join('\n') + '\n')

for (let g of env.guides)
  assert(ids.has(g[0]) && g.length === 5 && g.every((x) => x?.trim()), JSON.stringify(g))
console.log('Guides', ...'MEJRS'.split('').map((k) => env.guides.filter((g) => g[0][0] === k).length))
