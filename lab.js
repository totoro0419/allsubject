const labIds = {
  exchange: ['M06', 'E05', 'E06'],
  race: ['M10', 'M11'],
  area: ['M13', 'M14'],
  solid: ['M15'],
  ratio: ['M05', 'M07'],
  balance: ['E01', 'E03', 'E04'],
  lever: ['R07'],
  moon: ['R10'],
  water: ['R05'],
  circuit: ['R08'],
  atlas: ['R01', 'R02'],
  map: ['S01', 'S02', 'S04'],
  history: ['S05', 'S06', 'S07', 'S08', 'S09'],
  data: ['S12', 'M17'],
}
const blue = '#2d72ce',
  green = '#16a486',
  red = '#f06e3a',
  inkBlue = '#203957'
const line = (x, y, a, b, c = inkBlue, w = 3) =>
  `<path d="M${x} ${y} L${a} ${b}" stroke="${c}" stroke-width="${w}"/>`
const txt = (x, y, t, size = 17, c = inkBlue) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${c}">${t}</text>`
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const diagrams = {
  exchange: [
    '14枚の札で46点。2点の札を何枚、5点に交換する？',
    [['5点の札', 0, 14, 0]],
    (n) => [
      repeat(14, (i) => {
        let x = 29 + (i % 7) * 64,
          y = 32 + Math.floor(i / 7) * 77
        return rect(x, y, 49, 62, i < n ? red : blue) + txt(x + 25, y + 39, i < n ? 5 : 2, 24, 'white')
      }) + txt(245, 209, `2 × (14 − ${n}) ＋ 5 × ${n} ＝ ${28 + n * 3}`),
      `${28 + n * 3}点　${n === 6 ? 'ぴったり！' : n < 6 ? 'あと' + (18 - 3 * n) + '点' : 3 * n - 18 + '点多い'}`,
    ],
    '交換しても枚数は14枚。元の2点がなくなるので1枚あたりの増加は3点。連立なら、5点をx枚、2点をy枚として、5x＋2y＝46 から x＋y＝14 の両辺の2倍を引く。この引き算が、全部2点と考えた28点を取り除く操作だ。',
  ],
  race: [
    '毎分60mの人を8分後に毎分100mで追う。いつ追いつく？',
    [['追い始めてからの分数', 0, 16, 0]],
    (n) => [
      line(30, 88, 460, 88) +
        line(30, 161, 460, 161) +
        txt(130, 42, '先に出た人  ' + (480 + 60 * n) + ' m') +
        txt(130, 139, '追う人  ' + 100 * n + ' m') +
        dot(30 + (480 + 60 * n) / 4, 88, 12, red) +
        dot(30 + 25 * n, 161, 12, blue) +
        line(30 + 25 * n, 80, 30 + 25 * n, 166, blue, 1),
      n === 12 ? '出会った！' : `${n < 12 ? '残り' : '追い越して'} ${Math.abs(480 - 40 * n)} m`,
    ],
    '最初の差は480m。二人とも同じ向きに進むため、1分ごとに差が100−60＝40m縮まる。反対向きなら、差の縮み方はどう変わる？',
  ],
  area: [
    '三角形の頂点を横に動かすと、面積は変わる？',
    [
      ['頂点の横の位置', 1, 15, 6],
      ['高さ（cm）', 1, 6, 4],
    ],
    (n, h) => [
      line(20, 190, 470, 190) +
        line(20, 190 - h * 25, 470, 190 - h * 25, blue, 2) +
        `<polygon points="120,190 370,190 ${n * 25 + 20},${190 - h * 25}" fill="#64b5fc99" stroke="${blue}" stroke-width="2"/>` +
        line(n * 25 + 20, 190, n * 25 + 20, 190 - h * 25, red) +
        txt(245, 220, '底辺 10 cm') +
        txt(n * 25 + 40, 180 - h * 10, h + ' cm'),
      `10 × ${h} ÷ 2 ＝ ${5 * h} cm²`,
    ],
    '同じ三角形をもう1枚合わせると平行四辺形。底辺と高さを保ったまま傾けても面積は同じ。高さは斜めの辺の長さではない。',
  ],
  ratio: [
    '赤と白の玉が3対5。白が14個多いとき、1区切りは何個？',
    [['1区切りの個数', 1, 12, 4]],
    (n) => [
      repeat(
        5,
        (i) =>
          rect(59 + i * 74, 125, 71, 42, blue) +
          txt(94 + i * 74, 153, n, 18, 'white') +
          (i < 3 ? rect(59 + i * 74, 54, 71, 42, red) + txt(94 + i * 74, 82, n, 18, 'white') : ''),
      ) + txt(356, 83, '差 ' + n * 2 + ' 個'),
      `赤 ${n * 3}個　白 ${n * 5}個　合計 ${n * 8}個`,
    ],
    '差の14個は2区切り分。3対5という比だけでは実際の個数は決まらない。',
  ],
  solid: [
    '立方体を底面と平行に切る。切り口の面積は変わる？',
    [
      ['切る高さ（底辺10cm）', 1, 9, 5],
      ['展開図を表示（1で表示）', 0, 1, 0],
    ],
    (h, n) => [
      n
        ? [
            [0, 1],
            [1, 1],
            [2, 1],
            [3, 1],
            [1, 0],
            [1, 2],
          ]
            .map(
              ([x, y], i) =>
                rect(111 + x * 67, 15 + y * 67, 65, 65, i === 1 || i === 3 ? blue : green) +
                txt(143 + x * 67, 55 + y * 67, ['左', '前', '右', '後', '上', '下'][i], 18, 'white'),
            )
            .join('')
        : `<g stroke="${blue}" stroke-width="2" fill="none"><path d="M140 70h140v140H140zM210 25h140v140H210zM140 70l70-45m70 45 70-45M140 210l70-45m70 45 70-45"/><path d="M140 ${210 - h * 14}h140l70-45H210z" fill="#ffb64aab" stroke="${red}"/></g>`,
      n ? '青い2面は向かい合う' : `断面 100 cm²　下の体積 ${100 * h} cm³`,
    ],
    '底面と平行ならどの高さでも一辺10cmの正方形。斜めに切ると三角形になる場合もある。展開図では折り線の向こう側にどの面が来るか、前の面を基準に追いかけよう。',
  ],
  balance: [
    '3x＋6＝21。両辺から同じ数を引くと何が残る？',
    [['両辺から引く数', 0, 6, 0]],
    (n) => [
      repeat(3, (i) => rect(27 + 37 * i, 80, 33, 50, blue) + txt(44 + 37 * i, 113, 'x', 23, 'white')) +
        repeat(6 - n, (i) => dot(158 + (i % 3) * 22, 94 + Math.floor(i / 3) * 24, 9, red)) +
        txt(245, 113, '＝', 24) +
        repeat(21 - n, (i) => dot(294 + (i % 5) * 34, 49 + Math.floor(i / 5) * 34, 12, green)),
      `3x ＋ ${6 - n} ＝ ${21 - n}`,
    ],
    '左右から同じだけ取り去っても、等しい関係は保たれる。3x＝15 の両側を3等分して x＝5。元の式に戻して確認しよう。',
  ],
  lever: [
    '左の6cmにおもり2個。右のおもり3個をどこにつるす？',
    [
      ['右の距離（cm）', 1, 8, 6],
      ['右のおもりの数', 1, 5, 3],
    ],
    (x, n) => [
      `<path d="M245 90l-45 115h90z" fill="#abbfd4"/><g transform="rotate(${Math.sign(x * n - 12) * 9} 245 90)">${rect(25, 78, 440, 14, inkBlue)}${repeat(17, (i) => line(45 + i * 25, 78, 45 + i * 25, 86, 'white', 2))}${repeat(2, (i) => rect(82, 94 + i * 16, 26, 15, blue))}${repeat(n, (i) => rect(232 + 25 * x, 94 + i * 16, 26, 15, red))}${dot(245, 87, 5, 'white')}</g>` +
        txt(245, 27, '左  2 × 6　　　右  ' + n + ' × ' + x),
      `12 ${12 > x * n ? '＞' : 12 === x * n ? '＝' : '＜'} ${x * n}　${12 === x * n ? 'つり合う' : 12 > x * n ? '左が下がる' : '右が下がる'}`,
    ],
    '支点から遠いほど同じ重さでも回すはたらきが大きい。棒の重さを無視し、水平からどちらに動き始めるかを示した図。傾きの大きさは模式的。',
  ],
  water: [
    '水100gに物質50gを加える。温度を下げたら、溶けた物質はどこへ行く？',
    [
      ['水温（℃）', 0, 80, 60],
      ['物質の量（g）', 0, 90, 50],
    ],
    (t, m) => {
      let d = Math.min(m, t + 10)
      return [
        rect(140, 65, 210, 135, '#92d4ff') +
          `<path d="M135 24v180h220V24" stroke="${blue}" fill="none" stroke-width="5"/>` +
          repeat(d, (i) => dot(155 + ((i * 41) % 180), 77 + ((i * 31) % 100), 3, blue)) +
          repeat(m - d, (i) => rect(146 + (i % 25) * 8, 193 - Math.floor(i / 25) * 8, 7, 7, red)) +
          txt(245, 46, '溶ける上限 ' + (t + 10) + ' g'),
        `溶けた量 ${d}g　固体 ${m - d}g`,
      ]
    },
    '架空の物質で、水100gあたりの溶解度を温度の数値＋10gとしたモデル。水が蒸発しなければ、上限を超えた分が固体で残る。実際の物質ごとに曲線は違う。',
  ],
  circuit: [
    '同じ抵抗を2つつなぐ。電池を通る電流はどうなる？',
    [
      ['0＝直列　1＝並列', 0, 1, 0],
      ['電源の電圧（V）', 1, 6, 3],
    ],
    (n, v) => [
      line(90, 45, 90, 190) +
        line(90, 190, 405, 190) +
        line(405, 190, 405, 45) +
        line(90, 45, 405, 45) +
        line(219, 173, 219, 207, blue, 6) +
        line(238, 161, 238, 219, blue, 6) +
        rect(170, 177, 44, 28, '#eff6ff') +
        txt(185, 195, v + 'V') +
        line(201, 190, 218, 190) +
        rect(220, 182, 15, 15, '#eff6ff') +
        (n
          ? line(90, 111, 405, 111) + rect(215, 94, 66, 34, green) + rect(215, 28, 66, 34, green)
          : rect(142, 28, 66, 34, green) + rect(288, 28, 66, 34, green)) +
        txt(246, 19, n ? '1本あたり ' + v / 10 + ' A' : '同じ電流'),
      `全体の電流 ${n ? v / 5 : v / 20} A`,
    ],
    '同じ10Ωの抵抗と理想的な電源のモデル。直列では通りにくさが2倍。並列なら各道に1個だけのときと同じ電流が流れ、合流すると2本分になる。',
  ],
  moon: [
    '右から太陽の光が来る。地球から見ると光る部分はどう変わる？',
    [['新月からの位置（8等分）', 0, 7, 2]],
    (n) => {
      let a = (n * Math.PI) / 4,
        b = Math.cos(a),
        s = n <= 4 ? 1 : -1
      return [
        dot(121, 112, 88, '#c8dcf4') +
          dot(121, 112, 85, '#eff6ff') +
          dot(121, 112, 21, blue) +
          txt(121, 118, '地球', 13, 'white') +
          `<g transform="translate(${121 + 86 * b} ${112 - 86 * Math.sin(a)})">${dot(0, 0, 15, inkBlue)}<path d="M0 -15a15 15 0 0 1 0 30z" fill="#ffca43"/></g>` +
          txt(257, 113, '← 光', 16) +
          dot(385, 110, 66, inkBlue) +
          repeat(132, (i) => {
            let w = Math.sqrt(4356 - (i - 66) ** 2)
            return line(385 + s * w * b, 44 + i, 385 + s * w, 44 + i, '#ffe995', 1.5)
          }) +
          txt(385, 206, '地上からの形'),
        [
          '新月',
          '三日月に近い形',
          '上弦の月',
          '満月の手前',
          '満月',
          '欠けていく月',
          '下弦の月',
          '新月の手前',
        ][n],
      ]
    },
    '左は北極の上空から。太陽側の半分は常に明るく、そのうち地球から見える割合が変わる。右は北半球で南の空に見える向きの模式図。普段の満ち欠けは地球の影ではない。',
  ],
  data: [
    '子どもの割合が低い町は、人数も少ない？',
    [
      ['B町の人口（万人）', 1, 5, 3],
      ['0＝割合　1＝人数', 0, 1, 0],
    ],
    (n, v) => [
      txt(240, 36, 'A町 1万人の20％　B町 ' + n + '万人の10％') +
        txt(49, 96, 'A') +
        txt(49, 166, 'B') +
        rect(72, 70, v ? 140 : 280, 40, blue) +
        rect(72, 140, v ? n * 70 : 140, 40, green),
      v ? `A町 2000人 ／ B町 ${n * 1000}人` : 'A町 20% ／ B町 10%',
    ],
    '架空の2町。割合に母数を掛けて初めて人数になる。どちらの学校が混雑するかまで判断するには定員なども必要。',
  ],
}

