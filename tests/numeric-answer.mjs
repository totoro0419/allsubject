// Run after node studio/build.mjs. Exercise the app's actual evaluator and published keys.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const read = (file) => fs.readFileSync(new URL('../' + file + '.js', import.meta.url), 'utf8')
const env = vm.createContext({ units: [], guides: [] })
env.window = env
for (const file of 'scope math science japanese society kanji map math-guide jp-guide rs-guide lab challenge movies/bank'.split(
  ' ',
)) {
  vm.runInContext(read(file), env)
}
const app = read('app')
const matches = vm.runInContext(
  app.slice(app.indexOf('const norm ='), app.indexOf('let startTime')) + '\nmatches',
  env,
)
let checks = 0
function check(q, good, bad) {
  for (const [items, ok] of [
    [good, true],
    [bad, false],
  ]) {
    for (const v of items) {
      assert.equal(matches(v, q[1], q), ok, q[0] + ' / ' + v)
      checks++
    }
  }
}
const questions = [...env.units, ...env.challenges].flatMap((u) => u.qs)
for (const q of questions) {
  if (q[1].startsWith('※')) continue
  check(q, q[1].split('|'), ['', ...(q[5]?.opts?.slice(1) || [])])
}
for (const [label, key, wrong1, wrong2] of Object.values(env.stepsByQuestion)) {
  check([label, key, , , , { opts: [key, wrong1, wrong2] }], [key], [wrong1, wrong2])
}
const film = (id) => questions.find((q) => q[5]?.film === id && !q[5].opts)
check(film('R01-breath'), ['11ml', '11 mL', '22/2'], ['11L', '11m'])
check(
  film('M02-fraction'),
  ['１／６ｍ', '2/12', '６分の１', '2 / 12 m'],
  ['1/0', '0/0', '1/6cm', '0.16666666666666666', '1/6/1'],
)
check(
  film('M08-0'),
  ['10.50', '21/2日', '１０．５ 日'],
  ['10.50000000000000001', '10.5秒', '1 0.5', '1、0.5'],
)
check(film('M11-point'), ['5/2', '５／２秒'], ['5/20', '5/2分'])
check(film('M11-2'), ['３００', '300㎠', '300cm²'], ['300cm', '300cm³'])
check(film('E03-0'), ['−4', '-8/2', '－４．０'], ['+4', '--4'])
check(film('M17-0'), ['１１０１'], ['1101.0', '2202/2', '13'])
check(env.units.find((u) => u.id === 'M02').qs[0], ['３／４'], ['0.75', '42/56', '6/8'])
check(['約分した分数または整数', '1/2'], ['1/2'], ['2/4', '0.5'])
check(['四捨五入して小数第１位までの概数', '1.0'], ['1.0'], ['1', '1.00', '2/2'])
check(['小数で答えよう', '0.5'], ['0.5'], ['1/2'])
check(['指定形式の確認', '3', , , , { strict: true }], ['3'], ['6/2'])
check(['選択問題', '2', , , , { opts: ['2', '2.0'] }], ['2'], ['2.0'])
check(['文章', '光合成|こうごうせい'], ['光合成。', 'こうごうせい'], ['呼吸'])
console.log('Answer checks:', checks, 'including published keys, alternatives and option distractors')
