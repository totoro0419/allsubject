import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const work = vm.createContext({ units: [], guides: [] })
work.window = work
for (const source of 'scope math science japanese society kanji map lab math-guide jp-guide rs-guide challenge reading'.split(
  ' ',
))
  vm.runInContext(fs.readFileSync(source + '.js', 'utf8'), work)
const { units, guides, kanji, readingTexts, challenges, scope } = work
// Each persisted viewing position in the first film release was an absolute
// second. Keep the original chapter boundary when a lesson gets a new opening.
const previous = JSON.parse(fs.readFileSync('studio/time-v1.json', 'utf8'))
function legacyMap(id, scenes) {
  const before = previous[id] || []
  const questions = scenes.flatMap((s, i) => (s.question ? [i] : []))
  let q = 0
  return before.map(([title, end, asked], i) => {
    const nth = before.slice(0, i).filter((s) => s[0] === title).length
    const matches = scenes.flatMap((s, k) => (s.title === title ? [k] : []))
    const target = asked
      ? questions[q++]
      : i === 0
        ? 0
        : i === before.length - 1
          ? scenes.length - 1
          : (matches[nth] ?? matches.at(-1))
    return [end, target ?? Math.round(((scenes.length - 1) * i) / (before.length - 1))]
  })
}
const preview = process.argv.includes('--preview')
const connections = {},
  prompts = {},
  byUnit = {},
  catalog = {},
  bank = {},
  seen = new Set(units.flatMap((u) => u.qs.map((x) => x[0]))),
  fronts = new Set(units.flatMap((u) => u.cards.map((x) => x[0])))
const stages = { M: 'math', E: 'math', S: 'social', R: 'science', J: 'japanese' }
const folder = 'movies/'
fs.mkdirSync(folder, { recursive: true })
// Remove only obsolete generated files from older preview builds.
for (const source of ['social-land.mjs', 'social-past.mjs', 'social-public.mjs', 'japanese-more.mjs']) {
  fs.rmSync(folder + source, { force: true })
}
const write = (file, val) =>
  fs.writeFileSync(folder + file, typeof val === 'string' ? val : JSON.stringify(val))
