// Run at the project root with node studio/social-verify.mjs.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import build from './social.mjs'
import draw from './social-art.mjs'
import prompts from './social-prompts.mjs'
import targets from './social-links.mjs'
const env=vm.createContext({units:[],guides:[]})
env.window=env
for(const file of ['society','rs-guide','map'])vm.runInContext(readFileSync(file+'.js','utf8'),env)
globalThis.jpMap=env.jpMap
const films=build(env.units,env.guides)
const qseen=new Set(env.units.flatMap(u=>u.qs.map(q=>q[0])))
const cseen=new Set(env.units.flatMap(u=>u.cards.map(c=>c[0])))
const one=(id)=>films.find(l=>l.id===id)
const must=(id,pattern)=>assert.match(one(id).scenes.at(-2).text,pattern,id)
let scenes=0,ticks=0
const models=new Set()
const introductions=new Set()
assert.equal(films.length,60)
for(const u of env.units){
 assert.equal(targets[u.id].length,u.qs.length,u.id)
 for(const id of targets[u.id])assert(id.startsWith(u.id+'-')&&one(id),id)
 const examples=[u.example,...env.guides.filter(g=>g[0]===u.id).map(g=>g[3])]
 for(const ex of examples) assert.equal(films.filter(l=>l.id.startsWith(u.id+'-')&&l.example===ex).length,1,u.id)
}
for(const [key,q] of Object.entries(prompts)){
 const [unit,i]=key.split(':')
 assert(env.units.find(u=>u.id===unit).qs[i],key)
 assert(q.length===5&&q.every(v=>v.trim())&&new Set(q.slice(1,4)).size===3,key)
}
for(const film of films){
 const {id,problems,cards}=film
 assert(problems.some(q=>q[4]==='第一手'),id)
 const [intro,orient]=film.scenes
 assert.equal(intro.title,'今日の問い',id)
 assert.equal(intro.art[0],'opening',id)
 assert.equal(intro.art[1],id)
 assert(intro.art.slice(2).length===3&&intro.art.slice(2).every(x=>x.trim()),id)
 assert(!introductions.has(intro.text),id+' repeated opening')
 introductions.add(intro.text)
 assert.equal(orient.title,'場面をつかむ',id)
 assert.equal(orient.art.at(-1),0,id+' board orientation')
 const qindex=film.scenes.findIndex(s=>s.question)
 assert(qindex>3&&qindex<film.scenes.length-2,id)
 assert.equal(film.scenes[qindex-1].title,'例題',id)
 assert.equal(film.scenes[qindex-1].text,film.example,id)
 assert.notEqual(film.scenes[qindex].question[4],film.scenes[qindex+1].text,id+' duplicated feedback')
 for(const [q,a,why,h,type,opt] of problems){
   assert(!qseen.has(q)&&a&&why&&h,id+' '+q)
   assert(type==='記述'?opt.length>=2:new Set([a,...opt]).size===3,id)
   qseen.add(q)
 }
 for(const [q,a] of cards){
   assert(!cseen.has(q)&&a,id+' '+q)
   cseen.add(q)
 }
 for(const s of film.scenes){
   ++scenes
   models.add(s.art[0])
   for(const t of [0,.11,.39,.7,.93,1]){
     const svg=draw(s.art,t)
     assert(svg.length>40&&!/undefined|NaN|Infinity/.test(svg),id+' '+s.title)
     ++ticks
   }
 }
}
// Independent numerical invariants, including the denominator of each ratio.
must('S01-map',new RegExp(String(6*25000/100)+'m'))
must('S01-hour',new RegExp('月曜日の午後'+(2+(90-135)/15+12)+'時'))
must('S03-trade',new RegExp(String(200*(120-100))+'円'))
must('S07-money',new RegExp(String((900-720)*2/90)+'本'))
must('S08-tax',new RegExp(String(100*.03/10*100)+'％'))
must('S10-votes',new RegExp(String(240-240/3)+'人'))
must('S12-share',new RegExp(String(30000/10)+'人'))
must('S12-children',new RegExp(String(309-213)+'万人'))
must('S12-storm',new RegExp(String(32/2)+'個'))
assert.equal([213,243,268,296,309].reduce((a,b)=>a+b),1329)
assert.equal(one('S12-index').problems[1][1],(200-180)/200*100+'％')
// The two-city chart needs both cities, without the answer before the checkpoint.
for(const city of ['東京','新潟'])assert(draw(['rain',5],1).includes('>'+city+'<'))
for(const reading of [180.9,59.7,2.5,5.4]){
 assert(!draw(['rain',5],1).includes('>'+reading+'<'))
 assert(draw(['rain',6],1).includes('>'+reading+'<'))
}
assert(!draw(['clocks',5],1).includes('月曜'))
assert(draw(['clocks',6],1).includes('月曜 午後11時'))
const pauseBoard=id=>draw(one(id).scenes.find(s=>s.question).art,1)
assert(!pauseBoard('S04-height').includes('矢印は移動'))
assert(pauseBoard('S02-river').includes('矢印は移動'))
assert(!pauseBoard('S08-peace').includes('1972年'))
assert(!pauseBoard('S08-war').includes('空襲の危険'))
assert(pauseBoard('S07-open').includes('20束') && pauseBoard('S07-open').includes('40束'))
assert(!pauseBoard('S07-open').includes('60束'))
assert(draw(['exports',6],1).includes('60束')&&draw(['exports',6],1).includes('80束'))
assert.equal(one('S03-stock').scenes.at(-2).art[0],'release')
assert.equal(one('S03-city').scenes.at(-2).art[0],'density')
const anchors=['180.9','59.7']
const temps=['2.5','5.4']
for(const [i,phase] of [2,3].entries()){
 const svg=draw(['rain',phase],1)
 const [,height]=svg.match(/<rect x="80"[^>]* height="([^"]+)"/)
 const [,y]=svg.match(/<path d="M94 ([\d.]+) L/)
 assert.equal((+height/0.6).toFixed(1),anchors[i])
 assert.equal(((261-Number(y))/6).toFixed(1),temps[i])
}
for(const [phase,label] of [[4,'反対'],[8,'棄権']]){
 const svg=draw(['seats',phase],1)
 assert.equal(svg.match(/>賛成</g).length,14)
 assert(svg.includes('>'+label+'<'))
}
console.log({films:films.length,scenes,ticks,models:models.size,legacyPrompts:Object.keys(prompts).length,links:Object.values(targets).flat().length})
