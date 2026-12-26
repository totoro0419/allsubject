// Rendering, captions and narration share a single, seekable timeline.
const Cinema = (() => {
  const symbols = {
    pause: 'M8 4v16M16 4v16',
    prev: 'M5 5v14M19 5 8 12l11 7z',
    next: 'M19 5v14M5 5l11 7-11 7z',
    sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 4q7 8 0 16',
    mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
    full: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    cc: 'M3 4h18v16H3zM10 9H7v6h3M17 9h-3v6h3',
    replay: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
    index: 'M8 6h13M8 12h13M8 18h13M3 6h1m-1 6h1m-1 6h1',
    enlarge: 'M10 6v8M6 10h8M15 15l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  }
  Object.assign(icons, symbols)
  const format = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
  const squeeze = (v, l, h) => Math.max(l, Math.min(h, v))
  const yomikata = (s) =>
    s
      .normalize('NFKC')
      .replace(/(\d+)\s*[／/]\s*(\d+)/g, '$2ぶんの$1')
      .replace(/(\d+)\s*:\s*(\d+)/g, '$1たい$2')
      .replace(
        /(\d)\s*(km|cm|mm|m)([23])/g,
        (_, n, u, p) =>
          n +
          (p === '2' ? '平方' : '立方') +
          { km: 'キロメートル', m: 'メートル', cm: 'センチメートル', mm: 'ミリメートル' }[u],
      )
      .replace(
        /(\d)\s*(km|cm|mm|mL|m|kg|g|L|%|°C|°|円|人|秒|分|時|倍)/g,
        (_, n, u) =>
          n +
          ({
            km: 'キロメートル',
            cm: 'センチメートル',
            mm: 'ミリメートル',
            m: 'メートル',
            kg: 'キログラム',
            g: 'グラム',
            mL: 'ミリリットル',
            L: 'リットル',
            '%': 'パーセント',
            '°C': '度',
            '°': '度',
          }[u] || u),
      )
      .replace(/(^|[\s(=、])[-−](?=\d)/g, '$1マイナス')
      .replace(/(\d)-(\d)/g, '$1ひく$2')
      .replace(
        /[×÷+=−→□△]/g,
        (s) =>
          ({
            '×': 'かける',
            '÷': 'わる',
            '+': 'たす',
            '=': 'は、',
            '−': 'ひく',
            '→': '、次に',
            '□': 'しかく',
            '△': 'さんかく',
          })[s],
      )
      .replace(/上弦/g, 'じょうげん')
      .replace(/下弦/g, 'かげん')
      .replace(/一辺/g, 'いっぺん')
      .replace(/水面/g, 'すいめん')
      .replace(/食塩水/g, 'しょくえんすい')
      .replace(/(\d+)分後/g, (_, n) => n + (/[013468]$/.test(n) ? 'ぷんご' : 'ふんご'))
      .replace(/(\d)−/g, '$1ひく')
      .replace(/清少納言/g, 'せいしょうなごん')
      .replace(/方丈記/g, 'ほうじょうき')
      .replace(/徒然草/g, 'つれづれぐさ')
      .replace(/兼好法師/g, 'けんこうほうし')
      .replace(/更級日記/g, 'さらしなにっき')
      .replace(/鴨長明/g, 'かものちょうめい')
      .replace(/推敲/g, 'すいこう')
      .replace(/問屋/g, 'とんや')
      .replace(/令制国/g, 'りょうせいこく')
      .replace(/月食/g, 'げっしょく')
      .replace(/生糸/g, 'きいと')
      .replace(/(\d)分の(\d)/g, '$1ぶんの$2')
  function clauses(text) {
    const parts = text.match(/[^。！？!?\n]+[。！？!?\n]*[」』）]?|[。！？!?\n]+/gu) || [text]
    const out = []
    for (let s of parts) {
      while (s.length > 50) {
        // Prefer clause endings. Do not sever a number, unit or short quotation.
        const cuts = [
          ...s
            .slice(0, 48)
            .matchAll(
              /、|」|』|けれども|けれど|ならば|なので|だから|すると|ために|について|では|には|から|まで|ので|[はがをにでとやもへ]/gu,
            ),
        ]
        const candidates = cuts
          .map((m) => ({ i: m.index + m[0].length, p: m[0] === '、' ? 3 : m[0].length > 1 ? 2 : 1 }))
          .filter((o) => o.i >= 14 && s.length - o.i >= 7 && !/[」』）、。]/.test(s[o.i]))
        const best = candidates.sort((a, b) => b.p - a.p || b.i - a.i)[0]
        let n = best?.i || 41
        if (!best) while (n > 24 && /[0-9０-９a-zA-Z.℃％%／/]/.test(s[n])) n--
        out.push(s.slice(0, n))
        s = s.slice(n)
      }
      if (out.length && s.length < 10 && out.at(-1).length + s.length <= 46) out[out.length - 1] += s
      else if (s.trim()) out.push(s)
    }
    return out
  }
  function timeline(lesson) {
    let time = 0,
      points = []
    const chapters = lesson.scenes.map((s, i) => {
      const start = time,
        text = clauses(s.text),
        audio = s.speech ? clauses(s.speech) : []
      for (const [j, t] of text.entries()) {
        const spoken = yomikata(audio.length === text.length ? audio[j] : t)
        const d = Math.max(2.5, spoken.length / 5.8 + 0.65)
        points.push({ i, j, text: t, spoken, start: time, end: time + d })
        time += d
      }
      return { ...s, start, end: time, i }
    })
    return { points, chapters, total: time }
  }
  function position(tl, t) {
    const cue = tl.points.find((x) => x.end > t) || tl.points.at(-1)
    const scene = tl.chapters[cue.i]
    return { cue, scene, t: squeeze((t - scene.start) / (scene.end - scene.start), 0, 1) }
  }
  function restoreTime(film, tl, record) {
    const at = +record.at || 0
    if (!film.legacy?.length || record.revision === 2 || at <= 0) return squeeze(at, 0, tl.total)
    const old = film.legacy,
      i = old.findIndex(([end]) => end > at)
    if (i < 0) return tl.total
    const start = old[i - 1]?.[0] || 0,
      [end, index] = old[i],
      chapter = tl.chapters[index]
    return chapter.start + ((at - start) / (end - start)) * (chapter.end - chapter.start)
  }
  // Update changed attributes while a scene moves. Rebuild on any change to text,
  // element order or attribute structure, and always rebuild after a seek.
  function boardWriter(board) {
    const tags = /(<[a-zA-Z][^>]*>)/g
    const attr = / ([\w-]+)="([^"&]*)"/g
    let previous = '',
      tokens = [],
      nodes = []
    function patch(next) {
      if (tokens.length !== next.length || nodes.length * 2 + 1 !== next.length) return false
      for (let j = 0; j < next.length; j++) {
        if (tokens[j] === next[j]) continue
        if (!(j % 2) || next[j].replace(attr, ' $1') !== tokens[j].replace(attr, ' $1')) return false
        const node = nodes[(j - 1) / 2]
        for (const [, key, value] of next[j].matchAll(attr)) {
          if (node.getAttribute(key) !== value) node.setAttribute(key, value)
        }
      }
      return true
    }
    return (svg, reset) => {
      if (previous === svg) return
      const next = svg.split(tags)
      if (reset || !patch(next)) {
        board.innerHTML = svg
        nodes = board.querySelectorAll('*')
      }
      tokens = next
      previous = svg
    }
  }
  let stop = () => {}
  const getArt = (unit) => import('./movies/' + subjectArt[unit[0]] + '-art.mjs')
  async function getFilm(id) {
    const u = films[id].unit
    const [data, module] = await Promise.all([
      fetch('./movies/' + u + '.json').then((r) => {
        if (!r.ok) throw Error(r.status)
        return r.json()
      }),
      getArt(u),
    ])
    return [data.find((d) => d.id === id), module.default]
  }
  const key = (name, title, icon, inner = '', cls = '') =>
    '<button type="button" data-player="' +
    name +
    '" class="' +
    cls +
    '" aria-label="' +
    title +
    '" title="' +
    title +
    '">' +
    (icon ? ic(icon) : '') +
    inner +
    '</button>'
  const secs = (n) =>
    '<svg width="27" height="27" viewBox="0 0 30 30" aria-hidden="true"><path d="M5 12a11 11 0 1 1 1 9M5 5v7h7" fill="none" stroke="currentColor" stroke-width="2" transform="' +
    (n < 0 ? '' : 'translate(30 0) scale(-1 1)') +
    '"/><text x="15" y="20" text-anchor="middle" font-size="13" fill="currentColor">5</text></svg>'
  function shell(id, jumpTo) {
    if (!Object.hasOwn(films, id) || (state.hideE && id.startsWith('E'))) {
      queueMicrotask(() => jump('today'))
      return ''
    }
    const host = document.createElement('div')
    let disposed = false
    stop = () => {
      disposed = true
    }
    queueMicrotask(async () => {
      if (disposed) return
      main.replaceChildren(host)
      host.innerHTML = '<p class="narrow gap" role="status">授業を読み込み中…</p>'
      try {
        const [film, draw] = await getFilm(id)
        if (!disposed) {
          stop = mount(host, film, draw, jumpTo)
          if (jumpTo !== undefined) {
            history.replaceState(null, '', '#watch/' + id)
            param = undefined
          }
        }
      } catch (e) {
        if (disposed) return
        console.error(e)
        host.innerHTML =
          '<div class="narrow gap">' +
          titleRow('授業を開けませんでした', 'unit/' + films[id].unit) +
          '<p>通信を確認して、もう一度開いてください。保存済みの教材は復習からも使えます。</p><button class="primary gap">再試行</button></div>'
        host.querySelector('button').onclick = render
      }
    })
    return ''
  }
  function mount(host, lesson, draw, jumpTo) {
    const { id, title, goal } = lesson,
      info = films[id],
      unit = info.unit,
      k = unit[0]
    const tl = timeline(lesson),
      { total, chapters } = tl
    const progress = (state.watch ??= {}),
      p = (progress[id] ??= { at: 0 })
    const local = (sel) => host.querySelector(sel)
    const controller = new AbortController(),
      listen = (node, type, fn) => node.addEventListener(type, fn, { signal: controller.signal })
    let time =
      Number.isInteger(+jumpTo) && chapters[+jumpTo] ? chapters[+jumpTo].start : restoreTime(lesson, tl, p)
    let rate = [0.75, 1, 1.25, 1.5, 2].includes(state.speed) ? state.speed : 1
    let playing = false,
      frame = 0,
      last = 0,
      cue = null,
      scene = null,
      spoken = null,
      pending = null,
      lastDraw = -1,
      lastSave = 0,
      alive = true
    let textMode = false,
      voice = null,
      synth = window.speechSynthesis,
      serial = 0,
      speaking = false,
      deadline = 0
    const exampleAt = chapters.findIndex(
      (s) => s.example || s.title.includes('例題') || s.text === lesson.example,
    )
    const btnAt = (x) => local('[data-player="' + x + '"]')
    const practice = link('quiz/' + unit + '/' + info.qi, '自分で解く ' + ic('arrow', 18), 'primary')
    const ordered = Object.values(films).filter((f) => f.unit === unit),
      next = ordered[ordered.indexOf(info) + 1]
    const reader = id.match(/-textbook(\d+)$/)
    const sourceText = reader
      ? '<details class="passage"><summary>本文を読み返す</summary><div>' +
        chapters
          .filter((s) => s.art[0] === 'paragraph' && !s.art[2])
          .map((s) => '<p><b>' + esc(s.title) + '</b>' + esc(s.text) + '</p>')
          .join('') +
        '</div></details>'
      : ''
    const onward =
      '<div class="flex follow">' +
      practice +
      (reader ? link('reading/' + reader[1], '全文と設問', 'outline') : '') +
      (info.nc ? link('deck/' + unit + '/' + id, '暗記カード', 'outline') : '') +
      (next ? link('watch/' + next.id, '次の授業', 'link') : link('test/' + unit, '単元テスト', 'link')) +
      '</div>'
    host.className = 'studio'
    host.setAttribute('style', color(k).slice(7, -1))
    host.innerHTML = `<div class="film-head">
     ${link('unit/' + unit, ic('back') + '<span class="sr">単元に戻る</span>')}
     <div><small>${names[k]}　/　${esc(byId[unit].title)}</small><h1>${esc(title)}</h1></div>
     ${key('bookmark', 'この授業にしおり', 'mark')}${key('read', '文章モード', 'learn', '<span>文章</span>')}${key('list', 'チャプター', 'index')}
   </div>
   <div class="theater">
    <div class="projection">
     <div class="surface">
       <div class="board-title"><b></b><span></span>${key('zoom', '図の拡大・縮小', 'enlarge')}</div>
       <div class="viewport"><svg viewBox="0 0 640 340" class="board" role="img"></svg></div>
       <div class="captions" lang="ja"></div>
     </div>
     <div class="console">
       <div class="ruler"><time></time><input type="range" id="seek" aria-label="再生位置" min="0" step="0.01" max="${total}"><time>${format(total)}</time></div>
       <div class="playbar">
       <div>${key('prev', '前の場面', 'prev')}${key('back', '5秒戻す', null, secs(-1))}${key('play', '再生', 'play', '', 'playkey')}${key('ahead', '5秒進める', null, secs(1))}${key('next', '次の場面', 'next')}</div>
       <div>${key('replay', 'この場面をもう一度', 'replay')}<select aria-label="再生速度" id="rate">${[0.75, 1, 1.25, 1.5, 2].map((n) => '<option value="' + n + '">' + n + '×</option>').join('')}</select>
       ${key('cc', '字幕', 'cc')}${key('voice', '日本語音声', 'sound')}${key('full', '全画面', 'full')}</div>
       </div>
     </div>
    </div>
    <aside class="prompt" aria-label="授業の問い" hidden></aside>
    <aside class="chapters">
     <section class="reference" hidden><h2>例題</h2><p>${esc(lesson.example)}</p>${sourceText}</section>
     <div class="chapter-top"><h2>チャプター</h2>${key('hide', '閉じる', 'close')}</div>
     <div class="sequence">${chapters.map((s) => '<button data-player="go" data-pos="' + s.i + '"><time>' + format(s.start) + '</time><span>' + esc(s.title) + '</span>' + (s.question ? '<b aria-label="発問">?</b>' : '') + '</button>').join('')}</div>
    </aside>
   </div>
   <details class="mobile-reference" hidden><summary>例題を読み返す</summary><p>${esc(lesson.example)}</p>${sourceText}</details>
   <article class="transcript" hidden></article>
   <div class="after-film"><div><small>この授業の目標</small><p>${esc(goal)}</p></div>${onward}</div>
   <div class="voice-note" role="status"></div>`
    const board = local('.board'),
      seek = local('#seek'),
      cap = local('.captions'),
      prompt = local('.prompt'),
      read = local('.transcript')
    const setPressed = (x, v) => btnAt(x).setAttribute('aria-pressed', !!v)
    const captionOn = () => {
      cap.hidden = !!state.noSubs
      setPressed('cc', !state.noSubs)
    }
    const shout = (msg) => {
      const n = local('.voice-note')
      n.textContent = msg
      n.animate([{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], {
        duration: 3200,
        fill: 'forwards',
      })
    }
    function voiceList() {
      voice = synth
        ?.getVoices()
        .filter((x) => /^ja([-_]|$)/i.test(x.lang))
        .sort((a, b) => Number(b.localService) - Number(a.localService))[0]
      if (!voice) state.noSubs = false
      captionOn()
      btnAt('voice').innerHTML = ic(voice && state.narrate !== false ? 'sound' : 'mute')
      btnAt('voice').title = voice
        ? '日本語音声　' + voice.name
        : '日本語音声が見つかりません。字幕で再生します'
      setPressed('voice', voice && state.narrate !== false)
    }
    function hush() {
      serial++
      speaking = false
      spoken = null
      if (synth && (synth.speaking || synth.pending)) synth.cancel()
    }
    function speak() {
      if (!playing || !voice || state.narrate === false || cue === spoken) return
      const mark = ++serial
      // Speech starts on a short caption boundary. Never queue text from a previous position.
      const say = new SpeechSynthesisUtterance(cue.spoken)
      say.lang = 'ja-JP'
      say.voice = voice
      say.rate = rate
      spoken = cue
      speaking = true
      deadline = performance.now() + 1000 * (3 + (2.2 * (cue.end - cue.start)) / rate)
      say.onend = () => {
        if (serial === mark) speaking = false
      }
      say.onerror = () => {
        if (mark === serial) fallback()
      }
      try {
        synth.speak(say)
      } catch {
        fallback()
      }
    }
    function fallback() {
      hush()
      state.narrate = false
      state.noSubs = false
      voiceList()
      shout('音声を再生できないので、字幕に切り替えました')
    }
    function checkpoint() {
      if (!alive) return
      p.at = time
      p.revision = 2
      if (pending == null) delete p.checkpoint
      else
        p.checkpoint = {
          i: pending,
          order: Array.from(prompt.querySelectorAll('[data-option]'), (b) => +b.dataset.option),
          pick: prompt.querySelector('[data-player="answer"][aria-pressed="true"]')?.dataset.option,
        }

      p.updated = Date.now()
      state.lastFilm = id
      lastSave = performance.now()
      save()
    }
    function paint(force = false) {
      const at = position(tl, time)
      if (scene !== at.scene) {
        scene = at.scene
        local('.board-title b').textContent = String(scene.i + 1).padStart(2, '0')
        local('.board-title span').textContent = scene.title
        const items = host.querySelectorAll('[data-player="go"]')
        for (let b of items) b.setAttribute('aria-current', String(+b.dataset.pos === scene.i))
        const target = items[scene.i],
          seq = target.parentElement
        if (
          target.offsetTop < seq.scrollTop ||
          target.offsetTop + target.offsetHeight > seq.scrollTop + seq.clientHeight
        )
          seq.scrollTop = target.offsetTop - 50
        board.setAttribute('aria-label', scene.title + '。' + scene.text)
        const inExample = exampleAt >= 0 && scene.i >= exampleAt && scene.i < chapters.length - 1
        local('.reference').hidden = local('.mobile-reference').hidden = !inExample
        host.classList.toggle('intro', scene.i === 0)
        cap.scrollTop = 0
        local('.viewport').scrollTo(0, 0)
        force = true
      }
      if (cue !== at.cue || force) {
        cue = at.cue
        if (scene.i === 0) {
          // Keep the opening question visible between utterances.
          const parts = tl.points.filter((p) => p.i === 0)
          cap.innerHTML =
            '<p>' +
            parts
              .map((p) => '<span' + (p === cue ? ' class="spoken"' : '') + '>' + esc(p.text) + '</span>')
              .join('') +
            '</p>'
          const focus = cap.querySelector('.spoken')
          cap.scrollTop = 0
          if (cap.scrollHeight > cap.clientHeight && !cap.hidden) {
            const line = focus.getBoundingClientRect(),
              box = cap.getBoundingClientRect()
            if (line.bottom > box.bottom) cap.scrollTop = Math.max(0, line.top - box.top - 6)
          }
        } else {
          cap.textContent = cue.text
          cap.scrollTop = 0
        }
      }
      if (force || time !== lastDraw) {
        const svg = draw(scene.art, at.t, lesson, scene.i)
        writeBoard(svg, force)
        lastDraw = time
      }
      const stamp = format(time)
      if (local('time').textContent !== stamp) {
        local('time').textContent = stamp
        seek.setAttribute('aria-valuetext', stamp + ' / ' + format(total))
      }
      seek.value = time
      seek.style.setProperty('--pos', (time / total) * 100 + '%')
    }
    const writeBoard = boardWriter(board)
    function control() {
      const b = btnAt('play'),
        s = playing ? '一時停止' : time >= total ? '最初から再生' : '再生'
      b.innerHTML = ic(playing ? 'pause' : time >= total ? 'replay' : 'play', 24)
      b.title = pending == null ? s : 'この場面を見直す'
      if (pending != null) b.innerHTML = ic('replay', 22)
      b.classList.toggle('restarting', pending != null || time >= total)
      b.setAttribute('aria-label', b.title)
      host.classList.toggle('playing', playing)
    }
    function pause() {
      playing = false
      cancelAnimationFrame(frame)
      hush()
      control()
      checkpoint()
    }
    function play() {
      if (playing || textMode) return
      if (pending != null) {
        // Replay the scene instead of cycling through a blocking dialog.
        jumpTime(scene.start, true)
        checkpoint()
        return
      }
      if (time >= total) {
        time = 0
        clearPanel()
      }
      playing = true
      last = performance.now()
      paint()
      control()
      speak()
      frame = requestAnimationFrame(tick)
    }
    function tick(now) {
      if (!playing || !alive) return
      let nextTime = Math.min(total, time + (Math.max(0, now - last) * rate) / 1000)
      last = now
      if (speaking && now > deadline) fallback()
      if (speaking && nextTime >= cue.end) nextTime = Math.max(time, cue.end - 0.001)
      if (nextTime >= scene.end && scene.question) {
        time = scene.end - 0.001
        paint()
        pause()
        pending = scene.i
        ask(scene.i)
        return
      }
      time = nextTime
      paint()
      speak()
      if (time >= total) {
        p.finished = true
        pause()
        finish()
        return
      }
      if (now - lastSave > 4500) checkpoint()
      frame = requestAnimationFrame(tick)
    }
    function jumpTime(value, resume = playing) {
      if (!prompt.hidden) {
        if (host.matches(':fullscreen,.maximized')) host.scrollTop = 0
        else if (host.getBoundingClientRect().top < -8)
          host.scrollIntoView({ block: 'start', behavior: 'instant' })
      }
      pending = null
      clearPanel()
      playing = false
      cancelAnimationFrame(frame)
      hush()
      time = squeeze(value, 0, total)
      paint(true)
      control()
      if (resume && time < total) play()
    }
    function clearPanel() {
      prompt.hidden = true
      prompt.replaceChildren()
      host.classList.remove('questioning', 'has-panel', 'completed', 'condensed')
      btnAt('list').disabled = false
      cap.hidden = !!state.noSubs
    }
    function showPanel(isQuestion) {
      host.classList.remove('outline-open')
      host.classList.add('has-panel')
      host.classList.toggle('questioning', isQuestion)
      host.classList.toggle('completed', !isQuestion)
      prompt.hidden = false
      btnAt('list').disabled = true
      prompt.scrollTop = 0
      if (host.matches(':fullscreen,.maximized')) host.scrollTop = 0
      else if (host.getBoundingClientRect().top < -8)
        host.scrollIntoView({ block: 'start', behavior: 'instant' })
      const heading = prompt.querySelector('h2')
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
      control()
    }
    function ask(i, saved = {}) {
      const [q] = chapters[i].question
      const order =
        Array.isArray(saved.order) &&
        saved.order.length === 3 &&
        [1, 2, 3].every((n) => saved.order.includes(n))
          ? saved.order
          : shuffle([1, 2, 3])
      pending = i
      const statement = exampleAt >= 0 && i >= exampleAt ? lesson.example : scene.text
      const context = statement === q ? '' : '<p class="problem-text">' + esc(statement) + '</p>'
      prompt.innerHTML =
        context +
        sourceText +
        '<div class="prompt-label">ここで考えよう</div>' +
        '<h2>' +
        esc(q) +
        '</h2><div class="answers">' +
        order
          .map(
            (index, j) =>
              '<button data-player="answer" class="outline" aria-label="' +
              esc(chapters[i].question[index]) +
              '" data-option="' +
              index +
              '" aria-pressed="false"><span class="choice-letter" aria-hidden="true">' +
              ['ア', 'イ', 'ウ'][j] +
              '</span><span>' +
              esc(chapters[i].question[index]) +
              '</span></button>',
          )
          .join('') +
        '</div><div class="feedback" role="status"></div><div class="prompt-actions">' +
        key('replay-question', '問いの前から見直す', 'replay', '見直す', 'link') +
        key('carry', '答えずに進む', null, '答えずに進む', 'link') +
        '</div>'
      showPanel(true)
      if (statement === scene.text || q === scene.text) host.classList.add('condensed')
      if ([1, 2, 3].includes(+saved.pick)) gradeChoice(+saved.pick, false)
      checkpoint()
    }
    function gradeChoice(pick, record = true) {
      if (pending == null || prompt.hidden || prompt.querySelector('button[disabled]')) return
      const q = chapters[pending].question,
        ok = pick === 1
      for (const btn of prompt.querySelectorAll('[data-player=answer]')) {
        const n = +btn.dataset.option
        btn.disabled = true
        btn.setAttribute('aria-pressed', n === pick)
        btn.classList.toggle('correct', n === 1)
        btn.classList.toggle('wrong', n === pick && !ok)
        if (n === 1 || n === pick) btn.querySelector('.choice-letter').textContent = n === 1 ? '○' : '×'
      }
      const feedback = prompt.querySelector('.feedback')
      feedback.innerHTML =
        '<strong>' + (ok ? '正解' : '正解は「' + esc(q[1]) + '」') + '</strong><p>' + esc(q[4]) + '</p>'
      if (record) log(unit, ok, q[0], '授業の発問', { film: id, scene: pending, revision: 2 })
      const carry = btnAt('carry')
      carry.className = 'primary'
      carry.textContent = '解説に進む'
      carry.setAttribute('aria-label', carry.textContent)
      if (record) {
        carry.focus({ preventScroll: true })
        const r = prompt.getBoundingClientRect(),
          end = carry.getBoundingClientRect().bottom
        if (end > r.bottom)
          prompt.scrollTop += Math.min(end - r.bottom + 10, feedback.getBoundingClientRect().top - r.top)
        if (r.left < local('.projection').getBoundingClientRect().right && end > innerHeight)
          carry.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }
    }
    function finish() {
      pending = null
      prompt.innerHTML =
        '<div class="prompt-label">授業のまとめ</div><h2>' +
        esc(title) +
        '</h2><p class="lesson">' +
        esc(chapters.at(-1).text) +
        '</p>' +
        onward +
        key('again', '初めから見る', 'replay', '初めから見る', 'link')
      showPanel(false)
    }
    function transcript() {
      const back = playing
      pause()
      textMode = !textMode
      local('.theater').hidden = textMode
      read.hidden = !textMode
      btnAt('list').disabled = textMode || !prompt.hidden
      setPressed('read', textMode)
      btnAt('read').innerHTML = textMode ? ic('play') + '映像' : ic('learn') + '<span>文章</span>'
      btnAt('read').setAttribute('aria-label', textMode ? '映像モード' : '文章モード')
      host.classList.toggle('reading-mode', textMode)
      if (!textMode) {
        paint(true)
        if (back) play()
        return
      }
      read.innerHTML =
        '<p>' +
        esc(goal) +
        '</p>' +
        chapters
          .map(
            (s) =>
              '<section><button data-player="from" data-pos="' +
              s.i +
              '">' +
              ic('play', 18) +
              ' ' +
              format(s.start) +
              '　' +
              esc(s.title) +
              '</button><p class="lesson">' +
              esc(s.text) +
              '</p>' +
              (s.question
                ? '<details><summary>' +
                  esc(s.question[0]) +
                  '</summary>' +
                  esc(s.question[1]) +
                  '。' +
                  esc(s.question[4]) +
                  '</details>'
                : '') +
              '</section>',
          )
          .join('') +
        onward
    }
    listen(host, 'click', async (e) => {
      const b = e.target.closest('[data-player]')
      if (!b) return
      const action = b.dataset.player
      switch (action) {
        case 'play':
          return playing ? pause() : play()
        case 'prev':
          jumpTime(chapters[Math.max(0, scene.i - 1)].start)
          break
        case 'next':
          jumpTime(scene.end)
          if (time >= total) finish()
          break
        case 'back':
          jumpTime(time - 5)
          break
        case 'ahead':
          jumpTime(time + 5)
          break
        case 'replay':
          jumpTime(scene.start, true)
          break
        case 'from':
          transcript()
          jumpTime(chapters[b.dataset.pos].start, false)
          host.scrollIntoView()
          break
        case 'go':
          jumpTime(chapters[b.dataset.pos].start)
          host.classList.remove('outline-open')
          host.scrollIntoView()
          break
        case 'list':
        case 'hide': {
          const open = host.classList.toggle('outline-open')
          if (open) {
            if (playing) pause()
            local('.chapters').scrollIntoView({ block: 'nearest' })
          } else host.scrollIntoView()
          break
        }
        case 'read':
          transcript()
          break
        case 'bookmark':
          p.star = !p.star
          setPressed('bookmark', p.star)
          shout(p.star ? 'しおりに保存しました' : 'しおりを外しました')
          break
        case 'zoom':
          setPressed('zoom', host.classList.toggle('zoomed'))
          break
        case 'full':
          if (document.fullscreenElement) await document.exitFullscreen()
          else if (host.classList.contains('maximized')) host.classList.remove('maximized')
          else
            try {
              await host.requestFullscreen()
            } catch {
              host.classList.add('maximized')
            }
          break
        case 'cc':
          state.noSubs = !state.noSubs
          captionOn()
          break
        case 'voice':
          if (!voice) {
            state.noSubs = false
            captionOn()
            shout('日本語音声が見つかりません。字幕で再生します')
            return
          }
          state.narrate = state.narrate === false
          hush()
          voiceList()
          speak()
          break
        case 'again':
          jumpTime(0, true)
          break
        case 'replay-question': {
          const first = exampleAt >= 0 && scene.i >= exampleAt ? exampleAt : Math.max(0, scene.i - 1)
          jumpTime(chapters[first].start, true)
          break
        }
        case 'answer':
          gradeChoice(+b.dataset.option)
          break
        case 'carry': {
          const end = chapters[pending].end
          jumpTime(end, true)
          if (end === total) finish()
          break
        }
      }
      checkpoint()
    })
    let dragging = false
    listen(seek, 'input', () => {
      dragging = playing || dragging
      jumpTime(+seek.value, false)
    })
    listen(seek, 'change', () => {
      if (dragging) play()
      dragging = false
      checkpoint()
    })
    local('#rate').value = rate
    listen(local('#rate'), 'change', (e) => {
      state.speed = rate = +e.target.value
      hush()
      speak()
      checkpoint()
    })
    listen(document, 'keydown', (e) => {
      if (textMode || e.target.matches('button, a, input, select, textarea')) return
      if (e.key === ' ') {
        e.preventDefault()
        playing ? pause() : play()
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        jumpTime(time + (e.key === 'ArrowLeft' ? -5 : 5))
        checkpoint()
      }
      if (e.key === 'Escape') host.classList.remove('maximized', 'outline-open')
    })
    listen(document, 'visibilitychange', () => {
      if (document.hidden) pause()
    })
    listen(window, 'pagehide', pause)
    if (synth) listen(synth, 'voiceschanged', voiceList)
    voiceList()
    setPressed('bookmark', p.star)
    paint(true)
    control()
    if (
      jumpTo === undefined &&
      p.revision === 2 &&
      p.checkpoint?.i === scene.i &&
      scene.question &&
      Math.abs(scene.end - time) < 0.03
    )
      ask(scene.i, p.checkpoint)
    else if (time === total) finish()
    checkpoint()
    return () => {
      pause()
      alive = false
      controller.abort()
      clearPanel()
    }
  }
  return {
    open: shell,
    close: () => {
      stop()
      stop = () => {}
    },
    getFilm,
    timeline,
    position,
    restoreTime,
    yomikata,
    format,
    boardWriter,
  }
})()