const csv = (a) =>
  a.map((row) => row.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\n') + '\n'
const coverage = [
  [
    '単元',
    '講義ID',
    '講義',
    '前提単元',
    '目標',
    '代表例題',
    '場面',
    '発問',
    '追加演習',
    '第一手',
    '記述',
    '追加カード',
  ],
]
const inventory = [
  [
    '単元',
    '分野内テーマ',
    '本講義原稿',
    '補講原稿',
    '映像',
    '例題',
    '既存演習',
    '読解',
    '大問小問',
    '追加演習',
    'うち第一手',
    'うち記述',
    '従来カード',
    '漢字読み',
    '漢字書き',
    '追加カード',
    '既存のうち第一手',
  ],
]
for (const source of new Set(Object.values(stages))) {
  if (preview && !fs.existsSync('studio/' + source + '.mjs')) continue
  Object.assign(connections, (await import('./' + source + '-links.mjs')).default)
  if (fs.existsSync('studio/' + source + '-prompts.mjs')) {
    const items = (await import('./' + source + '-prompts.mjs')).default
    for (const [key, v] of Object.entries(items)) {
      const [id, i] = key.split(':')
      const u = units.find((u) => u.id === id)
      assert(stages[id[0]] === source && u?.qs[i] && !prompts[key], key)
      assert(
        v.length === 5 && v.every((x) => x.trim()) && new Set(v.slice(1, 4)).size === 3,
        key + ' invalid choices',
      )
      prompts[key] = v
    }
  }
  const build = (await import('./' + source + '.mjs')).default
  const lectures = build(units, guides, readingTexts)
  for (const l of lectures) {
    const { id, title, goal, example, scenes, problems, cards = [] } = l
    const unit = id.split('-')[0],
      u = units.find((u) => u.id === unit)
    assert(u && stages[unit[0]] === source && !catalog[id], id)
    const group = (bank[unit] ??= { qs: [], cards: [] })
    const qi = u.qs.length + group.qs.length,
      ci = u.cards.length + group.cards.length
    const qidx = scenes.findIndex((s) => s.question)
    const first = scenes.findIndex((s) => /第一手|着眼|最初の|注目|図の両端|差の正体/.test(s.title))
    for (const [q, answer, reason, hint, kind, options, h2, h3, pair] of problems) {
      if (seen.has(q)) console.warn('repeated question', id, q)
      seen.add(q)
      const opts = kind !== '記述' && options?.length ? [answer, ...options] : null
      const concise = String(answer).match(
        /^([0-9０-９.−+\-/]+)(?:円|分|秒|人|点|枚|個|通り|倍|本|日|歳|台|冊|匹|cm²|cm³|cm|m|kg|g|km|L|mL|度|％|%)$/,
      )
      const self = !opts && !concise && !/^[0-9０-９.−+\-/]+$/.test(answer)
      group.qs.push([
        q,
        (self ? '※' : '') + answer + (concise && !opts ? '|' + concise[1] : ''),
        reason,
        hint,
        null,
        {
          kind,
          film: id,
          opts,
          rubric: kind === '記述' ? options : null,
          hints: [hint, h2, h3].filter(Boolean),
          pair,
        },
      ])
    }
    for (const c of cards) {
      if (fronts.has(c[0])) console.warn('repeated card', id, c[0])
      fronts.add(c[0])
      group.cards.push(c)
    }
    const legacy = legacyMap(id, scenes)
    const mappedQuestions = Object.fromEntries(
      (previous[id] || []).flatMap((s, i) => (s[2] ? [[i, legacy[i][1]]] : [])),
    )
    catalog[id] = {
      mappedQuestions,
      id,
      unit,
      title,
      goal,
      qi,
      ci,
      n: problems.length,
      nc: cards.length,
      first: first < 0 ? Math.min(scenes.length - 1, Math.max(0, qidx + 1)) : first,
      steps: scenes.length,
    }
    ;(byUnit[unit] ??= []).push({ id, title, goal, example, scenes, legacy })
    coverage.push([
      unit,
      id,
      title,
      scope[unit][2].join('・'),
      goal,
      example,
      scenes.length,
      scenes.filter((s) => s.question).length,
      problems.length,
      problems.filter((x) => x[4] === '第一手').length,
      problems.filter((x) => x[4] === '記述').length,
      cards.length,
    ])
  }
}
for (const u of units) {
  const id = u.id,
    a = byUnit[id] || [],
    b = bank[id] || { qs: [], cards: [] }
  if (!preview) {
    assert(a.length, id)
    assert(connections[id]?.length === u.qs.length, id + ' question mapping')
    for (const target of connections[id]) assert(catalog[target]?.unit === id, id + ' target ' + target)
  }
  if (a.length) write(id + '.json', a)
  const readings = readingTexts.filter((r) => r[0] === id).flatMap((r) => r[4]).length
  const sets = challenges.filter((c) => c.id === id).flatMap((c) => c.qs).length
  const k = id === 'J01' ? kanji.length / 2 : 0
  inventory.push([
    id,
    u.title,
    1,
    guides.filter((g) => g[0] === id).length,
    a.length,
    new Set(a.map((x) => x.example)).size,
    u.qs.length,
    readings,
    sets,
    b.qs.length,
    b.qs.filter((q) => q[5].kind === '第一手').length,
    b.qs.filter((q) => q[5].kind === '記述').length,
    u.cards.length,
    k,
    k,
    b.cards.length,
    Object.keys(prompts).filter((x) => x.startsWith(id + ':')).length,
  ])
}
for (const file of fs.readdirSync('studio').filter((x) => x.endsWith('-art.mjs')))
  fs.copyFileSync('studio/' + file, folder + file)
write(
  'index.js',
  'window.baseFilm=' +
    JSON.stringify(connections) +
    ';window.films=' +
    JSON.stringify(catalog) +
    ';window.subjectArt=' +
    JSON.stringify(stages) +
    ';\n',
)
write(
  'bank.js',
  'window.stepsByQuestion=' +
    JSON.stringify(prompts) +
    ';{const extra=(' +
    JSON.stringify(bank) +
    ');for(const u of window.units){const more=extra[u.id];if(more){u.qs.push(...more.qs);u.cards.push(...more.cards)}}}\n',
)
if (!preview) {
  fs.writeFileSync('docs/renewal/curriculum-coverage.csv', csv(coverage))
  fs.writeFileSync('docs/renewal/content-inventory.csv', csv(inventory))
}
for (const key of ['ME', 'R', 'J', 'S', 'MERJS']) {
  const rows = inventory.slice(1).filter((x) => key.includes(x[0][0]))
  console.log(
    key,
    inventory[0]
      .slice(4)
      .map((t, i) => t + rows.reduce((n, r) => n + r[i + 4], 0))
      .join(' '),
  )
}
// A content fingerprint invalidates the PWA shell and the optional film cache as one set.
const { createHash } = await import('node:crypto')
const digest = createHash('sha256')
for (const file of [
  ...fs.readdirSync('.').filter((f) => /\.(html|js|svg|css|webmanifest)$/.test(f)),
  'rs-notes.md',
  ...fs
    .readdirSync(folder)
    .filter((f) => f !== 'version.js')
    .map((f) => folder + f),
].sort()) {
  digest.update(file)
  digest.update(fs.readFileSync(file))
}
write('version.js', 'self.lessonRelease=' + JSON.stringify(digest.digest('hex').slice(0, 16)))
