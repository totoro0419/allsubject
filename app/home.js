'use strict'
const $ = id=>document.getElementById(id)
const paths = {
  search:'M17 17L22 22M19 10.8a8.2 8.2 0 1 1-16.4 0 8.2 8.2 0 0 1 16.4 0',
  mark:'M5 3.8Q5 2 7 2H17Q19 2 19 3.8V22L12 17.3 5 22Z',
  right:'M9 5L16 12 9 19',back:'M11 5L4 12 11 19M4 12H21',close:'M5 5L19 19M5 19L19 5',
  play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
  minus:'M5 12H19',plus:'M5 12H19M12 5V19',list:'M4 6H20M4 12H20M4 18H20',
  target:'M12 1V5M12 19V23M1 12H5M19 12H23M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  edit:'M4 16L17 3Q18 2 19 3L21 5Q22 6 21 7L8 20 3 21ZM15 5L19 9',
  check:'M4 12L10 18 20 6',
  map:'M3 4H9V10H3ZM15 14H21V20H15ZM6 10V17H15M9 7H18V14'
}
const icon=k=>'<svg class="icon '+k+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const mobile=matchMedia('(max-width:799px)')
const catalog=new Map()
subjects.forEach((subject,s)=>subject.chapters.forEach((ch,c)=>ch.units.forEach(u=>catalog.set(u.id,{...u,ch,c,s}))))
const trial='M0503', parts=['講義','確認','応用','チャレンジ']
const labels={started:'途中',done:'完了',self:'自力正解',help:'解説で理解',retry:'要復習'}
const storageKey='allsubject.map.v1'
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
let timer
function notify(msg){
  $('notice').textContent=msg
  $('notice').hidden=false
  clearTimeout(timer)
  timer=setTimeout(()=>$('notice').hidden=true,2400)
}
const state={selected:trial,marks:[],results:[],notes:[],views:{},last:{},...read(storageKey)}
const progress=read('allsubject.math.M0503.v1')
const resume=progress.lecture??progress.resume
if (resume>=4 && resume<167 && !state.results[0]) state.results[0]='started'
let current=catalog.get(state.selected)||catalog.get(trial)
let subject=current.s, overview=false, part=0, frame=null
let saveTimer
function save(){
  clearTimeout(saveTimer)
  try{ localStorage.setItem(storageKey,JSON.stringify(state)) }
  catch{notify('この端末では記録を保存できません')}
}
window.addEventListener('pagehide',save)
const map=createMap($('field'),$('plane'),(key,value)=>{
  state.views[key]=value
  clearTimeout(saveTimer)
  saveTimer=setTimeout(save,150)
})
const chapterName=ch=>[ch.section,ch.label,ch.title].filter(Boolean).join('　')
function showPane(which=''){
  if(which==='detail' && document.body.dataset.pane!=='detail')$('map').style.setProperty('--reserve',$('inspector').offsetHeight+'px')
  document.body.dataset.pane=which
  $('shade').hidden=!which
  $('home').querySelector('header').inert=!!which
  $('map').inert=!!which||!subjects[subject].chapters.length
  $('chapters').inert=(mobile.matches && which!=='list')||!subjects[subject].chapters.length
  $('inspector').inert=which==='list'||!subjects[subject].chapters.length
  if (which==='list') $('chapterList').querySelector('[aria-current]')?.focus()
}
function choose(id,expand=false){
  const next=catalog.get(id)
  if(!next)return
  const same=!overview && current.ch===next.ch && subject===next.s
  current=next
  state.selected=id
  subject=next.s
  state.last[subject]=id
  overview=false
  showPane(mobile.matches&&expand?'detail':'')
  if(same) {
    highlight()
    detail()
  } else render()
  map.focus(id)
  save()
}
function chooseChapter(index){
  const ch=subjects[subject].chapters[index]
  choose(ch===current.ch?current.id:ch.units.find(u=>u.id===trial)?.id||ch.units[0].id)
}
$('brand').onclick=()=>choose(trial)
$('subjects').innerHTML=subjects.map(s=>'<button>'+s.name+'</button>').join('')
;[...$('subjects').children].forEach((el,i)=>el.onclick=()=>{
  const id=state.last[i]||(i===0?trial:subjects[i].chapters[0]?.units[0].id)
  if(id)choose(id)
  else {subject=i;render()}
})
function render(){
  const {name,chapters}=subjects[subject]
  const empty=!chapters.length
  ;[...$('subjects').children].forEach((el,i)=>el.setAttribute('aria-pressed',i===subject))
  $('empty').hidden=!empty
  $('map').inert=empty
  $('inspector').inert=empty
  $('chapters').inert=empty||mobile.matches
  if(empty){
    $('empty').innerHTML='<h2>'+name+'は準備中です</h2><button class="primary">算数のマップへ</button>'
    $('empty').querySelector('button').onclick=()=>choose(trial)
    return
  }
  const scroll=$('chapterList').scrollTop
  $('chapterList').innerHTML=chapters.map((ch,i)=>
    (ch.section && chapters[i-1]?.section!==ch.section?'<h3>'+ch.section+'</h3>':'')+
    '<button data-chapter="'+i+'" '+(ch===current.ch?'aria-current="true"':'')+'><span>'+ch.label+'</span><b>'+esc(ch.title)+'</b>'+icon('right')+'</button>'
  ).join('')
  $('chapterList').scrollTop=scroll
  $('chapterList').querySelector('[aria-current]').scrollIntoView({block:'nearest'})
  detail()
  renderMap()
}
$('chapterList').onclick=e=>{
  const button=e.target.closest('button')
  if(button)chooseChapter(+button.dataset.chapter)
}
function bars(id){
  const states=id===trial?state.results:[]
  return '<span class="bars" aria-hidden="true">'+parts.map((p,i)=>'<i class="'+(states[i]||'')+'"></i>').join('')+'</span>'
}
function renderMap(){
  if(!subjects[subject].chapters.length)return
  const {ch,c}=current
  const chapters=subjects[subject].chapters
  const units=overview?chapters.map((v,i)=>{
    const n=v.units.filter(u=>u.id===trial && state.results[0]==='done').length
    return {id:'c'+i,title:v.title,tag:[v.section,v.label].filter(Boolean).join(' '),count:v.units.length,completed:n}
  }):ch.units
  $('title').textContent=overview?subjects[subject].name+'の全体図':chapterName(ch)
  $('overview').innerHTML=overview?icon('map')+'単元へ':icon('grid')+'全体図'
  const cols=overview? (mobile.matches?2:3) : subject!==0 ? (mobile.matches?1:2) : 0
  const graph=layout(units,cols)
  const plane=$('plane')
  plane.style.width=graph.width+'px'
  plane.style.height=graph.height+'px'
  plane.innerHTML='<svg class="links" aria-hidden="true" width="'+graph.width+'" height="'+graph.height+'">'+
    graph.paths.map(({a,b,path})=>'<path data-a="'+a+'" data-b="'+b+'" d="'+path+'"/>').join('')+'</svg>'+
    units.map(u=>{
      const {x,y}=graph.positions.get(u.id)
      const status=u.id===trial?parts.map((p,i)=>p+' '+(labels[state.results[i]]||'未着手')).join('、'):''
      const title=esc(u.title)
      return '<button class="tile" data-unit="'+u.id+'" style="left:'+x+'px;top:'+y+'px" title="'+title+(status?'　'+status:'')+'">'+
      (overview?'<small>'+u.tag+'　'+(subject===0?u.completed+' / ':'')+u.count+'単元</small>':'')+
      '<b class="'+(u.title.length>20?'long':'')+'">'+title+'</b>'+(overview?'':u.kind?'<small>'+{知:'知識',実:'実験・考察',解:'解法'}[u.kind]+'</small>':bars(u.id))+(u.id===trial?icon('play'):'')+'</button>'
    }).join('')
  highlight()
  map.load(subject+'-'+(overview?'all':c),graph,state.views[subject+'-'+(overview?'all':c)],overview?'c'+c:current.id)
}
function highlight(){
  const id=overview?'c'+current.c:current.id
  for(const t of $('plane').querySelectorAll('button'))t.setAttribute('aria-pressed',t.dataset.unit===id)
  for(const p of $('plane').querySelectorAll('path[data-a]'))p.classList.toggle('on',[p.dataset.a,p.dataset.b].includes(id))
}
$('field').onclick=e=>{
  const id=e.target.closest('button')?.dataset.unit
  if(id)overview?chooseChapter(+id.slice(1)):choose(id,true)
}
$('center').onclick=()=>map.center(overview?'c'+current.c:current.id,1)
$('overview').onclick=()=>{overview=!overview;renderMap();map.focus(overview?'c'+current.c:current.id)}
$('openList').onclick=()=>showPane('list')
let swiped=false
$('handle').onclick=e=>{
  if(swiped && e.detail)return
  showPane(document.body.dataset.pane?'':'detail')
}
$('shade').onclick=document.querySelector('[data-close]').onclick=()=>showPane()
let startY
$('handle').onpointerdown=e=>{swiped=false;startY=e.clientY;e.target.setPointerCapture(e.pointerId)}
$('handle').onpointerup=e=>{
  swiped=Math.abs(e.clientY-startY)>16
  if(swiped)showPane(e.clientY>startY?'':'detail')
}
const poster='<button class="poster" data-part="0" aria-label="講義を再生"><svg viewBox="0 0 320 166" aria-hidden="true">'+
  '<defs><filter id="grain"><feTurbulence baseFrequency=".55" numOctaves="3" stitchTiles="stitch"/></filter></defs>'+
  '<rect width="320" height="166" filter="url(#grain)" opacity=".17"/>'+
  '<g transform="rotate(-2 155 60)" fill="#fffef0"><text x="50" y="70" font-size="41">20</text><text x="98" y="69" font-size="25">点</text>'+
  '<path d="M137 55Q155 56 180 54M168 43L181 54 169 65" stroke="#fffef0" stroke-width="3" stroke-linecap="round" fill="none"/>'+
  '<text x="196" y="70" font-size="41">23</text><text x="244" y="69" font-size="25">点</text>'+
  '<path d="M192 82Q232 76 270 81M211 84L259 82" stroke="#ffda61" fill="none" stroke-width="3" stroke-linecap="round"/></g>'+
  '<circle cx="160" cy="122" r="23" stroke="white" stroke-width="2" fill="none"/><path d="M154 110L172 122L154 134Z" fill="white"/></svg></button>'
