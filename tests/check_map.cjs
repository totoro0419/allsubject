// Serve the site root over HTTP. Override MAP_URL and CHROMIUM_PATH as needed.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function check(browser) {
  const url = process.env.MAP_URL || 'http://127.0.0.1:8712/'
  const page = await browser.newPage({ viewport:{width:1280,height:800}, hasTouch:true, reducedMotion:'reduce' })
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', e=>errors.push(e.message))
  const el = selector=>page.locator(selector)
  const click = selector=>el(selector).click()
  const selected = ()=>el('.tile[aria-pressed=true]').getAttribute('data-unit')
  const transform = ()=>el('#plane').evaluate(p=>p.style.transform)
  const stage = i=>'#detail '+(i===0?'.primary':'')+'[data-part="'+i+'"]'
  const back = async ()=>{
    await click('#back')
    await el('#lesson').waitFor({state:'hidden'})
  }
  async function open(i) {
    await click(stage(i))
    const frame = page.frameLocator('#board iframe')
    await frame.locator('#stage .heading').waitFor()
    if (i) {
      await frame.locator('#explain').waitFor()
      assert.equal(await frame.locator('.heading span').innerText(),['','確認','応用','チャレンジ'][i])
      assert.equal(await frame.locator('#toggle').getAttribute('aria-label'),'解説を見る')
    }
    return frame
  }

  await page.goto(url)
  assert.equal(await selected(),'M0503')
  assert.equal(await el('#chapterList button').count(),18)
  assert.equal(await el('#plane [data-a=M0501][data-b=M0503]').count(),1)
  // Traverse every published chapter. Long names and large graphs must still
  // have distinct, finite tile positions.
  for(const name of ['算数','理科','社会']) {
    await page.getByRole('button',{name,exact:true}).click()
    const count = await page.evaluate(()=> {
      const units = new Set()
      const buttons = document.querySelector('#chapterList').getElementsByTagName('button')
      for (let i=0; i<buttons.length; i++) {
        buttons[i].click()
        const boxes = []
        for (const tile of document.querySelectorAll('.tile')) {
          const r=tile.getBoundingClientRect()
          if (!r.width || !r.height || boxes.some(b=>b.left<r.right && b.right>r.left && b.top<r.bottom && b.bottom>r.top))
            throw Error('Invalid tile layout for '+tile.dataset.unit)
          boxes.push(r)
          units.add(tile.dataset.unit)
        }
      }
      return units.size
    })
    assert.equal(count,{算数:122,理科:303,社会:222}[name])
  }
  await click('#search')
  await el('#panel input').fill('つるかめ')
  await click('#panel [data-goto=M0503]')
  assert.equal(await selected(),'M0503')
  await click('#overview')
  assert.equal(await el('#plane .tile').count(),18)
  await click('[data-unit=c4]')
  assert.equal(await selected(),'M0503')

  // The pointer starts and ends over the same tile, but this is a pan.
  const before = await transform()
  const tile = await el('[data-unit=M0501]').boundingBox()
  const x=tile.x+tile.width/2, y=tile.y+tile.height/2
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+42,y+23,{steps:6})
  await page.mouse.up()
  assert.equal(await selected(),'M0503')
  assert.notEqual(await transform(),before)
  await click('[data-unit=M0501]')
  assert.equal(await selected(),'M0501')
  await click('[data-unit=M0503]')
  const z = await el('#fit').innerText()
  await click('#more')
  assert.notEqual(await el('#fit').innerText(),z)
  const view = await transform()
  let frame = await open(0)
  await frame.locator('#toggle[aria-label="一時停止"]').waitFor()
  await frame.locator('#menu').click()
  await frame.locator('[data-i="7"]').click()
  await back()
  assert.equal(await transform(),view)
  assert.match(await el(stage(0)).innerText(),/つづき/)
  await page.reload()
  assert.equal(await transform(),view)
  frame = await open(0)
  assert.equal(await frame.locator('#rows [aria-current=true]').getAttribute('data-i'),'7')
  await back()

  const note = '24 ÷ 6 ＝ 4問\n<見直し> & 検算'
  for (const [i,result,label] of [[1,'retry','要復習'],[2,'self','自力正解'],[3,'help','解説で理解']]) {
    frame = await open(i)
    if (i===3) await frame.locator('#explain').click()
    await click('#record')
    if (i===3) await frame.locator('#toggle[aria-label="再生"]').waitFor()
    await el('#panel textarea').fill(note+i)
    await click('#panel [data-result='+result+']')
    await el('#popup').waitFor({state:'hidden'})
    await back()
    assert.match(await el(stage(i)).innerText(),new RegExp(label))
  }
  await page.reload()
  assert.match(await el(stage(1)).innerText(),/要復習/)
  assert.match(await el(stage(2)).innerText(),/自力正解/)
  assert.match(await el(stage(3)).innerText(),/解説で理解/)
  await click('[data-unit=M0501]')
  await click('#review')
  await click('#panel [data-goto=M0503]')
  assert.equal(await selected(),'M0503')
  await open(1)
  await click('#record')
  assert.equal(await el('#panel textarea').inputValue(),note+1)
  await click('#close')
  await back()

  for (const [width,height] of [[1440,900],[1024,768],[820,620],[768,1024],[390,844],[320,568],[667,375]]) {
    await page.setViewportSize({width,height})
    await click('#center')
    const overlaps = await page.evaluate(()=>{
      const box = s=>document.querySelector(s).getBoundingClientRect()
      const bad = []
      const controls = [...document.querySelectorAll('#subjects button,#review,#search,#more,#less,#center')]
      for(const b of controls){
        const r=b.getBoundingClientRect()
        if(!r.width || r.x<0 || r.right>innerWidth+1 || r.bottom>innerHeight+1 ||
            !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))) bad.push(b.id||b.textContent)
      }
      if(document.body.scrollWidth>innerWidth+1) bad.push('overflow')
      if(innerWidth>=800 && (box('#chapters').right>box('#map').left+1 || box('#map').right>box('#inspector').left+1))
        bad.push('panes')
      return bad
    })
    assert.deepEqual(overlaps,[],width+'×'+height+': '+overlaps)
  }
  await page.setViewportSize({width:390,height:844})
  await el('#openList').tap()
  await el('#chapterList [data-chapter="4"]').tap()
  await click('#center')
  const touch = await page.context().newCDPSession(page)
  const field = await el('#field').boundingBox()
  const pinch = (type,r)=>touch.send('Input.dispatchTouchEvent',{
    type,touchPoints:r ? [-1,1].map((dir,id)=>({id,x:field.x+field.width/2+dir*r,y:field.y+field.height/2})) : []
  })
  await pinch('touchStart',45)
  await pinch('touchMove',65)
  await pinch('touchEnd')
  assert(parseInt(await el('#fit').innerText())>100,'pinch should enlarge the map')
  await click('#center')
  await el('[data-unit=M0503]').tap()
  for(const direction of [1,-1]) {
    const handle = await el('#handle').boundingBox()
    const x = handle.x + handle.width/2, y = handle.y + handle.height/2
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
    await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+direction*65}]})
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await el(stage(2)).waitFor({state:direction===1?'hidden':'visible'})
  }
  await touch.detach()
  await open(2)
  await back()
  assert.equal(await selected(),'M0503')
  assert.deepEqual(errors,[])
  console.log('Map, chapter layouts, search, drag, zoom, pinch, swipes, resume, all four stages, saved answers, review and 7 viewport sizes checked')
}

;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  try { await check(browser) } finally { await browser.close() }
})().catch(e=>{console.error(e); process.exitCode=1})
