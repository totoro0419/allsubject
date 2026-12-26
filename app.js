'use strict'
const $ = (s) => document.querySelector(s),
  main = $('main'),
  modal = $('dialog')
const names = { M: '算数', J: '国語', R: '理科', S: '社会', E: '方程式' },
  colors = {
    M: ['#1766d7', '#e6f1ff'],
    J: ['#cb4336', '#ffede8'],
    R: ['#008369', '#dff7ef'],
    S: ['#7042c9', '#f0eaff'],
  },
  nav = { learn: '学習', review: '復習', test: 'テスト' }
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
  )
const color = (k) => `style="--c:${colors[k === 'E' ? 'M' : k][0]};--bg:${colors[k === 'E' ? 'M' : k][1]}"`
const link = (to, title, cls = '') => `<a href="#${to}" class="${cls}">${title}</a>`,
  btn = (action, s, cls = '', attr = '') =>
    `<button type="button" class="${cls}" data-act="${action}" ${attr}>${s}</button>`
const tool = (act, key, label) => btn(act, ic(key), '', `aria-label="${label}" title="${label}"`)
const row = (a, b = '', cls = '') => `<div class="row ${cls}">${a}${b}</div>`,
  section = (title, right = '') => row(`<h2>${title}</h2>`, right, 'section')
const box = (s, c = '') => `<div class="box ${c}">${s}</div>`,
  list = (s) => `<div class="list">${s}</div>`,
  sub = (s) => `<small>${s}</small>`
const titleRow = (name, back = 'today', extra = '') =>
  row(
    `<div class="flex">${link(back, ic('back') + '<span class="sr">戻る</span>')}<h1>${name}</h1></div>`,
    extra,
  )
const join = (a, f) => a.map(f).join(''),
  shuffle = (a) => {
    let x = a.slice()
    for (let i = x.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1))
      ;[x[i], x[j]] = [x[j], x[i]]
    }
    return x
  }
const day = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 86400000)
const levels = ['基礎', '標準', '応用', '発展', '初見に挑戦', 'もう一歩']
let state = {
    version: 1,
    events: [],
    deck: {},
    stars: [],
    minutes: 20,
    goal: [],
    notes: [],
    scores: [],
    drafts: {},
    custom: [],
    seen: {},
    recent: [],
    strokes: {},
  },
  db,
  toastTimer,
  clock,
  route,
  arg,
  param
const byId = Object.fromEntries(units.map((u) => [u.id, u]))
function notify(msg) {
  $('#toast').textContent = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('#toast').textContent = ''), 3100)
}
function save() {
  if (!db) {
    notify('保存領域が使えません。記録から書き出してください')
    return
  }
  try {
    const tx = db.transaction('learn', 'readwrite')
    tx.objectStore('learn').put(state, 'profile')
    tx.onabort = () => notify('保存に失敗しました。記録を書き出してください')
  } catch {
    notify('保存できません。記録を書き出してください')
  }
}
function init() {
  let open
  try {
    open = indexedDB.open('allsubject-v1', 1)
  } catch {
    notify('ブラウザの保存領域を利用できません。記録を書き出してください')
    render()
    return
  }
  open.onupgradeneeded = () => open.result.createObjectStore('learn')
  open.onerror = () => {
    notify('端末の保存が無効です')
    render()
  }
  open.onsuccess = () => {
    db = open.result
    const r = db.transaction('learn').objectStore('learn').get('profile')
    r.onsuccess = () => {
      Object.assign(state, r.result)
      render()
    }
    r.onerror = render
  }
}
const course = (k) => units.filter((u) => u.id[0] === k),
  active = () => units.filter((u) => !(state.hideE && u.id[0] === 'E'))
function log(id, ok, q, type = '演習', extra = {}) {
  state.events.push({ version: 1, id, ok, q, type, at: Date.now(), day: day(), ...extra })
  save()
}
function rank(id) {
  const a = state.events.filter(
    (e) => e.id === id && ['演習', 'テスト', '入試大問'].includes(e.type) && !e.invalid,
  )
  if (!a.length) return state.seen[id] ? 1 : 0
  let n = 1,
    first
  for (let e of a) {
    if (!e.ok) {
      n = -1
      first = null
    } else if (!e.help && !e.self) {
      if (
        n === 3 ||
        (first &&
          first.day < e.day &&
          first.q !== e.q &&
          (e.kind ? ['転移', '応用', '発展'].includes(e.kind) : e.i >= 4))
      )
        n = 3
      else {
        n = 2
        first ??= e
      }
    } else if (n < 2) n = 1
  }
  return n
}
const status = (id) => ['要復習', '未学習', '練習中', '自力正解', '定着'][rank(id) + 1]
function jump(hash) {
  if (location.hash === '#' + hash) render()
  else location.hash = hash
}
function pop(title, html) {
  modal.innerHTML = row(`<h2>${title}</h2>`, tool('close', 'close', '閉じる')) + html
  if (!modal.open) modal.showModal()
}
function choose(k = 'M', fn = () => true) {
  return join(
    Object.keys(names).filter((x) => (x !== 'E' || !state.hideE) && fn(x)),
    (x) => link('learn/' + x, names[x], x === k ? 'selected' : ''),
  )
}
function item(u, label) {
  return `<a class="item" href="#unit/${u.id}" ${color(u.id[0])}><span class="tag">${u.id}</span><div>${u.title}${sub(label || status(u.id))}</div>${ic('go')}</a>`
}
function quick(hash, k, icon, title, small) {
  return `<a href="#${hash}" class="box quick" ${color(k)}><span class="badge">${ic(icon, 25)}</span><div>${title}${sub(small)}</div>${ic('go')}</a>`
}
function suggested() {
  const all = active(),
    problem = all.find(
      (u) => rank(u.id) < 0 && state.events.filter((e) => e.id === u.id).at(-1)?.day !== day(),
    )
  return [
    state.goal.find((id) => byId[id] && all.includes(byId[id])),
    problem?.id,
    state.last,
    all.find((u) => rank(u.id) < 2)?.id,
    'M01',
  ]
    .map((i) => byId[i])
    .find((u) => all.includes(u))
}
const today = dashboard
const labs = {
  M: [
    ['exchange', '札の交換とつるかめ算'],
    ['race', '速さと出会い'],
    ['area', '等積変形'],
    ['solid', '立体の切断と展開'],
    ['ratio', '割合と線分図'],
  ],
  E: [
    ['exchange', '消去法を図で見る'],
    ['balance', '等式のつり合い'],
  ],
  R: [
    ['lever', 'てこのつり合い'],
    ['moon', '月の満ち欠け'],
    ['water', '水と溶解度'],
    ['circuit', '電流の分かれ道'],
    ['atlas', '生き物の図鑑'],
  ],
  S: [
    ['map', '白地図と県庁所在地'],
    ['history', '歴史の並べ替え'],
    ['data', '割合と人数'],
  ],
  J: [],
}
const learn = catalogView
function unit() {
  const u = byId[arg],
    k = arg[0]
  state.last = u.id
  state.seen[arg] = true
  state.recent = [arg, ...state.recent.filter((x) => x !== arg)].slice(0, 8)
  save()
  let supp = guides.filter((a) => a[0] === arg),
    pre = scope[arg][2].filter((x) => byId[x]),
    l = labs[k].filter(([id]) => labIds[id]?.includes(arg))
  return `<div class="narrow" ${color(k)}>${titleRow(names[k] + '　' + arg, 'learn/' + k, btn('star', ic('mark') + (state.stars.includes(arg) ? '保存済み' : 'しおり'), state.stars.includes(arg) ? 'selected' : ''))}
 ${unitFilms(u)}
 <details class="archive"><summary>要点を読む・別解と図解</summary>${box(`<h2>${u.title}</h2>${arg === 'S12' ? '<a class="link" href="./rs-notes.md" target="_blank">統計・時事の出典（2026年12月）</a>' : ''}<h3 class="answer">${u.why}</h3><div class="lesson">${esc(u.lesson)}</div>${join(l, ([id, t]) => link('lab/' + id, ic('play') + t, 'soft gap'))}`)}
 ${supp.length ? section('テーマ別に深める', sub(supp.length + '講')) + box(join(supp, ([id, t, lesson, q, ans]) => `<details><summary>${esc(t)}</summary><div class="lesson">${esc(lesson)}</div><h3 class="answer">${esc(q)}</h3><details><summary>答えと理由</summary><p class="lesson">${esc(ans)}</p></details></details>`)) : ''}
 ${box(`<h3>例題</h3><p class="lesson">${u.example}</p><details><summary>考え方を見る</summary><p class="lesson">${u.solution}</p></details>${alternate(u.alt)}`)}</details>${pad()}
 ${section('自分で解いてみよう', link('deck/' + arg, '単元カード ' + ic('card'), 'link'))}
 <div class="flex" style="margin-bottom:16px">${schedule(u)}</div>${list(join(u.qs, (q, i) => link('quiz/' + arg + '/' + i, `<span class="tag">${i + 1}</span> ${qt(q, i)} ${sub(state.events.some((e) => e.id === arg && e.q === q[0] && e.ok) ? '正解済み' : '')}${ic('go')}`, 'item')))}
 ${section('この単元のメモ')}<textarea data-note="${arg}" placeholder="わかったことや、家族からのヒント">${esc(state.notes.find((n) => n.id === arg)?.text)}</textarea>
 ${pre.length ? section('土台になる単元') + list(join(pre, (id) => item(byId[id]))) : ''}
 ${state.goal.includes(arg) ? btn('finishGoal', '課題を終える', 'primary space') : ''}</div>`
}
function alternate(s) {
  return s && !state.hideE
    ? `<details><summary>別解を読む</summary><div class="lesson">${esc(s)}</div>${link('learn/E', '方程式の講義へ ' + ic('go'), 'link')}</details>`
    : ''
}
function pad() {
  return `<details id="scratch"><summary>${ic('pen', 18)} 手書きスペース</summary><canvas class="pad" width="1200" height="460"></canvas><div class="flex">${btn('undoPen', '一筆戻す', 'link')}${btn('wipe', '消す', 'link')}</div></details>`
}
function ink() {
  let c = $('.pad')
  if (!c) return
  let ctx = c.getContext('2d'),
    key =
      location.hash +
      (route === 'test'
        ? '-' + state.test.start + '-' + state.test.pos
        : route === 'deck'
          ? pile.keys[0]
          : ''),
    lines = (state.strokes[key] ||= []),
    pointer
  function paint() {
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#203761'
    for (let line of lines) {
      ctx.beginPath()
      if (line.length === 1) ctx.moveTo(line[0][0] - 0.1, line[0][1])
      for (let p of line) ctx.lineTo(...p)
      ctx.stroke()
    }
  }
  function draw(e) {
    if (e.pointerId !== pointer) return
    const r = c.getBoundingClientRect(),
      line = lines.at(-1),
      p = [Math.round(((e.clientX - r.x) * 1200) / r.width), Math.round(((e.clientY - r.y) * 460) / r.height)]
    const start = line.at(-1) || [p[0] - 0.1, p[1]]
    line.push(p)
    ctx.beginPath()
    ctx.moveTo(...start)
    ctx.lineTo(...p)
    ctx.stroke()
  }
  c.onpointerdown = (e) => {
    if (pointer != null || !e.isPrimary) return
    pointer = e.pointerId
    c.setPointerCapture(pointer)
    lines.push([])
    draw(e)
  }
  c.onpointermove = draw
  c.onpointerup = c.onpointercancel = (e) => {
    if (pointer === e.pointerId) {
      pointer = null
      save()
    }
  }
  c.edit = (clear) => {
    if (clear) lines.length = 0
    else lines.pop()
    paint()
    save()
  }
  paint()
}