function related(title,ids){
  if(!ids.length)return ''
  return '<section class="related"><h3>'+title+'</h3>'+ids.map(id=>{
    const u=catalog.get(id)
    return '<button data-goto="'+id+'">'+(u.ch!==current.ch?'<small>'+u.ch.label+'</small>':'')+esc(u.title)+icon('right')+'</button>'
  }).join('')+'</section>'
}
function detail(){
  const {title,id,deps,hint}=current
  const marked=state.marks.includes(id)
  const next=[...catalog.values()].filter(u=>u.deps.includes(id)).map(u=>u.id)
  const action=state.results[0]==='done'?'もう一度見る':state.results[0]?'講義のつづきへ':'講義をはじめる'
  $('detail').innerHTML='<div class="unitHead"><h2>'+esc(title)+'</h2><button id="bookmark" aria-label="復習に保存" aria-pressed="'+marked+'">'+icon('mark')+'</button></div>'+
    (id===trial?poster+'<button class="primary" data-part="0">'+icon('play')+action+'</button>'+
    '<div class="practice">'+parts.slice(1).map((p,i)=>'<button data-part="'+(i+1)+'">'+p+'<small class="'+(state.results[i+1]||'')+'">'+(labels[state.results[i+1]]||'')+'</small>'+icon('right')+'</button>').join('')+'</div>'
    :'<p class="pending">この単元の講義は準備中です。</p>')+
    (hint?'<section class="related"><h3>考えるヒント</h3><p>'+esc(hint)+'</p></section>':'')+
    (current.ch.hint?'<section class="related"><h3>この章で使う知識</h3><p>'+esc(current.ch.hint)+'</p></section>':'')+
    related('先に学ぶとよい単元',deps)+related('次につながる単元',next)
  $('inspector').scrollTop=0
  $('bookmark').onclick=()=>{
    state.marks=marked?state.marks.filter(v=>v!==id):[...state.marks,id]
    save()
    detail()
    notify(marked?'復習から外しました':'復習に保存しました')
  }
}
$('detail').onclick=e=>{
  const btn=e.target.closest('button')
  if(mobile.matches && !document.body.dataset.pane && !btn)showPane('detail')
  if(btn?.dataset.goto)choose(btn.dataset.goto,true)
  if(btn?.dataset.part)start(+btn.dataset.part)
}

