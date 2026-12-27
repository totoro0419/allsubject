/* Run with Node.js and Playwright. Set CHROMIUM_PATH if using a system browser. */
const { chromium }=require('playwright');
const { strict: assert }=require('node:assert');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try {
 const page=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const url=pathToFileURL(path.resolve(__dirname,'../math/tsurukame/index.html')).href;
 await page.goto(url);
 const original=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../data/math/05.json'),'utf8')).filter(p=>p.id.startsWith('M0503-'));
 assert.deepEqual(await page.evaluate(()=>questions),original.map(p=>p.question));
 const info=await page.evaluate(()=>scenes.map(({part,name,gate,start,end})=>({part,name,gate,start,end})));
 const gates=info.filter(s=>s.gate);
 assert.deepEqual(gates.map(s=>s.part),['例題','確認','応用','チャレンジ']);
 assert.equal(info.filter(s=>s.name==='方程式で見る').length,4);
 const click=s=>page.locator(s).click(),status=()=>page.evaluate(()=>({pos,playing,active,rate}));
 await click('#start');
 assert.equal((await status()).playing,true);
 await click('#toggle');
 const t=(await status()).pos;
 await page.waitForTimeout(230);
 assert.equal((await status()).pos,t);
 await page.selectOption('#speed','0.75');
 await page.evaluate(()=>go(scenes[7].start+2));
 await page.reload();
 await click('.resume');
 assert.equal((await status()).active,7);
 assert.equal((await status()).rate,.75);
 await page.selectOption('#speed','3');
 for(const q of gates){
   await page.evaluate(t=>go(t-.2,true),q.start);
   await page.locator('#explain').waitFor({state:'visible'});
   let stop=await status();
   assert.equal(stop.pos,q.start);
   assert.equal(stop.playing,false);
   await click('#explain');
   assert.equal((await status()).playing,true);
   assert((await status()).pos>=q.end);
 }
 await click('#menu');
 assert.equal((await status()).playing,false);
 await click('[data-i="9"]');
 await click('#try');
 assert.equal((await status()).playing,false);
 const tickets=page.locator('#bars button');
 assert.equal(await tickets.count(),10);
 for(let i=0;i<10;i++){
  await tickets.nth(i).tap();
  assert.match(await page.innerText('#current'),new RegExp('合計 '+(23+i*3)+' 点'));
 }
 await click('#resetLab');assert.match(await page.innerText('#current'),/20 点/);
 await click('#returnLab');
 await page.evaluate(()=>setPlaying(false));
 await click('#next');assert.equal((await status()).active,10);
 await click('#prev');assert.equal((await status()).active,9);
 await page.evaluate(()=>go(scenes[0].start));
 await click('#full');await page.waitForFunction(()=>document.fullscreenElement||studio.classList.contains('expand'));
 await click('#full');await page.waitForFunction(()=>!document.fullscreenElement&&!studio.classList.contains('expand'));
 for(const [width,height] of [[320,568],[360,800],[393,852],[390,640],[430,920],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1418,944],[512,715],[654,652],[912,600],[1480,650]]){
   await page.setViewportSize({width,height});
   const bad=await page.evaluate(()=>{
     const rect=s=>document.querySelector(s).getBoundingClientRect();
     let problems=[];
     for(let i=0;i<scenes.length;i++){
       display(scenes[i].end-.15);
       let {top,bottom,left,right}=rect('#stage');
       if(i===0){
         if(rect('.cover').top<top-1||rect('.cover').bottom>bottom+1)problems.push('cover');
         continue;
       }
       let h=rect('.heading'),w=rect('.work'),cap=rect('.summary'),d=rect('.diagram');
       if(w.top<h.bottom-1||w.bottom>cap.top+1||w.right>right||cap.bottom>bottom+1||
           h.top<top-1||w.left<left||(d.bottom>w.top+2&&d.right<=w.right+1&&d.left<w.right-5))problems.push(i);
     }
     if(document.body.scrollWidth>innerWidth)problems.push('overflow');
     return problems;
   });
   assert.deepEqual(bad,[],width+'×'+height+' '+JSON.stringify(bad));
 }
 await page.evaluate(()=>go(duration-.1,true));
 await page.waitForFunction(()=>!playing&&pos===duration);
 assert.equal((await page.evaluate(()=>read().resume)),0);
 assert.deepEqual(errors,[]);
 console.log(info.length+' scenes, 4 question pauses, 10 interactive tickets, 15 viewports checked');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