const cards = {}
for (let u of units) u.cards.forEach((a, i) => (cards[u.id + '-' + i] = a))
kanji.forEach((a, i) => (cards['K' + a[3] + (i % 2 ? 'w' : 'r') + '-' + Math.floor(i / 2)] = a))
function allCards() {
  state.custom.forEach((a, i) => (cards['C-' + i] = a))
  return Object.keys(cards).filter(
    (key) =>
      !(key.startsWith('C-') && !state.custom[key.split('-')[1]]) && !(key.startsWith('E') && state.hideE),
  )
}
function knowledgeKey(k) {
  return k.replace(/^!/, '').replace(/^K(\d)[rw]-/, 'K$1-')
}
const dueKeys = () => {
  let a = new Set(allCards())
  return Object.keys(state.deck).filter((k) => a.has(k.replace(/^!/, '')) && state.deck[k].due <= day())
}
function review() {
  const due = dueKeys().length,
    weak = Object.keys(state.deck).filter(
      (key) => state.deck[key].rate < 2 && cards[key.replace(/^!/, '')],
    ).length,
    k = arg
  const a = active().filter((u) => rank(u.id) < 0)
  return `<div class="narrow">${titleRow('復習', 'today', tool('addCard', 'card', 'カードを追加'))}${revisit()}
 ${box(`<h2>期限を迎えたカード　${due}枚</h2><div class="flex">${due ? link('deck/due', '今日の復習を始める', 'primary') : sub('期限のカードはありません。好きな教科から練習しよう。')}${weak ? link('deck/weak', '苦手なカード ' + weak + '枚', 'soft') : ''}</div>`, 'gap')}
 ${recentErrors()}${customQuiz()}${a.length ? section('解き直したい単元') + list(join(a, (u) => item(u))) : ''}
 ${section('フラッシュカード', btn('addCard', '＋ 自作カード', 'link'))}
 <div class="flex tabs">${join(
   Object.keys(names)
     .filter((x) => !state.hideE || x !== 'E')
     .concat('K', 'C'),
   (x) => link('review/' + x, names[x] || { K: '漢字', C: '自作' }[x], (k || 'M') === x ? 'selected' : ''),
 )}</div>
 <div class="flex">${link('deck/' + (k || 'M'), 'ランダム 10枚', 'primary')}${btn('flipMode', state.reverse ? '裏から出題中' : '表から出題中', 'outline')}</div>
 <p class="gap muted">裏からの練習は、もとの問いを思い出しながら意味を説明しよう。判定は通常のカードと分かれます。</p>
 <div class="gap">${k === 'K' ? join([1, 2, 3, 4, 5, 6], (n) => row('<b>' + n + '年生</b>', `<div class="flex">${link('deck/K' + n + 'r', '読み', 'link')}${link('deck/K' + n + 'w', '書き', 'link')}</div>`)) : k === 'C' ? list(join(state.custom, (a) => `<div class="item">${esc(a[0])}</div>`) || '<p class="item">自分だけのカードを作れます。</p>') : list(join(course(k || 'M'), (u) => link('deck/' + u.id, u.title + sub(u.cards.length + '枚') + ic('go'), 'item')))}</div></div>`
}
let pile, turned, undo, deckRoute, afterDeck
function deck() {
  if (!pile && state.liveDeck?.route === location.hash && state.liveDeck.pile?.keys?.length) {
    allCards()
    const keys = state.liveDeck.pile.keys
    if (keys.every((k) => typeof k === 'string' && Object.hasOwn(cards, k.replace(/^!/, '')))) {
      pile = state.liveDeck.pile
      turned = false
      undo = null
      deckRoute = location.hash
    }
  }
  if (!pile || deckRoute !== location.hash) {
    let keys =
      arg === 'due'
        ? dueKeys()
        : arg === 'weak'
          ? Object.keys(state.deck).filter(
              (k) =>
                state.deck[k]?.rate < 2 &&
                cards[k.replace(/^!/, '')] &&
                !(state.hideE && k.replace(/^!/, '')[0] === 'E'),
            )
          : allCards().filter((key) => {
              if (!key.startsWith(arg)) return false
              const f = films[param]
              if (!f || f.unit !== arg) return true
              let n = +key.split('-')[1]
              return n >= f.ci && n < f.ci + f.nc
            })
    if (arg !== 'due' && arg !== 'weak')
      keys = keys.map((k) => (state.reverse && !k.startsWith('K') ? '!' + k : k))
    const used = new Set()
    keys = shuffle(keys)
      .sort((a, b) => (state.deck[a]?.due ?? day() + 0.5) - (state.deck[b]?.due ?? day() + 0.5))
      .filter((k) => {
        let n = knowledgeKey(k)
        if (used.has(n)) return false
        used.add(n)
        return true
      })
    pile = {
      keys: keys.slice(
        0,
        param === 'plan'
          ? Math.min(10, Math.max(1, Math.floor(state.minutes * 0.3)))
          : arg.length === 3 && byId[arg]
            ? keys.length
            : 10,
      ),
      count: 0,
      retry: [],
    }
    turned = false
    undo = null
    deckRoute = location.hash
  }
  state.liveDeck = pile.keys.length ? { route: location.hash, pile } : null
  save()
  const key = pile.keys[0],
    a = cards[key?.replace(/^!/, '')],
    reverse = key?.startsWith('!'),
    end = param === 'plan' ? 'unit/' + (afterDeck || suggested().id) : byId[arg] ? 'unit/' + arg : 'review'
  return `<div class="narrow">${titleRow('フラッシュカード', 'review', sub('判定 ' + pile.count + '　残り ' + pile.keys.length))}
 ${
   a
     ? `<button class="box flash" data-act="turn"><span class="pill">${reverse ? 'この答えは何を説明している？' : key.startsWith('K') ? '漢字 ' + key[1] + '年' : byId[key.split('-')[0]]?.title || '自作カード'}</span><strong>${esc(a[reverse ? 1 : 0])}</strong>${turned ? `<b>${esc(a[reverse ? 0 : 1])}</b>${a[2] ? esc(a[2]) : ''}` : sub('タップで答えを見る')}</button>
 ${turned ? `<div class="grade">${join(['← 誤答', '↑ 曖昧', '正解 →'], (s, i) => btn('grade:' + i, s))}</div>` : btn('turn', '答えを見る', 'primary')}
 ${key.startsWith('K') ? pad() : ''}`
     : box(
         `<h2>${pile.count ? 'おつかれさま！' : 'カードがありません'}</h2>${link(end, param === 'plan' ? '講義に進む' : byId[arg] ? '単元に戻る' : '復習に戻る', 'primary')}${pile.count ? btn('again', '次のセット', 'link') : ''}`,
         'gap',
       )
 }
 ${row(undo ? btn('revert', '1つ戻す', 'link') : '', a && byId[key.replace(/^!/, '').split('-')[0]] ? link('unit/' + key.replace(/^!/, '').split('-')[0], '講義を読む', 'link') : '', 'gap')}</div>`
}
function grade(n) {
  if (!turned || !pile.keys.length) return
  let key = pile.keys[0],
    old = state.deck[key],
    i = n === 2 ? Math.min(5, (old?.i ?? -1) + 1) : n === 0 ? -1 : (old?.i ?? -1)
  undo = { pile: structuredClone(pile), key, old, idx: state.events.length }
  pile.keys.shift()
  pile.count++
  if (!n && !pile.retry.includes(key)) {
    pile.retry.push(key)
    pile.keys.splice(4, 0, key)
  }
  state.deck[key] = { i, due: day() + (n === 2 ? [1, 3, 7, 14, 30, 60][i] : 1), rate: n }
  const clean = key.replace(/^!/, '')
  log(key[0] === 'K' ? 'J01' : clean.split('-')[0], n === 2, cards[clean][0], '暗記', { key, n })
  turned = false
  render()
}
function swipes() {
  const el = $('.flash')
  if (!el) return
  let p
  el.onpointerdown = (e) => {
    p = [e.clientX, e.clientY]
    el.setPointerCapture(e.pointerId)
  }
  el.onpointerup = (e) => {
    if (!p || !turned) return
    let dx = e.clientX - p[0],
      dy = e.clientY - p[1]
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.6 * Math.abs(dy)) grade(dx > 0 ? 2 : 0)
    else if (dy < -55 && Math.abs(dx) < 25) grade(1)
    p = null
  }
  if (turned && el.offsetHeight < innerHeight - 180) el.style.touchAction = 'none'
}
const norm = (s) =>
  String(s)
    .normalize('NFKC')
    .trim()
    .replace(/[\s。、]/g, '')
    .replaceAll('−', '-')
    .toLowerCase()
