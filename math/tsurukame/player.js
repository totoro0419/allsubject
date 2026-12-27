const $=id=>document.getElementById(id);
const icons={
 play:'<path fill="currentColor" stroke="none" d="M6 4.5Q6 2.6 7.7 3.5L20.3 10.9Q22 12 20.3 13.1L7.7 20.5Q6 21.4 6 19.5Z"/>',
 pause:'<path d="M8 5V19M16 5V19" stroke-width="4"/>',
 prev:'<path d="M4 5V19M19 5L9 12L19 19Z" fill="currentColor"/>',
 next:'<path d="M20 5V19M5 5L15 12L5 19Z" fill="currentColor"/>',
 full:'<path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/>',
 shrink:'<path d="M9 4V9H4M20 9H15V4M15 20V15H20M4 15H9V20"/>',
 close:'<path d="M5 5L19 19M5 19L19 5"/>',
 up:'<path d="M5 15L12 8L19 15"/>',
 list:'<path d="M8 6H21M8 12H21M8 18H21M3 6h.2M3 12h.2M3 18h.2"/>',
 replay:'<path d="M4 9a8.5 8.5 0 1 1 0 6M4 3v6h6"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9">'+icons[k]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
// Stable, non-animated grain and light traces left by the board eraser.
function slate(){
 const canvas=$('texture'),c=canvas.getContext('2d');
 let seed=5703;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const w=canvas.width=1800,h=canvas.height=1160;
 let alpha=c.createImageData(w,h),level=new Float32Array(w*h);
 for(const n of [280,103,36,13,4,1]){
   const cols=Math.ceil(w/n)+1,noise=Array.from({length:cols*(Math.ceil(h/n)+1)},()=>rand()-.5);
   for(let y=0;y<h;y++){
     const v=(y%n)/n,base=Math.floor(y/n)*cols;
     for(let x=0;x<w;x++){
       const i=base+Math.floor(x/n),u=x%n/n;
       level[y*w+x]+=((1-v)*(noise[i]*(1-u)+noise[i+1]*u)+v*(noise[i+cols]*(1-u)+noise[i+cols+1]*u))*(n==1?53:n>50?18:10);
     }
   }
 }
 for(let k=0;k<w*h;k++){
   let i=k*4;alpha.data[i]=alpha.data[i+1]=alpha.data[i+2]=124+level[k];alpha.data[i+3]=255;
 }
 c.putImageData(alpha,0,0);
 for(let i=0;i<180;i++){
   let x=w*rand(),y=h*rand(),a=-.38+rand()*.59,l=180+rand()*500;
   c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';
   for(let k=0;k<26;k++){
     const off=74*rand(),u=l*rand()*.4;
     c.beginPath();c.moveTo(-l*.5+u,off);c.quadraticCurveTo(0,off+32,l*.5-u,off+9);
     c.lineWidth=rand()*5+.5;c.strokeStyle='rgba(255,255,240,'+(rand()*.019)+')';c.stroke();
   }c.restore();
 }
}
slate();
const key='allsubject.math.M0503.v1';
const read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
let {resume=0,rate=1,lecture=resume}=read(),pos=0,active=-1,playing=false,last=0,raf=0,dragging=false,wasPlaying=false,opened=false;
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
let duration=0;
const scenes=course.map(s=>{const start=duration;duration+=s.length;return {...s,start,end:duration}});
const at=t=>t>=duration?scenes.length-1:scenes.findIndex(s=>s.end>t);
const saves=()=>{try{localStorage.setItem(key,JSON.stringify({resume,rate,lecture}))}catch{}};
if(!Number.isFinite(resume)||resume<scenes[1].start||resume>=duration)resume=0;
// The introduction and example share a lecture. The final recap belongs to challenge.
const starts=[scenes[1].start,...scenes.filter(s=>s.gate).slice(1).map(s=>s.start)];
const sectionAt=t=>starts.findLastIndex(start=>start<=t);
if(!Number.isFinite(lecture)||sectionAt(lecture)!==0)lecture=0;
let reported=-1;
function notifyPart(part,finished){
 if(part===0&&finished)lecture=0;
 if(part<0||parent===window||location.origin==='null')return;
 if(!finished&&part===reported)return;
 reported=finished?-1:part;
 parent.postMessage({type:'board-progress',part,finished},location.origin);
}
function advanceTo(t){
 const part=sectionAt(pos);
 if(part>=0&&pos<duration&&(t===duration||sectionAt(t)>part))notifyPart(part,true);
}
const groups=scenes.filter((s,i)=>i===0||s.part!==scenes[i-1].part);
const bars=groups.map((s,i)=>{
 const end=groups[i+1]?.start||duration,el=document.createElement('i');
 el.style.flex=end-s.start;$('track').append(el);return {el,start:s.start,end};
});
$('seek').max=duration;$('total').textContent=fmt(duration);
$('speed').value=String(rate);
if(!$('speed').value){rate=1;$('speed').value='1'}
$('speedLabel').textContent=rate+'×';
$('rows').innerHTML=scenes.map((s,i)=>(groups.includes(s)?'<h3>'+s.part+'</h3>':'')+
 '<button data-i="'+i+'"><span>'+s.name+'</span><small>'+fmt(s.start)+'</small></button>').join('');
function cover(){
 $('stage').innerHTML='<div class="cover"><div class="copy"><div class="overtitle">第 03 講</div><h1 aria-label="つるかめ算">'+chalk.title+'</h1><p class="sub">「全部同じ」から考えよう。</p><button id="start">'+icon('play')+'授業をはじめる</button>'+
 (resume?'<button class="resume">続きから　'+fmt(resume)+'</button>':'')+'</div><div class="etch">'+chalk.animals+'</div></div>';
 $('start').onclick=()=>go(scenes[1].start,true);
 const back=document.querySelector('.resume');if(back)back.onclick=()=>go(resume,!scenes[at(resume)].gate);
}
function display(t){
 pos=Math.min(duration,Math.max(0,t));
 let i=at(pos),s=scenes[i];
 if(i!==active){
   active=i;
   if(!i)cover();else mount(s);
   $('crumb').innerHTML=i?'算数 <span>／</span> つるかめ算':'算数 <span>／</span> 第5章　和と差';
   $('place').textContent=s.part+'　'+s.name;
   $('prev').disabled=i===0;$('next').disabled=pos>=duration;
   $('rows').querySelector('[aria-current]')?.removeAttribute('aria-current');
   $('rows').querySelector('[data-i="'+i+'"]').setAttribute('aria-current','true');
 }
 if(i>0)paint(s,pos-s.start);
 $('seek').value=pos;
 $('seek').setAttribute('aria-valuetext',fmt(pos)+' '+s.name);
 $('time').textContent=fmt(pos);
 for(let b of bars){
   let v=(pos-b.start)/(b.end-b.start);b.el.style.setProperty('--v',Math.max(0,Math.min(v,1))*100+'%');
 }
 if(pos>=duration)$('next').disabled=true;
 else if($('next').disabled)$('next').disabled=false;
}
function savePosition(){
 if(sectionAt(pos)===0)lecture=pos;
 if(active>0){resume=pos>=duration?0:pos;saves()}
}
function setPlaying(run){
 cancelAnimationFrame(raf);playing=run;
 if(pos<duration)notifyPart(sectionAt(pos),false);
 const label=playing?'一時停止':pos>=duration?'最初から再生':scenes[active]?.gate?'解説を見る':'再生';
 $('toggle').innerHTML=icon(playing?'pause':pos>=duration?'replay':'play');
 $('toggle').setAttribute('aria-label',label);$('toggle').title=label+'（スペース）';
 if(run){last=performance.now();raf=requestAnimationFrame(tick)}else savePosition();
}
function tick(now){
 if(!playing)return;
 let t=pos+Math.max(0,now-last)*rate/1000;last=now;
 const s=scenes[active];
 if(t>=s.end){
   const stop=scenes.slice(active+1).find(v=>v.gate&&v.start<=t);
   if(stop||t>=duration){
     const end=stop?.start??duration;
     advanceTo(end);display(end);setPlaying(false);return
   }
   savePosition();
 }
 display(t);raf=requestAnimationFrame(tick);
}
function go(t,run=false){
 const target=scenes[at(t)]; display(target.gate?target.start:t);setPlaying(run&&!target.gate&&t<duration)
}
function toggle(){
 if(playing){setPlaying(false);return}
 if(pos===duration||!active){go(scenes[1].start,true);return}
 if(scenes[active].gate){go(scenes[active].end,true);return}
 setPlaying(true);
}
function move(dir){
 const i=active+dir;
 if(dir>0)advanceTo(scenes[i]?.start??duration);
 if(!scenes[i]){if(i>=scenes.length)go(duration);return}
 const next=scenes[i];
 if(!playing&&dir===1&&scenes[active].gate){go(next.start,true);return}
 go(playing||!i||next.gate?next.start:next.end-.12,playing);
}
$('toggle').onclick=toggle;$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
$('replay').onclick=()=>go(scenes[active].start,true);
$('speed').onchange=e=>{rate=Number(e.target.value);$('speedLabel').textContent=rate+'×';saves()};
const seek=$('seek');
seek.onpointerdown=()=>{dragging=true;wasPlaying=playing;setPlaying(false)};
seek.oninput=()=>{display(+seek.value);if(!dragging)setPlaying(false)};
function release(){
 if(!dragging)return;dragging=false;$('preview').hidden=true;go(pos,wasPlaying);
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
seek.onpointermove=e=>{
 const b=seek.getBoundingClientRect(),x=Math.min(Math.max(e.clientX-b.left-6,0),b.width-12),p=$('preview');
 const t=x/(b.width-12)*duration;
 p.hidden=false;p.textContent=fmt(t)+'　'+scenes[at(t)].name;
 p.style.left=Math.min(b.width-12-p.offsetWidth/2,Math.max(p.offsetWidth/2,x))+'px';
};
seek.onpointerleave=()=>$('preview').hidden=true;
const menu=$('chapters');
let continueAfterMenu=false;
$('menu').onclick=$('location').onclick=()=>{
 continueAfterMenu=playing;setPlaying(false);menu.showModal();
 $('rows').querySelector('[aria-current]').scrollIntoView({block:'center'})
};
$('close').onclick=()=>menu.close();
menu.onclose=()=>{if(continueAfterMenu)setPlaying(true)};
menu.onclick=e=>{
 if(e.clientX<menu.getBoundingClientRect().left&&e.target===menu){menu.close();return}
 const btn=e.target.closest('[data-i]');if(!btn)return;
 continueAfterMenu=false;menu.close();go(scenes[+btn.dataset.i].start,true);
};
const studio=$('studio');
function fullIcon(){
 let on=!!document.fullscreenElement||studio.classList.contains('expand');
 $('full').innerHTML=icon(on?'shrink':'full');
 $('full').title=on?'全画面を終了':'全画面';$('full').setAttribute('aria-label',$('full').title)
}
$('full').onclick=async()=>{
 try{
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(studio.classList.contains('expand'))studio.classList.remove('expand');
 else await studio.requestFullscreen();
 }catch{studio.classList.toggle('expand')}
 fullIcon()
};
document.addEventListener('fullscreenchange',fullIcon);
document.addEventListener('visibilitychange',()=>{if(document.hidden){continueAfterMenu=false;setPlaying(false)}});
window.addEventListener('message',e=>{
 if(parent===window||e.source!==parent||e.origin!==location.origin||e.data?.type!=='board-pause')return;
 continueAfterMenu=false;wasPlaying=false;setPlaying(false);
});
window.addEventListener('pagehide',savePosition);
window.addEventListener('keydown',e=>{
 if($('lab')||menu.open||e.target.tagName==='SELECT'||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
 if(e.target===seek&&e.key.startsWith('Arrow'))return;
 const actions={ArrowRight:()=>move(1),ArrowLeft:()=>move(-1),Space:toggle,KeyF:()=>$('full').click(),Home:()=>go(0),End:()=>go(duration),Escape:()=>{studio.classList.remove('expand');fullIcon()}};
 if(actions[e.code]){e.preventDefault();actions[e.code]()}
});
const entry=new URLSearchParams(location.search).get('part');
if(entry==='0')go(lecture||starts[0],true);
else if(/^[123]$/.test(entry))go(starts[Number(entry)]);
else display(0);
