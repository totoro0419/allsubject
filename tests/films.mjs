// Verify the exact files included in Pages, not the source objects in memory.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const env = vm.createContext({ units: [], guides: [], icons: {} })
env.window = env
for (const f of 'scope math science japanese society kanji map math-guide jp-guide rs-guide lab movies/index movies/bank cinema'.split(
  ' ',
)) {
  vm.runInContext(fs.readFileSync(f + '.js', 'utf8'), env)
}
const engine = vm.runInContext('Cinema', env)
globalThis.jpMap = env.jpMap
const { units, films, subjectArt } = env
let draws = 0,
  count = 0,
  ask = 0,
  problems = 0,
  errs = [],
  fcount = 0,
  different = 0
const pre = process.argv.includes('--preview')
const assertAt = (ok, ...reason) => {
  if (!ok) errs.push(reason.join(' '))
}
const nonempty = (a) => a.every((x) => typeof x === 'string' && x.trim().length)
const unique = (a) => new Set(a).size === a.length
const qseen = new Set(),
  eseen = new Set()
for (let u of units) {
  if (pre && !fs.existsSync('movies/' + u.id + '.json')) continue
  const lectures = JSON.parse(fs.readFileSync('movies/' + u.id + '.json'))
  const draw = (await import('../movies/' + subjectArt[u.id[0]] + '-art.mjs')).default
  assert(lectures.length)
  for (const l of lectures) {
    const key = l.id,
      meta = films[key],
      { scenes } = l
    if (!meta && pre) continue
    fcount++
    assertAt(meta?.unit === u.id && meta.id === key && /^[EJSRM]\d{2}-[\w-]+$/.test(key), key, 'key')
    assertAt(nonempty([l.title, l.goal, l.example]), key, 'empty field')
    assertAt(!eseen.has(l.example), key, 'repeated example', l.example)
    eseen.add(l.example)
    assertAt(scenes.length >= 4 && scenes.some((s) => s.question) && meta.n >= 1, key, 'structure')
    const tl = engine.timeline(l)
    assertAt(tl.total > 0 && tl.chapters.length === scenes.length, key, 'timeline')
    let changing = false
    for (const [i, s] of scenes.entries()) {
      count++
      assertAt(nonempty([s.title, s.text]), key, i, 'caption')
      if (s.question) {
        ask++
        assertAt(
          s.question.length === 5 && nonempty(s.question) && unique(s.question.slice(1, 4)),
          key,
          i,
          'question',
        )
      }
      const tick = (t) => draw(s.art, t, l, i)
      try {
        const initial = tick(0)
        for (const t of [0.13, 0.51, 0.79, 1]) {
          const svg = tick(t)
          draws++
          assertAt(svg.length > 25 && !/NaN|Infinity|undefined|<script/i.test(svg), key, i, 'bad SVG', t)
          if (initial !== svg) changing = true
          const c = tl.chapters[i]
          const at = engine.position(tl, c.start + (c.end - c.start) * Math.min(0.999, t))
          assertAt(at.scene.i === i && at.cue.text.trim(), key, i, 'seek')
        }
        assertAt(initial === tick(0), key, i, 'non deterministic')
      } catch (e) {
        assertAt(false, key, i, e.message)
      }
    }
    assertAt(changing, key, 'no change')
    different += Number(changing)
    for (let i = meta.qi; i < meta.qi + meta.n; i++) {
      problems++
      const q = u.qs[i],
        m = q?.[5]
      assertAt(m?.film === key && nonempty(q.slice(0, 4)), key, i, 'exercise')
      assertAt(!qseen.has(q[0]), key, 'same question')
      qseen.add(q[0])
      if (m?.opts)
        assertAt(
          m.opts[0] === q[1] && unique(m.opts) && m.opts.length >= 2 && nonempty(m.opts),
          key,
          i,
          'options',
        )
      if (m?.kind === '記述') assertAt(m.rubric?.length >= 2 && nonempty(m.rubric), key, i, 'rubric')
    }
    for (let i = meta.ci; i < meta.ci + meta.nc; i++)
      assertAt(nonempty(u.cards[i].slice(0, 2)), key, i, 'card')
  }
}
console.log({
  lectures: fcount,
  scenes: count,
  questions: ask,
  exercises: problems,
  frames: draws,
  changing: different,
  errors: errs.length,
})
if (!pre) assert.equal(fcount, Object.keys(films).length)
if (errs.length) {
  console.log([...new Set(errs)].slice(0, 35))
  process.exitCode = 1
}