// Do not merge digits separated by spaces or punctuation. Only units actually
// present in the answer key can match. A bare number uses its own key alias.
function numberText(value) {
  return String(value)
    .normalize('NFKC')
    .trim()
    .replaceAll('−', '-')
    .replaceAll('⁄', '/')
    .replace(/。$/, '')
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s+(?=[^\d\s.+-])/g, '')
    .replace(/l$/, 'L')
}
function quantity(text) {
  if (text.length > 96) return null
  const m =
    /^([+-]?)(\d+)(?:([./])(\d+))?(円|分|秒|人|点|枚|個|通り|倍|本|日|歳|台|冊|匹|cm2|cm3|cm|m|kg|g|km|L|mL|度|%)?$/.exec(
      text,
    )
  if (!m) return null
  const [, sign, whole, sep, tail, unit] = m
  // Exact integer arithmetic also distinguishes nearby decimals and 1/3.
  const n = BigInt(whole + (sep === '.' ? tail : '')) * (sign === '-' ? -1n : 1n)
  const d = sep === '/' ? BigInt(tail) : sep === '.' ? 10n ** BigInt(tail.length) : 1n
  return d === 0n ? null : { n, d, unit }
}
const specifiedForm =
  /約分|既約|仮分数|真分数|帯分数|分数で|分数に直|小数で|小数に直|小数第|進法|概数|がい数|四捨五入|切り[捨上]|位まで|表記|有効数字|整数で答/
