const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']});
 try {
 const cx=await b.newContext({viewport:{width:1440,height:810},deviceScaleFactor:1});const p=await cx.newPage();
 await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('math/tsurukame/index.html')).href);
 await p.addStyleTag({content:`
 footer,#menu,#start,.resume,#try,#explain{display:none!important}
 #videoPrompt{position:absolute;right:4vw;letter-spacing:.12em;color:#ffda7e;font-size:1.26vw}
 .question .summary span:after{content:"　必要なときは動画を止めてね。";color:#ffda7e}
 .lesson{width:88cqw;height:86cqh;font-size:2.08cqw}
 .heading{gap:.75em}.work{letter-spacing:.015em}.problem{font-size:1em}
 .cover{width:84cqw}
 .slate{isolation:auto}#texture{z-index:0}header{z-index:1}
 `});
 await p.evaluate(()=>{document.querySelector('header').insertAdjacentHTML('beforeend','<div id="videoPrompt"></div>')});
 const dir=process.argv[2]+'/';
 let count=0;
 const schedule=await p.evaluate(()=>{
  const plan=[]
  for (let [i,s] of scenes.entries()){
    display(s.start);
    const steps=[], fps=20;
    // Record a still only once. Insert frames throughout motion.
    const n=(s.gate?({'例題':15,'確認':15,'応用':16,'チャレンジ':21}[s.part]||17):s.length)*fps;
    for(let j=0;j<n;j++){
      let t=j/fps;
      if(!j||i&&animated.some(a=>(t>=a.at&&t<=a.at+a.len+.06)||(a.end&&t>=a.end&&t<=a.end+.24)))steps.push(j)
    }
    plan.push({i,steps,n,part:s.part,name:s.name})
  }
  return plan
 })
 console.log('total',schedule.reduce((n,a)=>n+a.steps.length,0))
 fs.writeFileSync(dir+'timeline.json',JSON.stringify(schedule))
 const worker=async(p,which)=>{
  let c=await p.context().newCDPSession(p)
  while(true){
    const job=schedule.shift()
    if(!job)break
    let {i,steps}=job
    for(let j of steps){
     let filename=dir+i+'-'+j+'.jpg'
     
     await p.evaluate(([i,j])=>{display(scenes[i].start+j/20);$('videoPrompt').textContent=i?scenes[i].part+'   /   '+scenes[i].name:''},[i,j])
     let shot=await c.send('Page.captureScreenshot',{format:'jpeg',quality:95,optimizeForSpeed:true})
     fs.writeFileSync(filename,Buffer.from(shot.data,'base64'))
     count++
    }
    console.log(which,i,count,new Date().toISOString())
  }
 }
 let pages=[p]
 for(let i=0;i<2;i++){
   let pp=await p.context().newPage();
   await pp.goto(p.url())
   await pp.addStyleTag({content:await p.evaluate(()=>document.querySelector("style").textContent)})
   await pp.evaluate(()=>{document.querySelector('header').insertAdjacentHTML('beforeend','<div id="videoPrompt"></div>')});
   pages.push(pp)
 }
 await Promise.all(pages.map(worker))
 } finally {await b.close()}
})()