function lab(id) {
  if (!labIds[id]) return jump('learn')
  const group = Object.entries(labs).find(([k, a]) => a.some((x) => x[0] === id)),
    [k, a] = group
  let name = a.find((x) => x[0] === id)[1],
    u = labIds[id][0]
  main.innerHTML = `<div class="narrow lab" ${color(k)}>${titleRow(name, 'learn/' + k)}<div id="experiment" class="box gap"></div>${section('関連する講義')}${list(
    join(
      labIds[id].filter((x) => byId[x] && (!state.hideE || x[0] !== 'E')),
      (x) => item(byId[x]),
    ),
  )}</div>`
  const el = $('#experiment')
  if (id === 'map') return geo(el)
  if (id === 'history') return timeline(el)
  if (id === 'atlas') return atlas(el)
  let [q, fields, draw, why] = diagrams[id]
  el.innerHTML = `<h2>${q}</h2><p>先に予想してから、目盛りを動かして確かめよう。</p><input id="guess" class="gap" placeholder="自分の予想（任意）"><svg class="diagram gap" viewBox="0 0 490 235" aria-label="${name}"></svg><output></output>${join(fields, ([t, min, max, v], i) => `<label>${t}　<strong></strong><input type="range" min="${min}" max="${max}" value="${v}"></label>`)}<details class="gap"><summary>なぜこうなる？</summary><p class="lesson">${state.hideE && id === 'exchange' ? why.split('連立なら')[0] : why}</p><p>予想と比べて、理由を説明できた？</p><div class="flex"><button class="outline">もう一度</button><button class="primary">説明できた</button></div></details>`
  let sliders = [...el.querySelectorAll('input[type=range]')],
    key = 'lab-' + id,
    d = (state.drafts[key] ||= {})
  $('#guess').value = d.guess || ''
  sliders.forEach((s, i) => (s.value = d.values?.[i] ?? s.value))
  function update() {
    const values = sliders.map((s) => {
      s.previousElementSibling.textContent = s.value
      return +s.value
    })
    const [shape, result] = draw(...values)
    el.querySelector('svg').innerHTML = shape
    el.querySelector('output').textContent = result
    d.guess = $('#guess').value
    d.values = values
    save()
  }
  el.oninput = update
  update()
  el.querySelectorAll('button').forEach(
    (b, i) =>
      (b.onclick = () => {
        log(u, !!i, q, '実験', { self: true })
        notify('記録しました')
        el.querySelector('details').open = false
      }),
  )
}
const eras = [
  [603, '冠位十二階の制定', '家柄に加え能力なども重視し、国の仕組みを整える動き。'],
  [710, '平城京へ都を移す', '奈良の都で律令にもとづく政治。'],
  [794, '平安京へ都を移す', '桓武天皇が京都に都を移す。'],
  [1016, '藤原道長が摂政になる', '天皇の母方の親族が強い力を持った。'],
  [1192, '源頼朝が征夷大将軍になる', '幕府成立をどの段階で見るかとは分けて考える。'],
  [1221, '承久の乱', '幕府は京都に六波羅探題を置いた。'],
  [1274, '文永の役', '元の軍が北九州に攻めて来た。'],
  [1467, '応仁の乱が始まる', '長い戦乱で京都が荒れた。'],
  [1543, '種子島に鉄砲が伝わる（通説）', '戦い方が変わっていく。'],
  [1582, '本能寺の変', '織田信長の死後、秀吉が勢力を広げた。'],
  [1600, '関ヶ原の戦い', '徳川家康ら東軍が勝利。'],
  [1603, '徳川家康が征夷大将軍になる', '江戸を政治の中心とした。'],
  [1853, 'ペリーが浦賀に来航', '翌年に日米和親条約。'],
  [1867, '大政奉還', '徳川慶喜が朝廷に政権を返上。'],
  [1871, '廃藩置県', '藩から府県へ、中央政府の力が強まる。'],
  [1889, '大日本帝国憲法の発布', '翌年に第1回帝国議会。'],
  [1925, '普通選挙法の成立', '納税条件がなくなったが、女性には選挙権がなかった。'],
  [1946, '日本国憲法の公布', '施行は翌年5月3日。'],
  [1956, '日本が国連に加盟', '同年、日ソ共同宣言。'],
  [1972, '沖縄の日本復帰', '同年に日中共同声明。'],
]
function timeline(el) {
  let a = shuffle(eras).slice(0, 4),
    b = []
  function draw(done = false) {
    el.innerHTML = `<h2>古い出来事から順番に選ぼう</h2><div class="stack">${join([...b, ...a], (x, i) => `<button class="${i < b.length ? 'selected' : 'outline'}" data-i="${i}">${i < b.length ? i + 1 + '. ' : ''}${x[1]}</button>`)}</div>${
      done
        ? '<h3 class="gap">年代を確認</h3>' +
          join(
            [...b].sort((x, y) => x[0] - y[0]),
            (x) => `<div class="answer"><b>${x[0]}年　${x[1]}</b><p>${x[2]}</p></div>`,
          ) +
          '<button class="primary">次の4つ</button>'
        : sub('選んだ出来事をもう一度押すと取り消せます。')
    }`
    el.querySelectorAll('[data-i]').forEach((e, i) => {
      e.disabled = done
      e.onclick = () => {
        if (i < b.length) a.push(b.splice(i, 1)[0])
        else b.push(a.splice(i - b.length, 1)[0])
        if (!a.length) {
          let ok = b.every((x, j) => !j || b[j - 1][0] < x[0])
          log('S09', ok, b.map((x) => x[1]).join(' → '), '並べ替え')
          notify(ok ? '正解！' : '年代を確認しよう')
        }
        draw(!a.length)
      }
    })
    if (done) el.querySelector('.primary').onclick = () => timeline(el)
  }
  draw()
}
function atlas(el) {
  const samples = [
    ['アブラナ型の花', '花びら4枚、おしべ6本のうち4本が長い。ダイコンも同じ仲間。', 4, 6],
    ['サクラ型の花', '花びら5枚で、おしべは多数。花びらは根元まで分かれる。', 5, 24],
    ['ユリ型の花', '内側3枚と外側3枚の花被片。おしべ6本。葉脈は平行。', 6, 6],
    ['昆虫の体', '頭・胸・腹の3つ。脚は胸から3対出る。', 0, 3],
    ['クモの体', '頭胸部と腹部。歩く脚は頭胸部から4対出る。', 0, 4],
  ]
  let [name, reason, n, m] = shuffle(samples)[0]
  let shape = n
    ? repeat(
        n,
        (i) =>
          `<ellipse cx="245" cy="69" rx="34" ry="57" fill="${n === 4 ? '#ffe060' : n === 5 ? '#ffaac2' : '#ffa650'}" transform="rotate(${(i * 360) / n} 245 117)"/>`,
      ) +
      repeat(
        m,
        (i) =>
          `<g transform="rotate(${(i * 360) / m} 245 117)">${line(245, 117, 245, n === 4 && i % 3 === 0 ? 100 : 86, green)}${dot(245, n === 4 && i % 3 === 0 ? 100 : 86, 4, inkBlue)}</g>`,
      ) +
      dot(245, 117, 10, green)
    : repeat(2, (i) =>
        repeat(
          m,
          (j) =>
            `<path d="M245 ${72 + j * 13}l${i ? 72 : -72} ${-45 + j * 30}l${i ? 30 : -30} 25" stroke="${inkBlue}" stroke-width="6" fill="none"/>`,
        ),
      ) +
      dot(245, 160, 49, green) +
      dot(245, 87, m === 3 ? 34 : 42, blue) +
      (m === 3 ? dot(245, 38, 20, inkBlue) + line(245, 38, 209, 5) + line(245, 38, 281, 5) : '')
  el.innerHTML = `<h2>どの仲間？</h2><p>形や数に注目しよう。図は特徴を取り出した模式図です。</p><svg class="diagram" viewBox="0 0 490 235">${shape}</svg><div class="flex gap">${join(
    samples.filter((a) => !!a[2] === !!n),
    (a) => `<button class="outline">${a[0]}</button>`,
  )}</div><output></output>`
  el.querySelectorAll('button').forEach(
    (b) =>
      (b.onclick = () => {
        let ok = b.textContent === name
        log(n ? 'R01' : 'R02', ok, name, '図鑑')
        el.querySelector('.flex').innerHTML = '<button class="primary">次の図へ</button>'
        el.querySelector('button').onclick = () => atlas(el)
        el.querySelector('output').textContent = (ok ? '正解！' : '答えは') + name + '。' + reason
      }),
  )
}

