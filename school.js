// The unit code is the durable join between old records, the film library and exercises.
const domains = {
  M: [
    ['数と規則', 1, 4],
    ['文章題・割合', 5, 9],
    ['速さとグラフ', 10, 11],
    ['平面・立体図形', 12, 15],
    ['場合の数と推理', 16, 17],
  ],
  E: [['発展プログラム', 1, 6]],
  R: [
    ['生物', 1, 3],
    ['物質・熱', 4, 6],
    ['力・電気・光', 7, 9],
    ['地球と宇宙', 10, 12],
    ['実験の読み方', 13, 13],
  ],
  J: [
    ['漢字・語彙・文法', 1, 4],
    ['文章を読む', 5, 8],
    ['解答を組み立てる', 9, 9],
  ],
  S: [
    ['地理', 1, 4],
    ['歴史', 5, 9],
    ['公民', 10, 11],
    ['時事・資料', 12, 12],
  ],
}
const filmList = (u) => Object.values(films).filter((m) => m.unit === u)
function domain(id) {
  return domains[id[0]].find(([, a, b]) => +id.slice(1) >= a && +id.slice(1) <= b)[0]
}
function filmLine(f, i) {
  const p = state.watch?.[f.id],
    seen = p?.finished
      ? '最後まで視聴'
      : p?.at
        ? p.revision === 2
          ? '続き ' + Cinema.format(p.at)
          : '続きから'
        : ''
  return link(
    'watch/' + f.id,
    '<span class="num">' +
      (i == null ? ic('play') : String(i + 1).padStart(2, '0')) +
      '</span><div><strong>' +
      esc(f.title) +
      '</strong>' +
      sub(esc(f.goal)) +
      '</div><span class="film-status">' +
      esc(seen) +
      '</span>' +
      ic('go', 18),
    'item film-line',
  )
}
function filmMarks() {
  const saved = Object.values(films).filter(
    (f) => state.watch?.[f.id]?.star && (!state.hideE || !f.id.startsWith('E')),
  )
  return saved.length ? section('保存した授業') + list(saved.map((f) => filmLine(f)).join('')) : ''
}
function subjects(current) {
  return (
    '<div class="subject-strip">' +
    ['M', 'R', 'J', 'S']
      .map((s) => {
        const group = s === 'M' && !state.hideE ? [...course(s), ...course('E')] : course(s),
          n = group.reduce((n, u) => n + filmList(u.id).length, 0)
        return (
          '<a ' +
          color(s) +
          ' class="' +
          (s === current ? 'chosen' : '') +
          '" href="#learn/' +
          s +
          '">' +
          picture(s) +
          '<div>' +
          names[s] +
          sub(group.length + '単元 ・ ' + n + '授業') +
          '</div>' +
          ic('go', 16) +
          '</a>'
        )
      })
      .join('') +
    '</div>'
  )
}
function dashboard() {
  const intended = suggested(),
    d = dueKeys().length
  const last = Object.hasOwn(films, state.lastFilm) && films[state.lastFilm]
  const recent = last && !(last.id[0] === 'E' && state.hideE)
  const f = recent ? last : state.last || state.goal.length ? filmList(intended.id)[0] : films['M10-meet']
  const label = recent ? '前回の続き' : state.goal.length ? '家族からの課題' : 'おすすめの授業'
  const now = f || Object.values(films)[0]
  const { id, title, unit, goal } = now,
    k = id[0]
  const tab = state.watch?.[id]?.at
  queueMicrotask(async () => {
    const node = $('#preview')
    if (!node) return
    try {
      const [l, draw] = await Cinema.getFilm(id)
      if (!node.isConnected) return
      const tl = Cinema.timeline(l),
        resume = Cinema.restoreTime(l, tl, state.watch?.[id] || {}),
        { scene, t } = Cinema.position(
          tl,
          resume || tl.chapters[1].start + 0.62 * (tl.chapters[1].end - tl.chapters[1].start),
        )
      node.innerHTML = draw(scene.art, t, l, scene.i)
      node.closest('a').querySelector('.timecode').textContent =
        (resume ? Cinema.format(resume) + ' / ' : '') + Cinema.format(tl.total)
    } catch {
      node.parentElement.hidden = true
    }
  })
  return `<div class="library"><div class="row home-line"><h1>学習</h1><div class="flex">${link('record', ic('record', 19) + ' 学習記録', 'link')}${btn('minutes', ic('time', 17) + state.minutes + '分', 'link')}</div></div>
 ${subjects()}
 <div class="home-cols">
 <section><div class="row strip-label"><h2>${label}</h2>${link('learn/all', 'すべての単元 ' + ic('go', 16), 'link')}</div>
 <div class="featured" ${color(k)}>
  <a href="#watch/${id}" class="film-image" aria-label="映像授業を開く"><svg id="preview" viewBox="0 0 640 340" aria-hidden="true"></svg><span class="timecode"></span></a>
  <div class="feature-info"><span class="tag">${names[k]}　/　${domain(unit)}</span><h2>${esc(title)}</h2><p>${esc(goal)}</p>
  <div class="flex">${link('watch/' + id, ic('play', 18) + (tab ? '続きを見る' : '授業を見る'), 'primary')}${link('unit/' + unit, '単元へ ' + ic('go', 16), 'link')}</div></div>
 </div></section>
 <section><h2 class="strip-label">今日のメニュー</h2>
 <div class="activities">
 ${state.test ? link('test', ic('test') + (state.test.done ? '採点結果を見る' : 'テストを再開') + ic('go', 16)) : ''}
 ${btn('start', ic('learn') + '<div>学習を始める' + sub(esc(intended.title)) + '</div>' + ic('go', 16))}
 ${link('test/first', ic('spark') + '<div>第一手を考える' + sub('単元名を隠して出題') + '</div>' + ic('go', 16))}
 ${link(d ? 'deck/due' : 'review', ic('card') + '<div>暗記カード' + sub(d ? '今日の復習　' + d + '枚' : '教科を選んで練習') + '</div>' + ic('go', 16))}
 ${link('drill', ic('time') + '計算トレーニング' + ic('go', 16))}
 </div></section></div>
 ${recommend()}
 ${section('授業を探す', tool('search', 'search', '授業を検索'))}
 <div class="sample-list">${['M06-swap', 'R10-moon', 'J07-text1', 'S02-wind']
   .filter((x) => films[x])
   .map(
     (x) =>
       '<a href="#watch/' +
       x +
       '" ' +
       color(x[0]) +
       '><span>' +
       ic('play', 17) +
       '</span><div>' +
       sub(names[x[0]] + '　/　' + domain(films[x].unit)) +
       esc(films[x].title) +
       '</div></a>',
   )
   .join('')}</div>
 ${filmMarks()}</div>`
}
function catalogView() {
  const k = arg || 'M',
    all = k === 'all'
  let kinds = all ? ['M', 'R', 'J', 'S'] : k === 'M' && !state.hideE ? ['M', 'E'] : [k]
  if (all && !state.hideE) kinds.push('E')
  return (
    '<div class="library">' +
    titleRow(all ? 'すべての単元' : names[k], 'today', tool('search', 'search', '検索')) +
    subjects(k === 'E' ? 'M' : k) +
    kinds
      .map((s) => {
        const a = course(s)
        return (
          '<section class="study-shelf" ' +
          color(s) +
          '><div class="shelf-head"><h2>' +
          names[s] +
          (s === 'E' ? '　発展' : '') +
          '</h2><div class="flex">' +
          link('review/' + s, ic('card', 18) + '暗記', 'link') +
          link('test/' + s, ic('test', 18) + 'テスト', 'link') +
          (s === 'M'
            ? link('challenge', '入試大問', 'link') +
              btn('strategy', '解法を見抜く', 'link') +
              link('drill', '計算', 'link')
            : s === 'J'
              ? link('reading', '長文読解', 'link') + link('review/K', '漢字', 'link')
              : '') +
          '</div></div>' +
          domains[s]
            .map(
              ([label]) =>
                '<div class="domain"><h3>' +
                label +
                '</h3><div>' +
                a
                  .filter((u) => domain(u.id) === label)
                  .map(
                    (u) =>
                      '<a href="#unit/' +
                      u.id +
                      '"><span class="num">' +
                      u.id +
                      '</span><div>' +
                      esc(u.title) +
                      sub(filmList(u.id).length + '授業　' + u.qs.length + '問　' + status(u.id)) +
                      '</div>' +
                      ic('go', 17) +
                      '</a>',
                  )
                  .join('') +
                '</div></div>',
            )
            .join('') +
          (labs[s].length
            ? '<div class="flex lab-links">' +
              labs[s].map(([id, title]) => link('lab/' + id, ic('play', 15) + title, 'link')).join('') +
              '</div>'
            : '') +
          '</section>'
        )
      })
      .join('') +
    '</div>'
  )
}
function unitFilms(u) {
  const a = filmList(u.id)
  return (
    '<div class="unit-head"><div class="tag">' +
    domain(u.id) +
    '</div><h1>' +
    esc(u.title) +
    '</h1><p>' +
    esc(scope[u.id][1]) +
    '</p></div>' +
    list(a.map(filmLine).join('')) +
    '<div class="flex gap">' +
    link('test/' + u.id, '単元テスト', 'primary') +
    link('deck/' + u.id, ic('card') + ' 暗記', 'outline') +
    link('quiz/' + u.id + '/0', '演習だけ', 'outline') +
    (u.id[0] === 'J' && +u.id.slice(1) >= 5 ? link('reading', '長文読解', 'link') : '') +
    '</div>'
  )
}
const causes = ['知識', '原理の理解', '読み違い', '着眼点', '解法選択', '途中処理', '計算', '記述要素']
const qt = (q, i) => q[5]?.kind || levels[i] || '追加演習'
function related(q, u, cause) {
  const f = films[q[5]?.film] || films[baseFilm[u.id][u.qs.indexOf(q)]] || filmList(u.id)[0]
  if (!f) return ''
  return link(
    'watch/' + f.id + '/' + (cause === '知識' || cause === '原理の理解' ? 0 : f.first),
    ic('replay', 18) + ' ' + esc(f.title),
    'link',
  )
}
function options(q, d, forTest = false) {
  const opts = q[5]?.opts
  if (!opts) return ''
  if (!Array.isArray(d.order) || [...d.order].sort().join() !== Object.keys(opts).join())
    d.order = shuffle(Object.keys(opts))
  return (
    '<div class="answers">' +
    d.order
      .map((n) =>
        btn(
          (forTest ? 'examOpt' : 'pick') + ':' + n,
          esc(opts[n]),
          'outline' + (d.value === opts[n] ? ' selected' : ''),
          'aria-pressed="' + (d.value === opts[n]) + '"',
        ),
      )
      .join('') +
    '</div>'
  )
}
function guidance(q, d) {
  const hints = q[5]?.hints || [q[3]]
  if (!d.hint) return ''
  return (
    '<div class="hint gap">' +
    hints
      .slice(0, d.hint)
      .map((s, i) => '<p>' + (i + 1) + '　' + esc(s) + '</p>')
      .join('') +
    '</div>'
  )
}
function criteria(q) {
  return q[5]?.rubric?.length
    ? '<fieldset class="rubric"><legend>自分の答案にある要素を確認しよう</legend>' +
        q[5].rubric.map((r) => '<label><input type="checkbox"> ' + esc(r) + '</label>').join('') +
        '</fieldset>'
    : ''
}
function revisit() {
  const pending = new Map()
  for (const e of state.events) {
    if (!e.film || !Object.hasOwn(films, e.film) || e.invalid || (state.hideE && e.film.startsWith('E')))
      continue
    const scene = Number.isInteger(e.scene)
      ? e.revision === 2
        ? e.scene
        : (films[e.film].mappedQuestions?.[e.scene] ?? e.scene)
      : null
    // An edited question still clears the earlier miss for that scene.
    const key = e.film + '|' + (scene == null ? e.q : 'scene/' + scene)
    if (e.ok && !e.help) pending.delete(key)
    else pending.set(key, { ...e, scene })
  }
  const a = Array.from(pending.values()).reverse()
  return (
    (a.length
      ? section('考え方を見直す', sub(a.length + '件')) +
        list(
          a
            .slice(0, 12)
            .map((e) => {
              const f = films[e.film]
              return link(
                'watch/' +
                  e.film +
                  '/' +
                  (Number.isInteger(e.scene)
                    ? e.scene
                    : ['知識', '原理の理解'].includes(e.cause)
                      ? 0
                      : f.first),
                ic('replay') +
                  '<div>' +
                  esc(e.cause || (e.help ? 'ヒント使用' : e.kind || '授業中の問い')) +
                  sub(esc(e.q)) +
                  '</div>',
                'item',
              )
            })
            .join(''),
        )
      : '') + filmMarks()
  )
}
function testMenu() {
  return (
    '<label>範囲　<select id="subject"><option value="">全教科</option>' +
    Object.keys(names)
      .filter((k) => !state.hideE || k !== 'E')
      .map(
        (k) =>
          '<optgroup label="' +
          names[k] +
          '"><option value="' +
          k +
          '" ' +
          (arg === k ? 'selected' : '') +
          '>' +
          names[k] +
          ' 全体</option>' +
          domains[k]
            .map(
              ([t]) =>
                '<option value="field-' +
                t +
                '">' +
                t +
                '</option>' +
                course(k)
                  .filter((u) => domain(u.id) === t)
                  .map(
                    (u) =>
                      '<option value="' +
                      u.id +
                      '" ' +
                      (arg === u.id ? 'selected' : '') +
                      '>　' +
                      u.id +
                      ' ' +
                      esc(u.title) +
                      '</option>',
                  )
                  .join(''),
            )
            .join('') +
          '</optgroup>',
      )
      .join('') +
    '</select></label>' +
    '<label>出題　<select id="mode"><option value="any">総合</option><option value="first" ' +
    (arg === 'first' ? 'selected' : '') +
    '>第一手を考える</option><option value="transfer">初見・条件変更</option><option value="write">記述</option></select></label><label><input id="fresh" type="checkbox"> まだ解いていない問題だけ</label>'
  )
}
function testPool() {
  const sel = $('#subject').value,
    mode = $('#mode').value,
    hard = $('#hard').checked
  const past = new Set(state.events.filter((e) => !e.invalid).map((e) => e.q))
  const entries = active().filter(
    (u) => !sel || sel === u.id || sel === u.id[0] || sel === 'field-' + domain(u.id),
  )
  const pool = []
  for (const u of entries)
    u.qs.forEach((q, i) => {
      const kind = qt(q, i)
      if ($('#fresh').checked && past.has(q[0])) return
      if (
        mode === 'first' &&
        stepsByQuestion[u.id + ':' + i] &&
        (!hard || ['発展', '応用', '転移', '初見に挑戦'].includes(kind))
      ) {
        const x = { id: u.id, i, step: true }
        if (!$('#fresh').checked || !past.has(testQuestion(x)[0])) pool.push(x)
        return
      }
      if (
        (mode === 'first' && kind !== '第一手') ||
        (mode === 'transfer' && !['初見に挑戦', '転移'].includes(kind)) ||
        (mode === 'write' && kind !== '記述')
      )
        return
      if (hard && mode !== 'first' && !['発展', '応用', '転移', '初見に挑戦'].includes(kind)) return
      pool.push({ id: u.id, i })
    })
  return shuffle(pool).sort(
    (a, b) => Number(past.has(testQuestion(a)[0])) - Number(past.has(testQuestion(b)[0])),
  )
}
async function offlineInfo() {
  const panel = $('#offline')
  if (!panel) return
  if (location.protocol === 'file:') {
    panel.textContent = '教材はこのファイルに入っています。'
    return
  }
  if (!navigator.serviceWorker?.controller) {
    panel.textContent = 'オフラインの準備中です。通信状態を確認してください。'
    return
  }
  try {
    const key = (await caches.keys()).find((x) => x.startsWith('allsubject-films-'))
    if (!key) throw Error()
    const cache = await caches.open(key),
      urls = (await cache.keys()).map((x) => new URL(x.url).pathname)
    const count = units.filter((u) =>
      urls.some(
        (url) =>
          url.endsWith('/movies/' + u.id + '.json') &&
          urls.some((y) => y.endsWith('/movies/' + subjectArt[u.id[0]] + '-art.mjs')),
      ),
    ).length
    panel.textContent =
      '端末に保存した映像授業　' + count + ' / ' + units.length + '単元。更新後は再保存してください。'
    if (count < units.length)
      panel.insertAdjacentHTML('beforeend', btn('downloadFilms', '全単元をオフライン用に保存', 'outline gap'))
  } catch {
    panel.textContent = '保存状況を確認できません。通信できるときに試してください。'
  }
}
async function downloadFilms(el) {
  const files = [...new Set(Object.values(subjectArt))]
    .map((x) => x + '-art.mjs')
    .concat(units.map((u) => u.id + '.json'))
  el.disabled = true
  let n = 0
  try {
    const task = async () => {
      while (files.length) {
        const r = await fetch('./movies/' + files.shift())
        if (!r.ok) throw Error()
        await r.arrayBuffer()
        el.textContent = '保存中　' + ++n + ' / ' + (units.length + 4)
      }
    }
    await Promise.all([task(), task(), task()])
    await offlineInfo()
  } catch {
    el.disabled = false
    el.textContent = '保存を再試行'
    notify('通信または空き容量を確認してください')
  }
}
// Embedded first moves share the base exercise id, but do not count as solving it.
function firstStep(u, i, d) {
  const step = stepsByQuestion[u.id + ':' + i]
  if (!step) return ''
  if (!d.openStep && !d.end) return btn('openStep', '第一手から考える ' + ic('go', 16), 'link')
  const [q, a, b, c, why] = step
  if (d.reason != null || d.end)
    return (
      '<div class="hint gap"><b>' +
      (d.reason == null ? '着眼点' : d.reason === 1 ? '第一手は正解' : '第一手を確認') +
      '</b><p>' +
      esc(q) +
      '</p><p>' +
      esc(a) +
      '。' +
      esc(why) +
      '</p></div>'
    )
  if (!Array.isArray(d.steps) || d.steps.slice().sort().join() !== '1,2,3') d.steps = shuffle([1, 2, 3])
  return (
    '<div class="hint gap"><strong>' +
    esc(q) +
    '</strong><div class="answers">' +
    d.steps.map((n) => btn('reason:' + n, esc(step[n]), 'outline')).join('') +
    '</div></div>'
  )
}
function testQuestion(x) {
  const base = byId[x.id].qs[x.i],
    s = x.step && stepsByQuestion[x.id + ':' + x.i]
  if (!s) return base
  return [
    base[0] + '　' + s[0],
    s[1],
    s[4],
    base[3],
    null,
    { kind: '第一手', film: baseFilm[x.id][x.i], opts: s.slice(1, 4) },
  ]
}