function matches(value, ans, q = []) {
  if (q[5]?.opts) return value === ans
  const text = numberText(value)
  const exact = q[5]?.strict || specifiedForm.test(q[0] || '')
  return ans.split('|').some((key) => {
    const canonical = numberText(key)
    const b = quantity(canonical)
    if (!b) return norm(value) === norm(key)
    if (exact) return text === canonical
    const a = quantity(text.replace(/^([+-]?)(\d+)分の(\d+)/, '$1$3/$2'))
    return !!a && a.unit === b.unit && a.n * b.d === b.n * a.d
  })
}
let startTime = 0
function quiz() {
  const u = byId[arg],
    i = +param,
    q = u.qs[i],
    d = (state.drafts[arg + i] ||= { started: Date.now() }),
    self = q[1].startsWith('※')
  return `<div class="narrow" ${color(arg[0])}>${titleRow(u.title, 'unit/' + arg)}
 ${box(
   `${row('<span class="pill">' + qt(q, i) + '</span>', sub(i + 1 + ' / ' + u.qs.length))}
 <p class="question">${esc(q[0])}</p>
 ${firstStep(u, i, d)}
 ${d.end ? `<h3 class="${d.ok ? 'good' : 'bad'}">${d.ok ? (d.hint || d.usedStep ? '正解（ヒント使用）' : d.show ? '自己採点で正解' : '正解！') : 'もう一度考えよう'}</h3>${sub('あなたの答え　' + esc(d.value || '未回答'))}` : options(q, d) || `<textarea id="response" placeholder="${self ? '自分の言葉で説明しよう' : '答えを入力（数値の単位は不要）'}">${esc(d.value)}</textarea>`}
 ${d.show || d.end ? `<div class="answer"><strong>${self ? '解答例' : '答え'}　${q[1].replace(/^※/, '').split('|')[0]}</strong><p class="lesson">${q[2]}</p></div>${criteria(q)}${alternate(q[4])}` : ''}
 ${
   d.end
     ? `<div class="flex">${btn('retry', 'もう一度', 'outline')}${link(i + 1 < u.qs.length && (!q[5] || q[5].film === u.qs[i + 1][5]?.film) ? 'quiz/' + arg + '/' + (i + 1) : 'unit/' + arg, i + 1 < u.qs.length && (!q[5] || q[5].film === u.qs[i + 1][5]?.film) ? '次の問題へ' : '単元に戻る', 'primary')}</div>
 ${d.ok ? btn('lucky', '偶然当たった', 'link') : `<p class="gap">どこでつまずいた？</p><div class="flex">${join(causes, (x) => btn('cause:' + x, x, d.cause === x ? 'selected' : 'outline'))}</div>${btn('accept', '同じ意味の答えだった・自己採点で正解にする', 'link')}${join(scope[arg][2], (x) => (byId[x] ? link('unit/' + x, '土台を確認　' + byId[x].title, 'link') : ''))}`}`
     : d.show
       ? `<p>説明に必要な理由や条件がそろった？</p><div class="flex">${btn('self:0', '見直す', 'outline')}${btn('self:1', '説明できた', 'primary')}</div>`
       : `<div class="flex">${btn('judge', self ? '解答例と比べる' : '答え合わせ', 'primary')}${(d.hint || 0) < (q[5]?.hints.length || 1) ? btn('hint', d.hint ? '次のヒント' : 'ヒント', 'outline') : ''}${btn('skip', 'わからない', 'link')}</div>
 ${guidance(q, d)}`
 }
  ${pad()}`,
   'gap',
 )}
 ${related(q, u, d.cause)}${link('unit/' + arg, '単元に戻る', 'link')}</div>`
}
function judge(action, v) {
  let u = byId[arg],
    q = u.qs[param],
    d = state.drafts[arg + param]
  if (d.end) return
  if (action === 'hint') d.hint = Math.min(q[5]?.hints.length || 1, (d.hint || 0) + 1)
  else if (action === 'judge' && q[1].startsWith('※')) {
    if (!d.value?.trim()) return notify('答えを書いてから比べよう')
    d.show = true
  } else {
    if (action === 'judge' && !norm(d.value || '')) return notify('答えを入力してください')
    d.ok = action === 'self' ? v === '1' : action === 'judge' && matches(d.value, q[1], q)
    d.end = true
    d.idx = state.events.length
    log(arg, d.ok, q[0], '演習', {
      i: +param,
      film: q[5]?.film || baseFilm[arg][+param],
      kind: q[5]?.kind,
      help: !!(d.hint || d.usedStep),
      self: !!d.show,
      value: d.value,
      ms: Date.now() - d.started,
    })
    if (d.ok && !d.hint && !d.usedStep && state.last === arg && rank(arg) >= 2) state.last = null
  }
  save()
  render()
}

