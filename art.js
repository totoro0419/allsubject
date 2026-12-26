const icons = {
  today: 'M3 10 12 3l9 7v10h-6v-7H9v7H3z',
  learn: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  review: 'M3 10a9 9 0 1 1 1 7M3 4v6h6M12 8v5l3 2',
  test: 'M8 4H5v17h14V4h-3M8 2h8v5H8zM9 14l2 2 4-5',
  record: 'M4 20v-7h3v7zM11 20V4h3v16zM18 20V9h3v11z',
  search: 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  mark: 'M5 3h14v18l-7-5-7 5z',
  go: 'm9 6 6 6-6 6',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  back: 'M21 12H4l7-7m-7 7 7 7',
  close: 'M5 5l14 14M5 19 19 5',
  check: 'M4 12l5 5L20 6',
  time: 'M12 7v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  pen: 'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',
  gear: 'M4 7h5m4 0h7M4 17h10m4 0h2M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  card: 'M3 8h16v12H3zM7 4h15v12M8 14h6',
  spark: 'M11 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9M19 2v5m-2-2h5',
  cal: 'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
  play: 'M7 4v16l13-8z',
}
const ic = (key, n = 21) =>
  `<svg width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${icons[key]}"/></svg>`
function picture(k) {
  const art = {
    M: '<g transform="rotate(-14 54 58)"><path fill="#1971d7" d="M13 14v80h87z"/><path fill="#48a1fc" fill-rule="evenodd" d="M10 10v80h87zM28 51v22h25z"/><path stroke="#dff6ff" stroke-width="3" d="M21 90v-7m10 7v-5m10 5v-7m10 7v-5m10 5v-7m10 7v-5"/></g><g transform="rotate(26 78 45)"><rect x="70" y="7" width="16" height="68" rx="3" fill="#ffbc44"/><path d="M80 18h6v57h-6z" fill="#f19132"/><path d="M70 75h16l-8 17" fill="#ffd99b"/><path d="M75 86h6l-3 7" fill="#233c77"/><rect x="70" y="7" width="16" height="10" rx="3" fill="#ff7668"/><path d="M70 19h16" stroke="white" stroke-width="4"/></g>',
    J: '<g transform="rotate(-10 55 55)"><path fill="#c63942" d="M9 33q25-8 46 6 22-13 46-6v54q-27-6-46 6-21-12-46-6z"/><path fill="#ff7965" d="M5 25q25-8 50 6 24-14 50-6v56q-28-6-50 6-21-12-50-6z"/><path fill="#fff1d8" d="M12 18q23-5 43 9 17-12 43-9v57q-26-3-43 8-18-11-43-8z"/><path fill="#fffcf4" d="M55 27q17-12 43-9v57q-26-3-43 8z"/><path fill="none" stroke="#efbd90" stroke-width="3" d="M21 34q12-1 25 6M21 45q12-1 25 6M21 56q12-1 25 6M64 40q13-7 25-6M64 51q13-7 25-6M64 62q13-7 25-6"/><path fill="#f24d41" d="M72 19l11-2v28l-6-4-5 6z"/></g>',
    R: '<g transform="rotate(11 54 55)"><path fill="#fff" stroke="#12a487" stroke-width="4" d="M39 16h30v24l25 39q6 14-11 14H27q-17 0-11-14l23-39z"/><path fill="#26ceb2" d="M33 58q9-4 20 0t22 0l15 24q2 7-8 7H28q-11 0-8-8z"/><path fill="#0eb597" d="M21 80q30 8 57-17l12 19q2 7-8 7H28q-11 0-7-9"/><rect x="33" y="10" width="42" height="10" rx="5" fill="#10a88b"/><g fill="white"><circle cx="49" cy="69" r="5"/><circle cx="64" cy="79" r="3"/></g><circle fill="#54d4c9" cx="56" cy="45" r="5"/></g><circle fill="#68c75b" cx="88" cy="28" r="7"/><circle fill="#18b8a8" cx="31" cy="30" r="4"/>',
    S: '<g transform="rotate(20 54 50)"><path d="M54 4v92M54 9a41 41 0 1 1 0 82" fill="none" stroke="#6349ad" stroke-width="5"/><circle cx="54" cy="50" r="35" fill="#8872eb"/><path fill="#b7acf9" d="M21 42q6-24 31-27l13 6-7 9-12-1-2 11-9 4-5 10zM45 52l16-6 9 7-4 16-10 10-5-13-10-5zM76 23q17 12 12 34l-10-4-6-13 7-7z"/><path d="M29 26q-8 50 47 50-42 27-56-18-4-18 9-32" fill="#472aa4" opacity=".2"/></g><path d="M49 89h9v9h-9" fill="#6144b4"/><path d="M34 100q0-5 7-5h25q6 0 6 5" fill="#886dea"/>',
  }
  return `<svg class="pic" viewBox="0 0 112 110" aria-hidden="true">${art[k === 'E' ? 'M' : k]}</svg>`
}
