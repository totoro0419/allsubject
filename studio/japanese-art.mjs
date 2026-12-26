// A mark follows the text. In the last stage both quotations travel to their new roles.
const blue = '#1164c9',
  red = '#bb4935',
  dark = '#1b3855',
  grey = '#62768d'
const safe = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const ease = (x) => {
  x = Math.min(1, Math.max(0, x))
  return x * x * (3 - 2 * x)
}
const txt = (x, y, s, col = dark, size = 27, align = 'middle', width = 580) =>
  `<text x="${x}" y="${y}" fill="${col}" text-anchor="${align}" font-weight="600" font-size="${Math.min(size, width / Math.max(s.length, 1))}">${safe(s)}</text>`
const path = (d, color, p = 1, sw = 3) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - p}"/>`
function mark(s, y, color, p) {
  const [pre, focus = '', post = ''] = s.split('|'),
    text = pre + focus + post
  const size = Math.min(29, 560 / text.length),
    start = 320 - (size * text.length) / 2,
    x = start + size * pre.length
  const len = size * focus.length * ease(p)
  return (
    `<rect x="${x - 1}" y="${y - size}" width="${len}" height="${size + 9}" rx="3" fill="${color}" opacity=".13"/>` +
    Array.from(text, (a, i) =>
      txt(
        start + (i + 0.5) * size,
        y,
        a,
        i >= pre.length && i < pre.length + focus.length && i < pre.length + len / size ? color : dark,
        size,
      ),
    ).join('') +
    (len > 0 ? path('M' + x + ' ' + (y + 8) + 'h' + len, color) : '')
  )
}
export default function draw(art, t, lesson, i) {
  if (art[0] === 'preface') {
    const [, title, setting, subject, question] = art
    return (
      txt(320, 53, '『' + title + '』', grey, 23) +
      txt(320, 117, setting, dark, 29) +
      path('M320 137v33m-9 -9l9 9 9-9', blue, ease(t * 2)) +
      txt(320, 212, subject, dark, 30) +
      path('M129 229H511', '#99c6ef', ease(t * 2.7 - 1), 6) +
      txt(320, 295, question, red, 29)
    )
  }
  if (art[0] === 'paragraph') {
    const value = art[1] || lesson.scenes[i].text
    const width = value.length > 155 ? 26 : 23,
      rows = []
    for (let j = 0; j < value.length;) {
      let end = Math.min(value.length, j + width)
      if ('、。！？」』）'.includes(value[end])) end++
      if ('「『（'.includes(value[end - 1])) end--
      rows.push(value.slice(j, end))
      j = end
    }
    const fs = Math.min(24, 590 / (width + 1), 286 / (rows.length * 1.48)),
      line = fs * 1.48
    let pos = 0
    return rows
      .map((s, j) => {
        const y = 171 + (j - (rows.length - 1) / 2) * line,
          x = 28
        const len = Math.min(s.length, Math.max(0, (art[2] ? 1 : t) * value.length * 1.04 - pos))
        const col = len === 0 ? grey : dark
        pos += s.length
        return (
          '<rect x="' +
          x +
          '" y="' +
          (y - fs * 0.86) +
          '" width="' +
          len * fs +
          '" height="' +
          fs * 1.14 +
          '" fill="#dceeff"/>' +
          txt(x, y, s, col, fs, 'start', 590)
        )
      })
      .join('')
  }
  const [stage, lines, axis, roles, conclusion, mode] = art
  if (stage === -1) {
    const p = ease((t - 0.12) * 2.1),
      q = ease((t - 0.49) * 2.25)
    return (
      txt(320, 56, axis, grey, 22) +
      mark(lines[0], 142, blue, p) +
      mark(lines[1], 250, red, q) +
      path('M238 186 H402', '#b7cbde', p, 2)
    )
  }
  const a = stage === 0 ? ease(t * 1.6) : 1,
    b = stage < 1 ? 0 : stage === 1 ? ease(t * 1.55) : 1
  const compare = stage === 2 ? ease(t * 1.65) : stage > 2 ? 1 : 0,
    move = stage === 3 ? ease(t * 1.45) : stage > 3 ? 1 : 0
  const left = lines[0].split('|')[1],
    right = lines[1].split('|')[1]
  const y1 = 82,
    y2 = 173
  let svg = txt(320, 32, axis, grey, 22)
  if (stage < 3) {
    svg += mark(lines[0], y1, blue, a) + mark(lines[1], y2, red, b)
    if (stage >= 1) {
      const mid = (s, f) =>
        320 + Math.min(29, 560 / (s.length - 2)) * (s.split('|')[0].length + (f.length - s.length + 2) / 2)
      const from = mid(lines[0], left),
        to = mid(lines[1], right)
      svg += path('M' + from + ' 100 Q' + from + ' 125 ' + (from + to) / 2 + ' 125 T' + to + ' 141', blue, b)
    }
    if (compare) {
      svg += path('M135 217h370', '#b3cde9', compare) + txt(320, 267, mode, blue, 27)
    }
  } else {
    const join = stage === 4 ? ease(t * 1.8) : 0
    const x1 = 320 - 158 * move,
      x2 = 320 + 158 * move
    svg +=
      txt(x1, y1 + move * 7, left, blue, 32, 'middle', 278) +
      txt(x2, y2 - 84 * move, right, red, 32, 'middle', 278)
    for (const [x, c, role] of [
      [x1, blue, roles[0]],
      [x2, red, roles[1]],
    ]) {
      if (move > 0.5) svg += path('M' + x + ' 108v33m-7 -7l7 7 7-7', c, (move - 0.5) * 2)
      if (move > 0.85) svg += txt(x, 184, role, c, 25, 'middle', 285)
      if (join) svg += path('M' + x + ' 205Q' + x + ' 244 320 244', c, join)
    }
    if (lesson.id === 'J07-text1' && move > 0.9) {
      svg +=
        '<rect x="165" y="215" width="310" height="44" rx="5" fill="#e3eefb"/>' +
        txt(320, 245, '祖母が帰宅に気づくため', dark, 22)
    }
    if (join > 0.74) svg += txt(320, 296, conclusion, dark, 28)
  }
  return svg
}