function test() {
  let t = state.test
  if (!t)
    return `<div class="narrow">${titleRow('確認テスト')}${box(
      `<h2>単元を混ぜて実力を試そう</h2><p>制限時間中はヒントなし。あとから答えを直せます。記述は提出後に自分で照合します。</p><div class="stack gap">
 ${testMenu()}
 <label>問題数　<select id="howmany">${join([5, 10, 20], (n) => `<option value="${n}">${n}問</option>`)}</select></label>
 <label>制限時間　<select id="duration"><option value="0">なし</option><option value="5">5分</option><option value="15">15分</option><option value="30">30分</option></select></label>
 <label><input type="checkbox" id="hard"> 応用・発展だけに絞る</label>
 ${btn('begin', 'テスト開始', 'primary')}${link('challenge', '入試形式の複合問題', 'link')}${link('reading', '文章と資料の読解', 'link')}</div>`,
      'gap',
    )}</div>`
  if (t.done) {
    let n = t.list.filter((x) => x.ok && !x.invalid).length,
      un = t.list.filter((x) => x.ok == null && !x.invalid).length
    return `<div class="narrow">${titleRow('テスト結果')}${section(n + ' / ' + t.list.filter((x) => !x.invalid).length + ' 問正解', sub('未採点 ' + un + '問'))}
 ${join(t.list, (x, i) => {
   let u = byId[x.id],
     q = testQuestion(x)
   return box(
     `<b class="${x.ok ? 'good' : 'bad'}">${i + 1}. ${x.ok == null ? '自己採点' : x.ok ? '正解' : '復習'}</b><p class="question">${q[0]}</p>${sub('自分の答え　' + esc(x.value || '未解答'))}<div class="answer">${q[1].replace(/^※/, '').replaceAll('|', ' ／ ')}<p>${q[2]}</p></div>${criteria(q)}${related(q, u)}${x.ok == null ? row(btn('assess:' + i + ':0', '見直す', 'outline'), btn('assess:' + i + ':1', '説明できた', 'primary')) : ''}${link('unit/' + u.id, u.title, 'link')}<div>${btn('wrong:' + i, x.invalid ? '除外済み・集計に戻す' : '問題に疑問あり・集計から除外', 'link')}</div>`,
   )
 })}
 ${btn('endTest', '結果を閉じる', 'primary space')}</div>`
  }
  const x = t.list[t.pos],
    q = testQuestion(x)
  return `<div class="narrow">${titleRow('テスト中', 'today', '<b id="time"></b>')}${box(`${sub(t.pos + 1 + ' / ' + t.list.length)}<p class="question">${q[0]}</p>${options(q, x, true) || `<textarea id="testValue" placeholder="答えを入力">${esc(x.value)}</textarea>`}${pad()}<div class="flex">${btn('flag', x.flag ? '見直しを解除' : 'あとで見直す', 'outline')}${t.pos < t.list.length - 1 ? btn('move:' + (t.pos + 1), '次の問題', 'primary') : btn('submit', '提出', 'primary')}</div>`, 'gap')}
 <div class="flex gap">${join(t.list, (e, i) => btn('move:' + i, (e.flag ? '☆' : '') + (i + 1) + (e.value ? ' ✓' : ''), t.pos === i ? 'selected' : 'outline'))}</div>${btn('submit', 'テストを提出する', 'link gap')}</div>`
}
function begin() {
  const qs = testPool()
  if (!qs.length) return notify('条件に合う問題がありません。出題範囲を広げてください')
  if (qs.length < +$('#howmany').value) notify('該当する全' + qs.length + '問を出題します')
  state.test = {
    pos: 0,
    list: qs.slice(0, +$('#howmany').value),
    start: Date.now(),
    limit: +$('#duration').value * 60,
  }
  save()
  render()
}
function testLog(x) {
  x.idx = state.events.length
  log(x.id, x.ok, testQuestion(x)[0], x.step ? '第一手' : 'テスト', {
    invalid: !!x.invalid,
    i: x.i,
    film: testQuestion(x)[5]?.film || baseFilm[x.id][x.i],
    kind: testQuestion(x)[5]?.kind,
    value: x.value,
    self: !!x.self,
  })
}
function submit() {
  const t = state.test
  if (!t || t.done) return
  t.done = true
  modal.close()
  for (let x of t.list) {
    let q = testQuestion(x)
    x.self = q[1].startsWith('※')
    if (!x.value || !x.self) {
      x.ok = matches(x.value || '', q[1], q)
      testLog(x)
    }
  }
  save()
  render()
}
function timer() {
  const t = state.test
  if (route !== 'test' || !t || t.done) return
  function tick() {
    const s = Math.floor((Date.now() - t.start) / 1000),
      v = t.limit ? t.limit - s : s
    if (t.limit && v <= 0) return submit()
    $('#time').textContent =
      (t.limit ? '残り ' : '経過 ') + Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0')
  }
  clock = setInterval(tick, 1000)
  tick()
}
let drillQ, drillResult
function generate(kind) {
  let r = (n) => Math.floor(Math.random() * n) + 1,
    a = r(89) + 10,
    b = r(18) + 1,
    c = r(15) + 1
  if (kind === 'inverse')
    return [`(□ ＋ ${b}) × ${c} ＝ ${(a + b) * c}`, a, `最後の掛け算から戻す。${(a + b) * c}÷${c}−${b}＝${a}`]
  if (kind === 'fraction') {
    a = r(b - 1)
    let d = r(c - 1)
    const gcd = (x, y) => (y ? gcd(y, x % y) : x),
      h = a * c + d * b,
      g = gcd(h, b * c)
    return [
      `${a}/${b} ＋ ${d}/${c}　（約分した分数または整数）`,
      b * c === g ? String(h / g) : h / g + '/' + (b * c) / g,
      `分母を${b * c}にすると分子は${a * c}＋${d * b}。上下を${g}で割る。`,
    ]
  }
  return [
    [`${a} × ${b} − ${c}`, a * b - c, '掛け算から先に。'],
    [`${a * b} ÷ ${b} ＋ ${c}`, a + c, '割り算から先に。'],
    [`${a} × ${b} ＋ ${a} × ${c}`, a * (b + c), `${a} × (${b}＋${c}) にまとめられる。`],
  ][r(3) - 1]
}
function drill() {
  if (!drillQ) {
    drillQ = generate(arg)
    startTime = Date.now()
  }
  return `<div class="narrow">${titleRow('計算トレーニング', 'learn/M')}<div class="tabs flex">${join(['basic', 'inverse', 'fraction'], (k, i) => link('drill/' + k, ['四則', '逆算', '分数'][i], (arg || 'basic') === k ? 'selected' : ''))}</div>
 ${box(`<p class="question">${drillQ[0]}</p>${drillResult ? drillResult + btn('nextDrill', '次へ', 'primary') : `<input id="calc" placeholder="答え">${btn('calc', '答え合わせ', 'primary gap')}`}${pad()}`)}</div>`
}
function week() {
  const counts = Array.from(
    { length: 7 },
    (_, i) => state.events.filter((e) => e.day === day() - 6 + i).length,
  )
  return box(
    `<div class="week">${join(counts, (n, i) => `<div>${n}<i style="height:${3 + (56 * n) / Math.max(1, ...counts)}px"></i>${sub(i === 6 ? '今日' : '日月火水木金土'[(new Date().getDay() + i + 1) % 7])}</div>`)}</div>`,
  )
}
function record() {
  const ev = state.events.filter((e) => !e.invalid),
    a = active().filter((u) => rank(u.id) !== 0)
  return `<div class="narrow">${titleRow('学習の記録', 'today', link('family', '家族・課題 ' + ic('go'), 'link'))}
 ${section('7日間の取り組み', sub('累計 ' + state.events.length + '問'))}${week()}
 ${skills()}${section('学習別の正解数')}${list(
   join([...new Set(ev.map((e) => e.type))], (t) => {
     let e = ev.filter((x) => x.type === t)
     return row('<b>' + esc(t) + '</b>', sub(e.filter((x) => x.ok).length + ' / ' + e.length + '問'), 'item')
   }) || '<div class="item">最初の問題に挑戦しよう。</div>',
 )}
 ${section('単元ごとの習熟度', sub(a.filter((u) => rank(u.id) === 3).length + '単元が定着'))}
 <p class="muted">ヒントなしで正解し、別の日に別の初見・追加問題を自力で解くと定着。暗記と自己採点は別に記録します。</p>
 <div class="gap">${list(
   join(
     a.sort((u, v) => rank(u.id) - rank(v.id)),
     (u) => item(u),
   ) || '<p class="item">学んだ単元がここに並びます。</p>',
 )}</div>
 ${section('最近の間違い')}${list(
   join(
     ev
       .filter((e) => !e.ok)
       .slice(-16)
       .reverse(),
     (e) => (byId[e.id] ? item(byId[e.id], esc(e.q) + (e.cause ? '　' + esc(e.cause) : '')) : ''),
   ) || '<p class="item">まだありません。</p>',
 )}
 ${section('データ管理')}<div class="flex">${btn('backup', '書き出す', 'outline')}${btn('restore', '読み込む', 'outline')}${btn('settings', '設定', 'link')}</div></div>`
}
function family() {
  return `<div class="narrow">${titleRow('家族と学ぶ', 'record')}
 ${section('課題を指定する')}${box(`<p>「今日」のおすすめに優先表示します。本人と同じ端末で使う画面です。</p><select class="gap" id="goal">${join(active(), (u) => `<option value="${u.id}">${u.id}　${u.title}</option>`)}</select>${btn('goal', '課題を追加', 'primary gap')}${join(state.goal, (id) => row(link('unit/' + id, byId[id].title, 'link'), btn('remove:' + id, '外す')))}`)}
 ${section('一緒に考える問い')}${list(
   join(
     active().filter((u) => rank(u.id) < 0),
     (u) => item(u, scope[u.id][1]),
   ) || '<p class="item">要復習の単元はありません。</p>',
 )}
 ${section('模試・過去問の記録')}${box(`<div class="stack"><input id="school" placeholder="学校名・年度・教科"><input id="score" placeholder="得点 / 満点・所要時間"><textarea id="memo" placeholder="時間をかけすぎた問題や次の目標"></textarea>${btn('score', '記録する', 'primary')}</div>`)}
 ${join(state.scores, (s, i) => box(`<h3>${esc(s[0])}</h3>${esc(s[1])}<p>${esc(s[2])}</p>${btn('deleteScore:' + i, '削除', 'link')}`))}
 ${section('自分の教材')}${btn('addCard', '暗記カードを作る', 'outline')}${list(
   join(
     state.notes.filter((n) => n.text),
     (n) => item(byId[n.id], esc(n.text)),
   ),
 )}</div>`
}
function search(word = '') {
  const aliases = {
    つるかめ: 'つるかめ',
    鶴亀: 'つるかめ',
    てんたい: '天体',
    しょくえん: '食塩',
    れんりつ: '連立',
    ほうていしき: '方程式',
    はやさ: '速さ',
    にほんちず: '都道府県',
    白地図: '都道府県',
    漢字: '漢字',
    さいころ: 'サイコロ',
    こうごうせい: '光合成',
    かんようく: '慣用句',
    れきし: '歴史',
    かくりつ: '場合の数',
  }
  let term = norm(Object.hasOwn(aliases, word) ? aliases[word] : word),
    a = active().filter((u) =>
      norm(
        [
          u.title,
          u.id,
          u.lesson,
          u.why,
          scope[u.id][0],
          ...guides.filter((a) => a[0] === u.id),
          ...u.qs,
          ...u.cards,
        ].join(' '),
      ).includes(term),
    )
  $('#results').innerHTML = list(
    (term
      ? Object.values(films)
          .filter((f) => (!state.hideE || !f.id.startsWith('E')) && norm(f.title + f.goal).includes(term))
          .map((f) => filmLine(f))
          .join('')
      : '') + join(a, (u) => item(u, scope[u.id][0])) || '<p class="item">一致する教材がありません。</p>',
  )
}
function settings() {
  pop(
    '設定',
    `<div class="stack">${btn('large', state.large ? '文字を標準に戻す' : '文字を大きくする', 'outline')}${btn('toggleE', state.hideE ? '方程式を表示する' : '方程式と別解を隠す', 'outline')}${btn('minutes', '今日の学習時間　' + state.minutes + '分', 'outline')}${link('family', '家族・課題', 'link')}${link('record', '記録とバックアップ', 'link')}<p id="offline">オフライン教材を確認中…</p>${btn('refresh', '教材の更新を確認', 'outline')}${sub('学習記録はこのブラウザの中に保存されます。ときどき記録を書き出してください。')}</div>`,
  )
  offlineInfo()
}
let restoreData, oldState
function validRestore(s) {
  const dict = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
  if (
    !dict(s) ||
    !Number.isInteger(s.minutes) ||
    s.minutes < 1 ||
    s.minutes > 240 ||
    !['deck', 'drafts', 'strokes', 'seen'].every((k) => dict(s[k]))
  )
    return false
  const unit = (k) => typeof k === 'string' && Object.hasOwn(byId, k)
  if (![s.goal, s.stars, s.recent].every((a) => a.every(unit))) return false
  if (!s.scores.every((a) => Array.isArray(a) && a.length === 3 && a.every((x) => typeof x === 'string')))
    return false
  if (Object.keys(s).some((k) => ['__proto__', 'prototype', 'constructor'].includes(k))) return false
  if (!s.notes.every((n) => unit(n.id) && typeof n.text === 'string')) return false
  if (
    !s.events.every(
      (e) =>
        typeof e.q === 'string' &&
        typeof e.type === 'string' &&
        typeof e.id === 'string' &&
        ((!e.i && e.i !== 0) || Number.isInteger(e.i)),
    )
  )
    return false
  if (
    !Object.values(s.strokes).every(
      (a) =>
        Array.isArray(a) &&
        a.every(
          (l) =>
            Array.isArray(l) &&
            l.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)),
        ),
    )
  )
    return false
  if (!Object.values(s.drafts).every((x) => dict(x) && (!x.values || Array.isArray(x.values)))) return false
  if (
    s.test &&
    (!s.test.list?.length ||
      !Number.isInteger(s.test.pos) ||
      !s.test.list[s.test.pos] ||
      s.test.list.some(
        (x) =>
          !unit(x.id) ||
          !Number.isInteger(x.i) ||
          !byId[x.id].qs[x.i] ||
          (x.step && !stepsByQuestion[x.id + ':' + x.i]),
      ))
  )
    return false
  if (
    s.liveDeck &&
    (!Array.isArray(s.liveDeck.pile?.keys) ||
      !Array.isArray(s.liveDeck.pile?.retry) ||
      !Number.isInteger(s.liveDeck.pile?.count))
  )
    return false
  if (
    s.reader &&
    !Object.entries(s.reader).every(([k, d]) =>
      k === 'position'
        ? Array.isArray(d) && d.every(Number.isInteger)
        : dict(d) && typeof d.text === 'string' && Array.isArray(d.sel) && Array.isArray(d.checks),
    )
  )
    return false
  if (
    s.watch &&
    (!dict(s.watch) ||
      !Object.entries(s.watch).every(
        ([id, p]) => /^[JMRSE]\d{2}-[\w-]+$/.test(id) && dict(p) && Number.isFinite(p.at) && p.at >= 0,
      ))
  )
    return false
  if (s.lastFilm && !Object.hasOwn(films, s.lastFilm)) return false
  return true
}
function backup() {
  let a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }))
  a.download = 'Allsubject-' + day() + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function restore() {
  let f = document.createElement('input')
  f.type = 'file'
  f.accept = '.json'
  f.onchange = async () => {
    try {
      let s = JSON.parse(await f.files[0].text())
      if (
        s.version !== 1 ||
        !validRestore(s) ||
        ['events', 'goal', 'scores', 'notes', 'custom', 'recent', 'stars'].some(
          (k) => !Array.isArray(s[k]),
        ) ||
        s.goal
          .concat(
            s.recent,
            s.stars,
            s.notes.map((n) => n.id),
          )
          .some((id) => !byId[id]) ||
        s.custom.some((x) => !Array.isArray(x) || typeof x[0] !== 'string' || typeof x[1] !== 'string') ||
        !s.deck ||
        !s.strokes ||
        !s.drafts ||
        !s.seen ||
        !Number.isInteger(s.minutes) ||
        s.test?.list.some((x) => !byId[x.id]?.qs[x.i]) ||
        s.events.some((e) => typeof e.ok !== 'boolean' || !Number.isFinite(e.at)) ||
        Object.values(s.deck).some((x) => !Number.isFinite(x.due))
      )
        throw Error()
      if (JSON.stringify(s) === JSON.stringify(state)) return notify('同じ記録です')
      restoreData = s
      pop(
        '記録を置き換えますか？',
        `<p>取り組み ${state.events.length}件 → ${s.events.length}件<br>自作カード ${state.custom.length}枚 → ${s.custom.length}枚</p>${btn('confirmRestore', '読み込む', 'primary gap')}`,
      )
    } catch {
      notify('形式が違います。今の記録は変更していません。')
    }
  }
  f.click()
}