const popup=$('popup'), panel=$('panel')
function openPanel(title,html){
  $('dialogTitle').textContent=title
  panel.innerHTML=html
  popup.showModal()
  panel.scrollTop=0
}
$('close').onclick=()=>popup.close()
popup.onclick=e=>{
  const box=popup.getBoundingClientRect()
  if(e.target===popup && (e.clientX<box.left||e.clientY<box.top||e.clientX>box.right||e.clientY>box.bottom))popup.close()
  const btn=e.target.closest('[data-goto]')
  if(btn){popup.close();choose(btn.dataset.goto,true)}
}
function item(u,tag=''){
  return '<button class="result" data-goto="'+u.id+'"><span><small>'+subjects[u.s].name+'　'+esc(chapterName(u.ch))+'</small><b>'+esc(u.title)+'</b></span>'+(tag?'<small class="retry">'+tag+'</small>':'')+icon('right')+'</button>'
}
$('review').onclick=()=>{
  const need=parts.filter((p,i)=>state.results[i]==='retry')
  const ids=new Set([...(need.length?[trial]:[]),...state.marks])
  openPanel('復習',[...ids].filter(id=>catalog.has(id)).map(id=>item(catalog.get(id),id===trial?need.join('・'):'')).join('')||
    '<p>復習したい単元のしおりを押すと、ここに保存されます。「要復習」にした問題もここから探せます。</p>')
}
const normal=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/鶴亀/g,'つるかめ').replace(/[ァ-ヶ]/g,k=>String.fromCharCode(k.charCodeAt(0)-96))
$('search').onclick=()=>{
  openPanel('単元を検索','<input type="search" autofocus placeholder="教科・章名・単元名" aria-label="検索語"><div id="results"></div>')
  const input=panel.querySelector('input')
  input.oninput=()=>{
    const query=normal(input.value)
    const matches=[...catalog.values()].filter(u=>normal(subjects[u.s].name+chapterName(u.ch)+u.title+u.id).includes(query))
    $('results').innerHTML=matches.map(u=>item(u)).join('')||'<p>見つかりません。短い言葉で検索してみてください。</p>'
  }
  input.oninput()
  input.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing)$('results').querySelector('button')?.click()
  }
  input.focus()
}
function record(){
  frame.contentWindow.postMessage({type:'board-pause'},location.origin)
  const n=part
  const choices=n?['self','help','retry']:['done','retry']
  openPanel(parts[n]+'の記録','<label for="answer">解答・メモ</label><textarea id="answer" maxlength="3000" placeholder="考え方や答えを残せます"></textarea>'+
    '<small>この端末に自動保存</small><h3>学習結果を選ぶ</h3><div class="choices">'+choices.map(k=>'<button data-result="'+k+'" aria-pressed="'+(state.results[n]===k)+'">'+labels[k]+icon('check')+'</button>').join('')+'</div>')
  $('answer').value=state.notes[n]||''
  $('answer').oninput=e=>{state.notes[n]=e.target.value;save()}
  panel.querySelectorAll('[data-result]').forEach(btn=>btn.onclick=()=>{
    state.results[n]=btn.dataset.result
    save()
    updatePart()
    popup.close()
    notify(labels[state.results[n]]+'で記録しました')
  })
}
function updatePart(){
  const result=state.results[part]
  $('part').textContent=parts[part]+(result && result!=='started'?'　'+labels[result]:'')
}
function start(n,push=true){
  if(overview){overview=false;renderMap()}
  if(!frame && push)history.pushState({lesson:n},'','#M0503-'+n)
  part=n
  updatePart()
  $('home').inert=true
  $('lesson').hidden=false
  frame=document.createElement('iframe')
  frame.title='つるかめ算の黒板'
  frame.allowFullscreen=true
  frame.src='math/tsurukame/index.html?part='+n
  $('board').replaceChildren(frame)
  frame.focus()
}
function leave(){
  if(!frame)return
  popup.close()
  frame.remove()
  frame=null
  $('lesson').hidden=true
  $('home').inert=false
  renderMap()
  detail()
  $('detail').querySelector('[data-part="'+part+'"]')?.focus({preventScroll:true})
  save()
}
$('record').onclick=record
$('back').onclick=()=>history.back()
window.addEventListener('popstate',e=>{
  if(Number.isInteger(e.state?.lesson)) {choose(trial,true);start(e.state.lesson,false)}
  else leave()
})
window.addEventListener('message',e=>{
  if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.type!=='board-progress')return
  const {part:n,finished}=e.data
  if(!Number.isInteger(n)||!parts[n])return
  part=n
  if(!state.results[n])state.results[n]='started'
  if(!n&&finished&&state.results[n]!=='retry')state.results[n]='done'
  updatePart()
  save()
})
document.addEventListener('keydown',e=>{
  if(popup.open||frame)return
  if(e.key==='Escape')showPane()
  if(e.key==='/'&&!document.body.dataset.pane){e.preventDefault();$('search').click()}
})
mobile.onchange=()=>showPane()
new ResizeObserver(()=>{if(subjects[subject].chapters.length && $('field').clientWidth)renderMap()}).observe($('field'))
showPane()
render()
const entry=location.hash.match(/^#M0503-([0-3])$/)
if(entry){
  choose(trial,true)
  if(history.state?.lesson===+entry[1])start(+entry[1],false)
  else {history.replaceState(null,'',location.pathname);start(+entry[1])}
}
