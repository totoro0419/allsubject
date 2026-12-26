// Separate from authoring: substitute each printed answer into its physical constraints.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import build from '../studio/science.mjs'
import draw from '../studio/science-art.mjs'
const env=vm.createContext({units:[],guides:[]})
env.window=env
for(const f of ['science','rs-guide'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),env)
const all=build(env.units,env.guides)
const links=(await import('../studio/science-links.mjs')).default
for(const u of env.units){
 assert.equal(links[u.id].length,u.qs.length,u.id)
 for (const key of links[u.id])assert(all.some(l=>l.id===key)&&key.startsWith(u.id+'-'),key)
}
const prompts=(await import('../studio/science-prompts.mjs')).default
for (const [key,p] of Object.entries(prompts)) {
 const [id,index]=key.split(':')
 assert(env.units.find(u=>u.id===id)?.qs[index],key)
 assert(p.length===5&&new Set(p).size===5&&p.every(x=>x.trim()),key)
}
const lessons=Object.fromEntries(all.map(l=>[l.id.split('-')[1],l]))
let steps=0
for(const l of all){
 assert(l.problems.some(q=>q[4]==='第一手'),l.id)
 assert(l.problems.some(q=>q[4]!=='第一手'),l.id)
 const [opening,guide]=l.scenes
 assert(opening.text.includes('？')&&!opening.question,l.id)
 assert(guide.art[1]===-1&&guide.art[2]&&!guide.question,l.id)
 assert(l.scenes.some(s=>s.text===l.example&&s.title==='例題'&&s.question?.length===5),l.id)
 assert.equal(new Set(l.scenes.map(s=>JSON.stringify(s.art))).size,l.scenes.length,l.id)
 for(const s of l.scenes){
  for(let n=0;n<=10;n++){
   const svg=draw(s.art,n/10)
   assert(!/undefined|NaN|Infinity|width="-|height="-| r="-/.test(svg),l.id)
   steps++
  }
 }
}
const tests={
 pressure:x=>2*120===120*x,
 track:x=>x*.2===8,
 series:x=>x*30===30+30,
 breath:x=>x-3-3===5,
 water:x=>x+3*(3-x)===7,
 food:x=>6*4*x===8*6,
 float:x=>100-x===60,
 phase:x=>x/3===1,
 density:x=>Math.abs(54/x+36-56)<1e-8,
 salt:x=>100*(45-x)===30*(100-20),
 acid:x=>12*(14+x)===30*8,
 oxide:x=>(9-x)*2===6*(11-9),
 stop:x=>Math.abs((4-x)*15-42)<1e-8,
 lever:x=>x*8+40*5===60*10,
 pulley:x=>x*2===80+20,
 spring:x=>150*(34-x)===100*(40-x),
 wheel:x=>x*Math.PI===2*Math.PI,
 pend:x=>x*(6-1)===9,
 branch:x=>900===300+x*3,
 mirror:x=>x/2===35,
 lens:x=>30*x===14*15,
 sound:x=>x*2/340===.3,
 shadow:x=>x*80===6*100,
 stars:x=>x*4+60===30*4,
 humidity:x=>x+4*12===4*25*.8,
 wave:x=>120*x===(120-72)*(x+12),
 river:x=>x*2===8,
 layers:x=>30-(40-x)===(30-20)*1.5,
 vessel:x=>3*x===15*2,
 error:x=>18-2===11-2+x,
}
for(const [id,f] of Object.entries(tests)){
 const s=lessons[id].problems[1][1].normalize('NFKC')
 assert(f(Number(s.match(/[0-9.]+/)[0])),id+' '+s)
}
const texts={
 pressure:[20,10,2],season:[73.4,26.6,46.8],scope:[2,20],
 breath:[8],water:[3,6],float:[30],density:[.8,1.2],salt:[12],acid:[6],oxide:[3],stop:[1],lever:[4,14,15],pulley:[40,24],
 spring:[11],wheel:[9],pend:[16],branch:[.5],mirror:[65],lens:[3],sound:[340],stars:[80,20],humidity:[60,3],wave:[10,20],layers:[55,50,5],vessel:[1,.2],graph:[1.5],error:[61]
}
for(const [id,expected] of Object.entries(texts)){
 const words=lessons[id].scenes.find(s=>s.title==='答えと理由').text.normalize('NFKC').match(/[0-9.]+/g).map(Number)
 assert(expected.every(x=>words.includes(x)),id)
}
// Verify labelled observations and relative directions in selected diagrams.
assert(draw(['moon',2],1).includes('上弦'))
assert(draw(['moon',7],1).includes('満月'))
assert(draw(['moon',10],1).includes('下弦'))
assert(draw(['wave',5],1).includes('20 秒後'))
assert(draw(['branch',5],1).includes('0.5 A'))
assert(draw(['lever',5],1).includes('＜'))
console.log({lessons:all.length,links:Object.values(links).flat().length,steps,prompts:Object.keys(prompts).length,exercises:all.flatMap(l=>l.problems).length,substitutions:Object.keys(tests).length,exampleNumbers:Object.keys(texts).length})