function render() {
  Cinema.close()
  clearInterval(clock)
  modal.close()
  ;[route, arg, param] = location.hash.slice(1).split('/')
  route ||= 'today'
  if (route !== 'deck') pile = null
  let tab =
    {
      today: 'learn',
      challenge: 'test',
      set: 'test',
      unit: 'learn',
      quiz: 'learn',
      reading: 'learn',
      drill: 'learn',
      lab: 'learn',
      deck: 'review',
      family: 'record',
    }[route] || route
  $('nav').innerHTML = join(Object.keys(nav), (k) =>
    link(k === 'learn' ? 'today' : k, ic(k) + nav[k], k === tab ? 'on' : ''),
  )
  $('#tools').innerHTML =
    link('record', ic('record') + '<span class="sr">学習記録</span>') +
    tool('search', 'search', '検索') +
    tool('bookmarks', 'mark', 'しおり') +
    tool('settings', 'gear', '設定')
  document.documentElement.classList.toggle('large', !!state.large)
  if (
    ['quiz', 'unit'].includes(route) &&
    (!byId[arg] || (state.hideE && arg.startsWith('E')) || (route === 'quiz' && !byId[arg].qs[param]))
  )
    return jump('learn')
  if (route === 'lab' && state.hideE && arg === 'balance') return jump('learn/M')
  if (route === 'learn' && arg && arg !== 'all' && !Object.hasOwn(names, arg)) return jump('learn')
  if ((route === 'learn' || route === 'review') && arg === 'E' && state.hideE) return jump('learn')
  const pages = {
    watch: () => Cinema.open(arg, param),
    challenge: challengeList,
    set: multi,
    today,
    learn,
    unit,
    quiz,
    deck,
    review,
    test,
    drill,
    record,
    family,
  }
  if (route === 'set' && !window.challenges?.[arg]?.qs[param]) return jump('challenge')
  if (route === 'reading') {
    if (arg && readingTexts[+arg]) {
      state.reader ??= {}
      state.reader.position = [+arg, 0]
    }
    main.innerHTML = titleRow('長文読解', 'learn/J') + '<div id="reader" class="gap"></div>'
    window.reading($('#reader'), (id, ok, q) => log(id, ok, q, '読解', { self: true }))
  } else if (route === 'lab') lab(arg)
  else main.innerHTML = (Object.hasOwn(pages, route) ? pages[route] : today)()
  ink()
  swipes()
  timer()
}
document.addEventListener('input', (e) => {
  let el = e.target
  if (el.id === 'find') return search(el.value)
  if (el.id === 'multiValue') state.drafts['set-' + arg + '-' + param].value = el.value
  else if (el.id === 'response') state.drafts[arg + param].value = el.value
  else if (el.id === 'testValue') state.test.list[state.test.pos].value = el.value
  else if (el.dataset.note) {
    state.notes = state.notes.filter((n) => n.id !== arg)
    state.notes.push({ id: arg, text: el.value })
  } else return
  save()
})
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]')
  if (!el) {
    let a = e.target.closest('a')
    if (a && a.hash) {
      modal.close()
      if (a.hash === location.hash) render()
    }
    return
  }
  const [act, v, w] = el.dataset.act.split(':'),
    d = state.drafts[arg + param]
  switch (act) {
    case 'mine':
      log('C', w === '1', state.custom[v][0], '自作問題', { self: true })
      notify('記録しました')
      break
    case 'repeatQ':
      delete state.drafts[v + w]
      save()
      return jump('quiz/' + v + '/' + w)
    case 'setJudge':
    case 'setHint':
    case 'setSkip':
    case 'setRetry': {
      let c = challenges[arg],
        q = c.qs[param],
        key = 'set-' + arg + '-' + param,
        x = state.drafts[key]
      if (act === 'setRetry') {
        delete state.drafts[key]
        break
      }
      if (act === 'setHint') {
        x.hint = true
        break
      }
      if (act === 'setJudge' && !x.value) return notify('答えを入力してください')
      x.ok = act === 'setJudge' && matches(x.value, q[1], q)
      x.done = true
      log(c.id, x.ok, q[0], '入試大問', { help: !!x.hint, i: 10 + Number(param) })
      break
    }
    case 'close':
      return modal.close()
    case 'search':
      pop(
        '教材を検索',
        '<input id="find" placeholder="例　てこ、割合、心情"><div id="results" class="gap"></div>',
      )
      search()
      return $('#find').focus()
    case 'bookmarks':
      return pop(
        'しおり',
        filmMarks() +
          list(
            join(
              state.stars.filter((id) => active().includes(byId[id])),
              (id) => item(byId[id]),
            ) || '<p class="item">講義のしおりボタンから追加できます。</p>',
          ) +
          section('最近学んだ単元') +
          list(
            join(
              state.recent.filter((id) => active().includes(byId[id])),
              (id) => item(byId[id]),
            ),
          ),
      )
    case 'star':
      state.stars = state.stars.includes(arg) ? state.stars.filter((x) => x !== arg) : state.stars.concat(arg)
      break
    case 'start':
      afterDeck = suggested().id
      return jump(dueKeys().length ? 'deck/due/plan' : 'unit/' + afterDeck)
    case 'downloadFilms':
      return downloadFilms(el)
    case 'settings':
      return settings()
    case 'refresh':
      return navigator.serviceWorker
        ?.getRegistration()
        .then(async (r) => {
          if (r) await r.update()
          location.reload()
        })
        .catch(() => notify('通信できません'))
    case 'large':
      state.large = !state.large
      break
    case 'toggleE':
      state.liveDeck = null
      state.hideE = !state.hideE
      if (state.hideE && route === 'deck') {
        save()
        return jump('review')
      }
      break
    case 'minutes':
      return pop(
        '学習時間の目安',
        `<div class="flex">${join([10, 20, 40], (t) => btn('setTime:' + t, t + '分', 'outline'))}</div><div class="extra gap"><input id="minutes" type="number" min="1" max="240" value="${state.minutes}">${btn('setTime', '分に設定', 'primary')}</div>`,
      )
    case 'setTime': {
      let t = Number(v || $('#minutes').value)
      if (!Number.isInteger(t) || t < 1 || t > 240) return
      state.minutes = t
      break
    }
    case 'undoPen':
    case 'wipe':
      return $('.pad').edit(act === 'wipe')
    case 'turn':
      turned = !turned
      return render()
    case 'grade':
      return grade(+v)
    case 'revert':
      if (undo) {
        pile = undo.pile
        if (undo.old) state.deck[undo.key] = undo.old
        else delete state.deck[undo.key]
        state.events.splice(undo.idx, 1)
        undo = null
        turned = true
      }
      break
    case 'again':
      pile = null
      state.liveDeck = null
      break
    case 'flipMode':
      state.reverse = !state.reverse
      state.liveDeck = null
      break
    case 'openStep':
      d.openStep = true
      d.usedStep = true
      break
    case 'reason': {
      if (d.reason != null) return
      d.reason = +v
      const prompt = stepsByQuestion[arg + ':' + param]
      const f = films[baseFilm[arg][+param]]
      log(arg, d.reason === 1, byId[arg].qs[param][0] + '　' + prompt[0], '第一手', {
        i: +param,
        film: f.id,
        scene: f.first,
        kind: '第一手',
      })
      break
    }
    case 'pick':
      d.value = byId[arg].qs[param][5].opts[v]
      break
    case 'examOpt': {
      let x = state.test.list[state.test.pos]
      x.value = testQuestion(x)[5].opts[v]
      break
    }
    case 'judge':
    case 'hint':
    case 'skip':
    case 'self':
      return judge(act, v)
    case 'retry':
      delete state.drafts[arg + param]
      break
    case 'cause':
      d.cause = v
      state.events[d.idx].cause = v
      break
    case 'accept':
      d.ok = true
      state.events[d.idx].ok = true
      state.events[d.idx].self = true
      break
    case 'lucky':
      state.events[d.idx].ok = false
      state.events[d.idx].cause = '偶然'
      d.ok = false
      break
    case 'begin':
      return begin()
    case 'move':
      state.test.pos = +v
      break
    case 'flag': {
      let x = state.test.list[state.test.pos]
      x.flag = !x.flag
      break
    }
    case 'submit':
      return pop(
        'テストを提出しますか？',
        `<p>未解答 ${state.test.list.filter((x) => !x.value).length}問</p>${btn('confirm', '採点する', 'primary gap')}`,
      )
    case 'confirm':
      return submit()
    case 'assess': {
      let x = state.test.list[v]
      x.ok = w === '1'
      testLog(x)
      break
    }
    case 'wrong': {
      let x = state.test.list[v]
      x.invalid = !x.invalid
      if (x.idx != null) state.events[x.idx].invalid = x.invalid
      break
    }
    case 'endTest':
      if (state.test.list.some((x) => x.ok == null && !x.invalid))
        return pop('自己採点が残っています', btn('discard', '未採点のまま閉じる', 'outline'))
      state.test = null
      break
    case 'discard':
      state.test = null
      break
    case 'calc': {
      let val = $('#calc').value
      if (!norm(val)) return
      let ok = matches(val, String(drillQ[1]), drillQ)
      log(arg === 'fraction' ? 'M02' : 'M01', ok, drillQ[0], '計算', { ms: Date.now() - startTime })
      drillResult = `<div class="answer">${ok ? '正解！' : '答え　' + drillQ[1]}　${((Date.now() - startTime) / 1000).toFixed(1)}秒<p>${drillQ[2]}</p></div>`
      break
    }
    case 'nextDrill':
      drillQ = drillResult = null
      break
    case 'strategy': {
      let u = shuffle(course('M'))[0],
        q = shuffle(u.qs)[0]
      return pop(
        '解き方を見抜く',
        `<p>${q[0]}</p><p class="gap">計算をする前に、何を求めればよいか説明しよう。</p><details><summary>着眼点を確認</summary>${q[3]}<p>${q[2]}</p>${link('unit/' + u.id, u.title, 'link')}</details>${btn('strategy', '次の問題', 'primary')}`,
      )
    }
    case 'addCard':
      return pop(
        'カードを作成',
        `<div class="stack"><input id="front" placeholder="問い"><input id="answer" placeholder="答え"><textarea id="reason" placeholder="理由・補足"></textarea>${btn('storeCard', '保存', 'primary')}</div>`,
      )
    case 'storeCard':
      if (!$('#front').value.trim() || !$('#answer').value.trim()) return
      state.custom.push([$('#front').value, $('#answer').value, $('#reason').value])
      save()
      return jump('review/C')
    case 'goal':
      state.goal = [...new Set([...state.goal, $('#goal').value])]
      break
    case 'finishGoal':
    case 'remove':
      state.goal = state.goal.filter((x) => x !== (v || arg))
      break
    case 'score':
      if (!$('#school').value) return
      state.scores.unshift([$('#school').value, $('#score').value, $('#memo').value])
      break
    case 'deleteScore':
      return pop('この記録を削除しますか？', btn('confirmedDelete:' + v, '削除する', 'outline'))
    case 'confirmedDelete':
      state.scores.splice(+v, 1)
      break
    case 'backup':
      return backup()
    case 'restore':
      return restore()
    case 'confirmRestore':
      oldState = state
      state = restoreData
      save()
      render()
      return pop('復元しました', btn('undoRestore', '元に戻す', 'outline'))
    case 'undoRestore':
      state = oldState
      break
    default:
      return
  }
  save()
  render()
})
window.onhashchange = () => {
  drillResult = drillQ = null
  render()
  scrollTo(0, 0)
}
document.addEventListener('keydown', (e) => {
  if (modal.open) return
  if (e.key === 'Enter' && e.target.id === 'calc') $('[data-act="calc"]').click()
  if (route === 'deck' && turned && ['ArrowLeft', 'ArrowUp', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    grade(['ArrowLeft', 'ArrowUp', 'ArrowRight'].indexOf(e.key))
  }
})
if (location.protocol !== 'file:' && 'serviceWorker' in navigator)
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .catch(() => notify('オフライン教材の保存を再試行してください'))
init()

function challengeList() {
  return `<div class="narrow">${titleRow('入試形式の大問', 'learn/M')}${box('一つの題材を、いくつかの問いで掘り下げます。前の答えが次の問いでどう役立つか考えよう。', 'gap')}
 ${section('大問を選ぶ')}${list(join(challenges, (c, i) => link('set/' + i + '/0', `<span class="tag">大問 ${i + 1}</span><div>${c.title}${sub(c.qs.length + '問')}</div>${ic('go')}`, 'item')))}</div>`
}
function multi() {
  const c = challenges[arg],
    q = c.qs[param],
    key = 'set-' + arg + '-' + param,
    d = (state.drafts[key] ||= {})
  return `<div class="narrow">${titleRow(c.title, 'challenge')}
 ${box(`<p class="lesson">${c.intro}</p><div class="flex gap">${join(c.qs, (_, i) => link('set/' + arg + '/' + i, '問' + (i + 1), i === +param ? 'selected' : 'outline'))}</div>`, 'gap')}
 ${box(`<p class="question">${q[0]}</p>${d.done ? `<b class="${d.ok ? 'good' : 'bad'}">${d.ok ? (d.hint || d.usedStep ? '正解（ヒント使用）' : d.show ? '自己採点で正解' : '正解！') : 'もう一度考えよう'}</b><p>自分の答え　${esc(d.value)}</p><div class="answer">答え　${q[1].split('|')[0]}<p class="lesson">${q[2]}</p></div>${alternate(q[4])}<div class="flex">${btn('setRetry', '解き直す', 'outline')}${+param < c.qs.length - 1 ? link('set/' + arg + '/' + (+param + 1), '次の問い', 'primary') : link('challenge', '一覧へ', 'primary')}</div>` : `<input id="multiValue" placeholder="答え">${d.hint ? `<p class="hint gap">${q[3]}</p>` : ''}<div class="flex gap">${btn('setJudge', '答え合わせ', 'primary')}${btn('setHint', 'ヒント', 'outline')}${btn('setSkip', '解説を見る', 'link')}</div>`}${pad()}`)}${link('unit/' + c.id, '関連する講義', 'link')}</div>`
}
function schedule(u) {
  const daily = state.events.filter((e) => e.id === u.id && e.day === day() && e.type === '演習')
  const target = Math.max(1, Math.min(u.qs.length, Math.floor(state.minutes / 5) - 1))
  const steps = [...u.qs.keys()]
    .filter((i) => !state.drafts[u.id + i]?.end)
    .sort((i, j) => Number(i >= 4) - Number(j >= 4))
  let solved = new Set(daily.map((e) => e.q)).size
  let next = steps[0]
  if (solved >= target || next == null) return '今日の目安に到達。下から追加で練習できます。'
  return link(
    'quiz/' + u.id + '/' + next,
    '今日の演習　' + solved + ' / ' + target + '問 ' + ic('arrow'),
    'primary',
  )
}
function recommend() {
  let group = active(),
    eligible = group.filter((u) => rank(u.id) === 2)
  for (const u of eligible) {
    let a = state.events.filter((e) => e.id === u.id && e.type === '演習')
    if (a.length && a.at(-1).day < day()) {
      let idx = u.qs.findIndex(
        (q, i) => i >= 4 && !state.drafts[u.id + i]?.end && !a.some((e) => e.q === q[0]),
      )
      if (idx >= 0)
        return quick(
          'quiz/' + u.id + '/' + idx,
          u.id[0],
          'spark',
          '昨日までの学びを試す',
          '違う場面でも解けるかな？',
        )
    }
  }
  return ''
}
function recentErrors() {
  const wrong = new Map()
  for (const e of state.events) {
    if (!byId[e.id] || e.invalid || !['演習', 'テスト'].includes(e.type)) continue
    if (e.ok && !e.help) wrong.delete(e.q)
    else if (!e.ok) wrong.set(e.q, e)
  }
  const a = [...wrong.values()].filter((e) => active().includes(byId[e.id])).reverse()
  return a.length
    ? section('間違えた問題を解き直す', sub(a.length + '問')) +
        list(
          join(a.slice(0, 10), (e) =>
            btn(
              'repeatQ:' + e.id + ':' + e.i,
              `<div>${byId[e.id].title}${sub(esc(e.q.slice(0, 54)))}</div>${ic('go')}`,
              'item',
            ),
          ),
        )
    : ''
}
function skills() {
  const all = state.events.filter((e) => !e.invalid)
  const rows = [
    ['知識を思い出す', (e) => e.type === '暗記'],
    ['手順を使う', (e) => e.type === '計算' || (!e.self && e.i < 4)],
    ['理由を説明する（自己評価）', (e) => e.self],
    ['応用・転移', (e) => e.type === '入試大問' || (e.i >= 4 && !e.self)],
  ]
  return (
    section('力のつき方') +
    list(
      join(rows, ([t, fn]) => {
        let a = all.filter(fn),
          n = a.filter((e) => e.ok && !e.help).length
        return row(esc(t), sub(a.length ? n + ' / ' + a.length + '回' : '未挑戦'), 'item')
      }),
    )
  )
}
function customQuiz() {
  let cs = state.custom.map((a, i) => [a, i]).filter(([a]) => a[0] && a[1])
  if (!cs.length) return ''
  let [a, i] = shuffle(cs)[0]
  return (
    section('家族が作った問題') +
    box(
      `<p class="question">${esc(a[0])}</p><textarea id="mine" placeholder="考えを書いてみよう"></textarea><details><summary>解答と比べる</summary><div class="answer">${esc(a[1])}<p>${esc(a[2])}</p></div><div class="flex">${btn('mine:' + i + ':0', 'もう一度', 'outline')}${btn('mine:' + i + ':1', 'できた', 'primary')}</div></details>`,
    )
  )
}