const prefs =
  '愛知:名古屋 秋田 青森 千葉 愛媛:松山 福井 福岡 福島 岐阜 群馬:前橋 広島 北海道:札幌 兵庫:神戸 茨城:水戸 石川:金沢 岩手:盛岡 香川:高松 鹿児島 神奈川:横浜 高知 熊本 京都 三重:津 宮城:仙台 宮崎 長野 長崎 奈良 新潟 大分 岡山 沖縄:那覇 大阪 佐賀 埼玉:さいたま 滋賀:大津 島根:松江 静岡 栃木:宇都宮 徳島 東京:新宿区 鳥取 富山 和歌山 山形 山口:山口 山梨:甲府'
    .split(' ')
    .map((pair, i) => {
      let [p, c] = pair.split(':')
      return [
        p + (p === '北海道' ? '' : p === '東京' ? '都' : ['京都', '大阪'].includes(p) ? '府' : '県'),
        p === '東京' ? '新宿区' : (c || p) + '市',
        jpMap.locations[i].path,
      ]
    })
prefs.forEach(([p, c]) =>
  units
    .find((u) => u.id === 'S02')
    ?.cards.push([
      p + 'の庁舎がある市・区は？',
      c,
      p === '東京都'
        ? '資料で都庁所在地を「東京」とすることもあります。東京都庁の建物は新宿区にあります。'
        : '白地図でこの県・府・道を探そう。',
    ]),
)
function geo(el, mode = 0, target = shuffle(prefs)[0]) {
  let index = prefs.indexOf(target)
  const choices = shuffle([target, ...shuffle(prefs.filter((p) => p !== target)).slice(0, 3)])
  el.innerHTML = `<div class="tabs flex">${join(['位置 → 地名', '地名 → 位置', '庁所在地'], (t, i) => `<button class="${i === mode ? 'selected' : 'outline'}" data-mode="${i}">${t}</button>`)}</div>
 <h3>${['オレンジ色はどこ？', target[0] + ' はどの番号？', target[0] + 'の庁舎がある市・区は？'][mode]}</h3>
 <svg class="diagram gap" style="max-height:48vh" viewBox="${jpMap.viewBox}">${join(prefs, ([p, c, path], i) => `<path d="${path}" stroke="white" stroke-width="0.78" fill="${mode === 1 && choices.includes(prefs[i]) ? blue : mode !== 1 && i === index ? red : '#a5c5de'}"/>`)}</svg>
 <div class="flex">${btn('zoomMap', '拡大・全体', 'link')}${sub('地図 © MapSVG / @svg-maps/japan')}</div><div class="grid">${join(choices, (p, i) => `<button data-choice="${i}" class="outline">${mode === 1 ? i + 1 : p[mode === 2 ? 1 : 0]}</button>`)}</div>
 <output></output><small>地図を教材用に配色・注記。<a href="https://mapsvg.com/maps/japan" class="link">MapSVG</a><a class="link" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>`
  const svg = el.querySelector('svg'),
    paths = svg.querySelectorAll('path')
  if (mode === 1) {
    let centers = []
    choices.forEach((p, i) => {
      const b = paths[prefs.indexOf(p)].getBBox(),
        x = b.x + b.width / 2,
        y = b.y + b.height / 2
      let ax = x,
        ay = y
      for (let t = 0; centers.some((a) => Math.hypot(a[0] - ax, a[1] - ay) < 36) && t < 20; t++) {
        ax = Math.min(416, Math.max(20, x + Math.cos(t) * 38))
        ay = Math.max(20, y + Math.sin(t) * 46)
      }
      centers.push([ax, ay])
      svg.insertAdjacentHTML(
        'beforeend',
        line(x, y, ax, ay) + dot(ax, ay, 16, inkBlue) + txt(ax, ay + 7, i + 1, 21, 'white'),
      )
    })
  }
  el.querySelectorAll('[data-mode]').forEach((b, i) => (b.onclick = () => geo(el, i)))
  el.querySelector('[data-act="zoomMap"]').onclick = () => {
    if (svg.getAttribute('viewBox') !== jpMap.viewBox) svg.setAttribute('viewBox', jpMap.viewBox)
    else {
      let z = paths[index].getBBox()
      if (mode === 1) {
        svg.style.maxHeight = svg.style.maxHeight === '48vh' ? 'none' : '48vh'
        return
      }
      svg.setAttribute('viewBox', [z.x - 55, z.y - 55, z.width + 110, z.height + 110].join(' '))
    }
  }
  el.querySelectorAll('[data-choice]').forEach(
    (b, i) =>
      (b.onclick = () => {
        let ok = choices[i] === target
        log('S02', ok, target[0] + ' ' + target[1], '地図')
        paths[index].setAttribute('fill', red)
        if (mode === 1) svg.querySelectorAll('circle')[choices.indexOf(target)].setAttribute('fill', red)
        el.querySelector('output').textContent =
          (ok ? '正解！ ' : 'もう一度地図で確認しよう。 ') +
          (mode === 1 ? choices.indexOf(target) + 1 + '番　' : '') +
          target[0] +
          '　' +
          target[1]
        el.querySelector('.grid').innerHTML = '<button class="primary">次の問題へ</button>'
        el.querySelector('.grid button').onclick = () => geo(el, mode)
      }),
  )
}
