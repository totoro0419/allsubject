// A board is a pure function of scene index and normalized local time.
// All lengths are in a 640 by 340 viewBox. No generated DOM ids/timers.
const ink='#173958', blue='#1369cc', green='#007b69', red='#bd4a1f', faint='#a6bed2',sky='#daedff', mint='#cef4e9', sand='#ffdec7',white='#fff'
const clamp=v=>Math.max(0,Math.min(1,v))
const ramp=(v,a=0,b=1)=>clamp((v-a)/(b-a))
const ease=(v,a,b)=>{const t=ramp(v,a,b);return t*t*(3-2*t)}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const text=(x,y,s,c=ink,k=25,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${k}" fill="${c}" font-weight="650" text-anchor="${anchor}">${esc(s)}</text>`
const line=(x,y,X,Y,c=ink,w=3,d='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${d||'none'}"/>`
const path=(d,c=ink,w=3,f='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-linejoin="round" stroke-linecap="round"/>`
const rect=(x,y,w,h,f=sky,c='none',r=0)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`
const dot=(x,y,r=6,f=ink,c='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`
const group=(s,x=0,y=0,angle=0,alpha=1)=>`<g transform="translate(${x} ${y}) rotate(${angle})" opacity="${alpha}">${s}</g>`
const arrow=(x,y,X,Y,c=blue,w=4)=>{const d=Math.atan2(Y-y,X-x),a=Math.min(12,Math.hypot(X-x,Y-y)/3)
  return line(x,y,X,Y,c,w)+path(`M${X-a*Math.cos(d+.5)} ${Y-a*Math.sin(d+.5)} L${X} ${Y} L${X-a*Math.cos(d-.5)} ${Y-a*Math.sin(d-.5)}`,c,w)}
const center=(s,y=45,c=ink,k=27)=>text(320,y,s,c,k)
const ruler=(x,X,y,s,c=ink)=>line(x,y,X,y,c,2)+[x,X].map(a=>line(a,y-6,a,y+6,c,2)).join('')+text((x+X)/2,y-10,s,c,23)
const runner=(x,y,c,dir,t)=>{
  const swing=Math.sin(t*13)*12
  return group(dot(0,-44,9,c)+line(0,-30,0,-16,c,10)+
    line(0,-29,dir*12,-20+swing/2,c,5)+line(0,-29,-dir*10,-22-swing/2,c,5)+
    line(0,-15,dir*3+swing,0,c,6)+line(0,-15,-dir*3-swing,0,c,6),x,y)
}
function meet([stage],t){
  const q=ramp(t,0,.75), chase=stage===3, ex=stage>=4
  let m=stage===0 ? 0 : stage===1 ? q : stage===2 ? 1+2*ramp(t,.34,.74) : stage===3 ? q : stage===4 ? 0 :
    stage===5 ? q : stage===6 ? 1+5*q : 6
  // Opposite directions, then same direction. Marks are distances on the same scale.
  const D=chase?180:ex?840:420, a=ex?80:60, b=ex?60:80
  const scale=520/(chase?260:D), x=60+a*m*scale, end=60+D*scale, X=end+(chase?1:-1)*b*m*scale
  const gap=Math.max(0,D-m*(chase?a-b:a+b)), met=gap<.01
  const info=stage===0?'両端から同時に歩く':stage===1?'２人の間は、どれだけ縮む？':stage===2?'進んだ２色の分だけ近づく':chase?'同じ向きなら、前の人も進む':stage===4?'公園と駅を１本の線で結ぶ':stage===5?'まず、１分間だけ動かす':stage===6?'１分ごとに同じだけ縮む':'出会った場所で確かめる'
  // Keep the runners on the track. Their feet meet at a single mark.
  const offset=chase?0:Math.max(0,14-(X-x)/2)
  const sum=stage===2? (met?'３分後　180 ＋ 240 ＝ 420 m':'60 ＋ 80 ＝ 140 m'):null
  return center(info)+ruler(60,end,111,D+' m',ink)+
    (stage===2?line(320,126,320,217,faint,2,'5 6')+text(320,242,'真ん中',ink,21):'')+
    line(60,190,580,190,faint,5)+seq(11,i=>line(60+52*i,189,60+52*i,197,faint,2))+
    rect(60,184,x-60,12,blue)+rect(Math.min(X,end),184,Math.abs(end-X),12,green)+
    runner(x-offset,180,blue,1,m)+runner(X+offset,180,green,chase?1:-1,m)+
    (met?dot(X,190,9,red):line(x,206,X,206,red,4))+
    text(50,245,'毎分'+a+' m →',blue,23,'start')+text(590,245,(chase?'':'← ')+'毎分'+b+' m'+(chase?' →':''),green,23,'end')+
    center(stage===1||stage===4?'':stage===2?sum:met?'480 ＋ 360 ＝ 840 m':Math.round(m*10)/10+' 分後　　間は '+Math.round(gap)+' m',311,red)
}
function swap([stage],t){
  const q=ease(t,.08,.74), n=stage===1?q:stage===2?1:stage===3?0:stage===4?q:stage===5?1+5*q:stage>5?6:0
  const label=['札は合わせて14枚','１枚だけ入れ替えると…','消える２点にも注目','まず14枚すべてを２点に','不足したのは何点？','18点を３点ずつ埋める','６枚を５点に入れ替えた','１点余ったら？'][stage]
  const start=stage===0
  return center(label)+seq(14,i=>{
    const x=90+(i%7)*77,y=i<7?76:148
    const k=clamp(n-i), high=k>=.5
    return `<g transform="translate(${x} ${y}) scale(${Math.max(.005,Math.abs(1-2*k))} 1)">`+
      rect(-29,0,58,58,start?'#ebf0f7':high?mint:sky,start?faint:high?green:blue,7)+text(0,40,start?'？':high?5:2,high?green:blue,31)+'</g>'
  })+(start?center('２点と５点。枚数を変えずに考える',281,ink,25):
  rect(61,229,518,13,sky)+rect(61,229,28*11,13,blue)+seq(Math.floor(n+.5),i=>rect(370+i*33,229,31,13,green))+
  center(stage===3?'２ × 14 ＝ 28 点':stage===4?'46 − 28 ＝ 18 点':stage===6?'５ × ６ ＋ ２ × ８ ＝ 46 点':stage===7?'47 − 28 ＝ 19　３で割り切れない':(n<1.01?'５ − ２ ＝ ３ 点増える':'28 ＋ ３ × '+Math.round(n)+' ＝ '+(28+Math.round(n)*3)+' 点'),304,stage===7?red:ink,26))
}
const diagrams={meet,swap}
export default function draw([name,...args],t,lesson,i){
  return diagrams[name](args,t,lesson,i)
}
const mass=s=>Array.from(s).reduce((n,z)=>n+(/[ -~]/.test(z)?.60:1),0)
const fit=(s,size=28,w=592)=>Math.min(size,w/mass(s))
const display=(s,y,c=ink,k=27)=>center(s,y,c,fit(s,k))
// Wrap at phrase breaks, keeping quantities with their units. Neither this
// opening nor the small demonstration borrows any numbers from the main example.
function reading(s,t){
 const rows=[]
 let row=''
 for(const token of s.match(/[０-９0-9]+(?:[./][０-９0-9]+)*(?:km|cm[²³]?|m[²³]?|円|分|人|個|枚|度|歳|％)?|./gu)){
   if(row && mass(row+token)>19 && !/[、。！？）」]/u.test(token)){
     const cut=Math.max(row.lastIndexOf('。'),row.lastIndexOf('、'),row.lastIndexOf('？'))+1
     if(cut && mass(row.slice(0,cut))>=11){
       rows.push(row.slice(0,cut)); row=row.slice(cut)
     }else{
       rows.push(row); row=''
     }
   }
   row+=token
 }
 if(row)rows.push(row)
 const k=Math.min(28,253/rows.length,...rows.map(r=>fit(r,28,568)))
 return rows.map((r,i)=>{
   const y=171+(i-(rows.length-1)/2)*(k+11)
   const f=ramp(t*rows.length*1.32-i)
   return line(35,y+8,35+f*mass(r)*k,y+8,sky,10)+text(35,y,r,ink,k,'start')
 }).join('')
}
diagrams.demo=([rows],t)=>rows.map((s,i)=>{
 const phase=ramp(t,i*.315,i*.315+.23),y=67+103*i,x=53
 const guide=i?arrow(x,y-77,x,y-77+49*ease(t,i*.315-.14,i*.315),blue,3):''
 if(i && t<i*.315)return i*.315-t<.14?guide:''
 return guide+dot(x,y,18,i<2?blue:green)+text(x,y+8,i+1,white,22)+
   line(90,y+18,90+phase*Math.min(490,mass(s)*26),y+18,i<2?sky:mint,9)+
   text(90,y+9,s,i===2?green:ink,fit(s,28,516),'start')
}).join('')
// Leave every equality readable, even in a paused transition. Underline the
// changing span rather than moving digits through one another. Keep ² and ³.
function transform(a,b,t,y=303,maxWidth=568){
 const normalized=s=>s.replace(/[０-９Ａ-Ｚａ-ｚ]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))
 const old=normalized(a),next=normalized(b),value=t<.44?old:next
 let head=0,end=0,limit=Math.min(old.length,next.length)
 while(head<limit&&old[head]===next[head])head++
 while(head+end<limit&&old.at(-end-1)===next.at(-end-1))end++
 const k=fit(value,32,maxWidth),w=k*mass(value),x=320-w/2+mass(value.slice(0,head))*k,X=320+w/2-(end?mass(value.slice(-end))*k:0)
 const focus=t<.44?ease(t,.03,.33):1-ease(t,.74,.96)
 return center(value,y,ink,k)+(focus>.01&&X>x?line(x,y+11,x+(X-x)*focus,y+11,t<.44?red:green,4):'')
}
function board([stage,steps],t,L){
 if(stage==='example')return reading(L.example,t)
 if(L.id==='M07-percent'&&stage==='summary'){
   return twoBars(100,120,20,-24,'増やす','引く')(t)+
    text(280,90,'100円 ＋ 20円',white,22)+text(280,170,'120円 − 24円',white,22)+
    display('120 − 24 ＝ 96円',305,green,31)
 }
 const model=models[L.id]
 const [kind,i,n]=Array.isArray(stage)?stage:[stage,0,1]
 // Never advance to the next operation before its own narration. Models
 // moving a point along a route keep their final position for the summary.
 const progress=kind==='summary'?1:kind==='solve'?(i+ease(t,.06,.87))/n:0
 const formula=kind==='solve'?transform(steps[i],steps[i+1],t):
   display(kind==='summary'?steps.at(-1):steps[0],307,kind==='summary'?green:blue,31)
 return model(progress,kind)+line(38,248,602,248,'#c7dae9',2)+formula
}
diagrams.board=board
const models={}
const bands=(list,width=448,x=144)=>p=>{
 const peak=Math.max(...list.map(r=>r.slice(1).reduce((n,v)=>n+Math.abs(v),0)))
 const dy=600/(list.length+1)/3,top=119-(list.length-1)*dy/2
 return list.map(([name,...parts],i)=>{
   const y=top+i*dy
   let edge=x
   return text(x-15,y+8,name,ink,23,'end')+parts.map((v,k)=>{
     const w=Math.abs(v)*width/peak,col=v<0?red:k?green:blue
     let s=rect(edge,y-16,w,32,v<0?sand:k?mint:sky,col,2)
     const fill=ramp(p,.03+i*.1,.64+i*.08)
     s+=rect(edge,y-16,w*fill,32,col)
     if(w>46&&p>.8)s+=text(edge+w/2,y+8,Math.abs(v),white,23)
     edge+=w
     return s
   }).join('')
 }).join('')
}
const digit=(s,x,y,c=ink)=>text(x,y,s,c,fit(String(s),26,116))
function route(labels,ops,back=false){
 return p=>{
  const gap=500/(labels.length-1)
  const animate=back?labels.length-1-p*(labels.length-1):p*(labels.length-1)
  return seq(ops.length,i=>{
    const x=70+i*gap,c=back?green:blue
    return arrow(back?x+gap-43:x+43,131,back?x+43:x+gap-43,131,c)+digit(ops[i],x+gap/2,78,c)
  })+labels.map((s,i)=>{
    const show=back?i>=animate:i<=animate
    return dot(70+i*gap,131,39,show?sky:white,show?blue:faint)+text(70+i*gap,140,show?s:'？',ink,fit(s,26,70))
  }).join('')+dot(70+gap*animate,191,7,red)
 }
}
const strip=(n,total,num,c=blue)=>rect(65,88,510,65,white,faint)+rect(65,88,510*num/total,65,sky)+seq(n+1,i=>line(65+i*510/n,88,65+i*510/n,153,c,2))
const twoBars=(a,b,da,db,s1,s2)=>(p)=>{
 let x=100,k=466/Math.max(a+da,b+db,a,b),f=ease(p,.1,.8)
 return [[a,da,s1,blue,sky],[b,db,s2,green,mint]].map(([len,d,label,c,bg],i)=>{
   let y=i*80+60
   return text(x-12,y+31,label,c,23,'end')+rect(x,y,k*len,45,bg,c)+rect(x,y,k*(len+d*f),45,c)+line(x+k*len,y-12,x+k*len,y+56,faint,2,'5 5')
 }).join('')
}
const factors=(a,b,common)=>p=>{
 const f=ease(p,.14,.8)
 return [a,b].map((s,i)=>seq(s.length,j=>{
   const hit=j<common, x=128+j*86,y=67+112*i
   return dot(x,y,29,hit?sky:mint,hit?blue:green)+text(x,y+9,s[j])
 })).join('')+seq(common,i=>line(128+i*86,98,128+i*86,98+50*f,blue,3))
}
const modular=(a,b,d,lo,hi)=>p=>{
  const k=524/(hi-lo),x=i=>58+(i-lo)*k
  const q=ease(p,.1,.77),root=hi-Math.max(d,0),pos=root+(1-q)*d
  return [a,b].map((n,i)=>{
    const y=80+110*i,c=i?green:blue
    return line(x(lo),y,x(hi),y,faint)+seq(hi+1,j=>j<lo||j%n?'':dot(x(j),y,6,c)+text(x(j),y-20,j,c,22))
  }).join('')+line(x(pos),83,x(pos),187,red,4)+dot(x(pos),80,7,red)+dot(x(pos),190,7,red)
}
const columns=(groups,p,alt=false)=>{
 const n=groups.reduce((a,b)=>a+b,0)
 let i=0
 return groups.map((size,j)=>{
    const c=j%2?green:blue
    let x=44+i*550/n
    const s=seq(size,()=>{i++;return dot(44+(i-.5)*550/n,109,Math.min(10,246/n),p>=i/n?c:faint)})
    return s+line(x+2,136,44+i*550/n-2,136,c)+text(44+(i-size/2)*550/n,75,alt?j+1:size,c,22)+(p>=i/n?text(44+i*550/n,j===8?208:177,i,c,22):'')
  }).join('')
}
const scale=(a,b)=>p=>{
 const x=104,k=500/Math.max(a,b),d=ease(p,.05,.72)
 return [[a,blue,sky],[b,green,mint]].map(([n,c,bg],i)=>{
   const y=60+i*100
   return rect(x,y,n*k,45,bg,c)+seq(n,j=>line(x+j*k,y,x+j*k,y+45*d,c,2))+text(56,y+32,n,c)
 }).join('')+line(x+Math.min(a,b)*k,36,x+Math.min(a,b)*k,224,faint,2,'6 6')
}
Object.assign(models,{
 'M01-0':route(['11','28','112','100'],['−17','÷４','＋12'],true),
 'M01-1':p=>{const f=ease(p,.1,.8)
  return digit('720',91,120)+digit('÷８',228,120,blue)+digit('×５',358+130*f,120-52*Math.sin(Math.PI*f),green)+digit('÷９',488-130*f,120+52*Math.sin(Math.PI*f),blue)+line(182,180,282+120*f,180,blue,5)},
 'M01-2':p=>seq(7,i=>rect(67+i*74,64,60,128,sky,blue,4)+rect(67+i*74,64,60,128*ease(p,i*.08,.9),blue,undefined,4)+rect(70+i*74,108,54,37,white,'none',3)+text(97+i*74,136,'198',ink,23))+center('１冊あたり ＋２円 で上から見積もる',38,ink,22),
 'M01-split':p=>{
  let f=ease(p,.2,.85)
  return center('１組に48個', 40,ink,24)+rect(70,83,185,72,sky,blue)+rect(255,83,325,72,mint,green)+digit('37組',162,127,blue)+digit('65組',418,127,green)+rect(570,83+72*f,10,72,sand,red)+text(554,211,'２組',red,22,'end')
 },
 'M02-0':p=>strip(4,4,1)+text(65,75,'０分',ink,22)+text(575,75,'60分',ink,22)+seq(13,i=>line(65+42.5*i,154,65+42.5*i,166,faint,2))+arrow(65,189,65+127.5*ease(p,.01,.7),189,blue),
 'M02-1':p=>{
  const k=Math.floor(p*9)
  return seq(k+1,i=>group(path('M0 0 l168 0 55 -44 -168 0Z',blue,2,sky)+seq(9,j=>line(16.8*(j+1),0,55+16.8*(j+1),-44,faint,1)+line(5.5*(j+1),-4.4*(j+1),168+5.5*(j+1),-4.4*(j+1),faint,1)),126,213-i*16))+digit((k+1)+'段',468,138,blue)
 },
 'M02-fraction':p=>group(strip(p>.14?12:4,4,3),0,-52)+group(strip(p>.14?12:6,6,1),0,45)+rect(65+85*Math.floor(p*4),36,85,65,'none',green,2),
 'M03-0':modular(5,8,3,0,43),
 'M03-1':modular(7,9,-2,0,63),
 'M03-gcd':factors('2232','2233',3),
 'M04-0':p=>columns([1,2,3,4,5,6,7,8,1],p,true),
 'M04-1':p=>{const a=Math.PI/2*(1-ease(p,.15,.8))
  return line(80,192,280,192,blue,5)+line(280,192,280+150*Math.cos(a),192-150*Math.sin(a),green,5)+seq(8,i=>{
    const x=80+50*Math.min(i,4)+50*Math.max(0,i-4)*Math.cos(a),y=192-50*Math.max(0,i-4)*Math.sin(a)
    return dot(x,y,12,i===4?red:i>4?green:blue)
  })},
 'M04-2':p=>seq(7,i=>dot(83+79*i,120,32,i===Math.floor(5*p)?blue:sky)+text(83+79*i,129,'火水木金土日月'[i],i===Math.floor(5*p)?white:ink,26))+arrow(83,185,83+p*395,185,green),
 'M04-step':p=>seq(6,i=>dot(70+i*100,120,28,sky,blue)+text(70+i*100,129,7+i*4,blue))+seq(5,i=>p*5>=i?text(120+i*100,72,'＋４',green,22)+arrow(100+i*100,120,140+i*100,120,green,3):'')+dot(70+p*500,175,8,red),
 'M05-sum':twoBars(46,28,-18,0,'兄','妹'),
 'M05-1':p=>['長女','次女','三女'].map((s,i)=>text(86,70+i*65,s,ink,23)+rect(148,40+i*65,264,42,sky,blue)+(i===2?'':rect(412+28*ease(p,.05,.8),40+i*65,(i?48:144),42,sand,red)+text(412+28*ease(p,.05,.8)+(i?24:72),69+i*65,i?2:6,red,22))).join(''),
 'M05-age':twoBars(40,8,8,8,'父','子'),
 'M05-0':bands([['４本ずつ',28],['手持ち',28,5],['６本ずつ',28,5,-9]]),
 'M05-2':bands([['手持ち',50],['６枚ずつ',50,4],['８枚ずつ',50,4,-18]]),
 'M06-1':p=>seq(20,i=>{let h=(i<5?60:80)+(i<5?15:-5)*ease(p,.16,.9)
  return rect(60+i*26,211-2*h,23,h*2,i<5?blue:green)})+line(52,61,589,61,red,3,'6 6'),
 'M06-2':p=>group(dot(267,96,76,sky,blue)+dot(373,96,76,mint,green)+dot(320,155,76,sand,red),0,0,0,.63)+seq(3,i=>{
   let a=i*2*Math.PI/3-Math.PI/2,f=1-ease(p,.1,.78)
   return dot(320+45*f*Math.cos(a),117+42*f*Math.sin(a),8,ink)
 }),
 'M06-eliminate':p=>{let y=53*ease(p,.1,.74)
  return seq(3,i=>group(seq(i===2?3:2,j=>dot(130+43*j+(i===1?86:0),47,17,red))+seq(i===2?2:1,j=>dot(364+j*43+(i===1?43:0),47,17,green)),0,i===1?80-y*(80/53):i*80))},
 'M07-percent':p=>twoBars(200,230,30,-23,'初年','翌年')(p)+
   text(289,90,p<.23?'200人':'200人 ＋ 30人',white,22)+
   text(289,170,p<.52?'230人':'230人 − 23人',white,22),
 'M07-0':p=>scale(3,5)(p)+text(237,44,'赤い玉',blue,22)+text(237,146,'白い玉',green,22),
 'M07-1':p=>bands([['定価',2400],['１回目',1800],['２回目',1620]])(p),
 'M07-product':p=>{let a=6-2*ease(p,.05,.85),b=48/a
  return rect(175,42,8*25,150,'none',faint)+rect(175,192-a*25,25*b,25*a,sky,blue)+text(175+12.5*b,200-a*12.5,'48 cm²',blue)},
 'M08-back':route(['120','80','60'],['÷ 2/3','÷ 3/4'],true),
 'M08-0':p=>group(strip(6,18,3*ease(p,.1,.82)),0,-50)+group(strip(9,18,2*ease(p,.1,.82)),0,50),
 'M08-1':twoBars(6,4,-1,-1,'兄','弟'),
 'M08-2':p=>seq(24,i=>dot(68+(i%12)*46,i<12?82:158,16,i<24-4*Math.floor(6*p)?blue:sky)),
 'M09-0':p=>{let f=ease(p,.1,.8)
  return rect(80,68,280,90,sky,blue)+rect(425-65*f,68,140,90,mint,green)+text(220,123,'200g',blue)+text(495-65*f,123,'100g',green)+seq(24,i=>dot(88+(i%12)*11+Math.floor(i/12)*(337-65*f),188,4,red))},
 'M09-1':p=>line(320,45,320,214,ink)+rect(320-106*(1+p),88,106*(1+p),45,sky,blue)+rect(320,88,212,45,mint,green)+
    text(207,70,'４％の液',blue,23)+text(426,70,'10％の液',green,23)+
    text(207,181,p<.05?'不足２g':p<.98?'不足を増やす':'不足４g',blue,22)+text(426,181,'余分４g',green,22),
 'M09-sale':bands([['原価',600],['定価',600,240],['売値',600,72]])
})
const angle=d=>d*Math.PI/180
const polar=(r,d)=>[r*Math.cos(angle(d)),r*Math.sin(angle(d))]
const ray=(x,y,r,d,c,w=4)=>{const [a,b]=polar(r,d);return line(x,y,x+a,y+b,c,w)}
const arc=(r,a,b,c=red,w=4)=>path('M'+polar(r,a)+' A'+[r,r,0,+(Math.abs(b-a)>180),+(b>a),...polar(r,b)].join(' '),c,w)
const poly=(points,c=blue,f=sky)=>path('M'+points.join(' L')+'Z',c,3,f)
function chase(pa,pb,t,d,stop=false){
 const k=510/(pb*t),x=65+k*(d+pa*Math.min(t,stop?4:t))
 return p=>{
  const m=p*t,a=65+k*(d+pa*Math.min(m,stop?4:m)),b=65+k*pb*m
  return text(69,44,'先発　毎分'+pa+'m',blue,23,'start')+text(570,44,'後発　毎分'+pb+'m',green,23,'end')+
   line(65,124,x,124,faint)+line(65,201,x,201,faint)+line(65+d*k,63,65+d*k,212,faint,2,'6 5')+
   line(65+d*k,124,a,124,blue,5)+line(65,201,b,201,green,5)+runner(a,119,blue,1,stop?Math.min(m,4):m)+runner(b,196,green,1,m)+line(a,133,b,133,red,4)
 }
}
const axes=(x,y,w,h)=>arrow(x,y,x+w,y,ink,2)+arrow(x,y,x,y-h,ink,2)
const tank=(p,step)=>{
 const h=step?Math.min(6,18*p)+Math.max(0,6*(p-1/3)):10*p
 const water=step?rect(125,210-18*Math.min(h,6),60,18*Math.min(h,6),sky)+rect(65,102-18*Math.max(0,h-6),180,18*Math.max(0,h-6),sky)+path('M65 20 V102 H125 V210 H185 V102 H245 V20'):
  rect(65,210-18*h,180,h*18,sky)+path('M65 20 V210 H245 V20')
 const x=351+213*p,y=210-h*18
 return water+line(step&&h<=6?125:65,y,step&&h<=6?185:245,y,blue,4)+axes(351,210,250,190)+text(552,238,'時間',ink,22)+text(313,102,'水深',ink,22)+
  path('M351 210 '+(step&&h>6?'L422 102 ':'')+'L'+x+' '+y,green,5)+line(249,y,x,y,faint,2,'6 6')+dot(x,y,7,green)
}
function point(P,X,Y,color=blue){
 return dot(X,Y,6,color)+text(X,Y-13,P,color,22)
}
const equiv=(p,x,y,k,n)=>{
 let X=x+p*k
 return poly([[x,y],[x+n,y],[X,y-204]],blue,sky)+line(x,y-204,x+k,y-204,faint,2,'6 6')+line(x,y,X,y,faint,2,'6 6')+line(X,y-204,X,y,red,4)
}
const ellipse=(x,y,rx,ry,c,f='none')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${c}" stroke-width="3"/>`
Object.assign(models,{
 'M10-0':chase(60,100,12,480),
 'M10-1':p=>chase(80,120,6,400,true)(Math.min(1,2*p)),
 'M10-2':p=>twoBars(12,12,3,-3,'下り','上り')(p)+line(472.8,25,472.8,223,red,3,'6 6'),
 'M10-3':p=>group(dot(0,0,108,white,faint)+seq(12,i=>ray(0,0,99,i*30,faint,2))+dot(0,0,88,white)+
   arc(49,150+5*p,270+60*p,red)+ray(0,0,68,150+5*p,blue,7)+ray(0,0,92,-90+60*p,green,5)+dot(0,0,7),320,124)+text(129,131,'８時'+Math.round(10*p)+'分'),
 'M10-pass':p=>{
   const x=46+432*p
   return rect(154,149,324,30,sky,blue)+seq(4,i=>rect(154+i*103,179,15,46,sky,blue))+ruler(154,478,68,'360 m')+
    rect(x,88,108,48,mint,green,6)+seq(3,i=>rect(x+11+i*31,97,23,15,green))+dot(x,147,6,red)+dot(x+108,147,6,blue)+line(154,142,x+108,142,blue,3)
 },
 'M11-0':p=>tank(p,false)+text(310,35,'３cm',blue,22)+text(559,196,'１分',green,22),
 'M11-1':p=>{
  const x=93+420*p,a=210-120*p,b=30+60*p
  return axes(93,210,500,195)+text(49,125,'位置',ink,22)+text(557,238,'時刻',ink,22)+line(93,210,x,a,blue,5)+line(93,30,x,b,green,5)+line(x,a,x,b,red,5)+dot(x,a,7,blue)+dot(x,b,7,green)
 },
 'M11-2':p=>tank(p<=1/3?p:Math.min(1,2*p-1/3),true),
 'M11-point':p=>{
   const h=Math.min(1,p*4,4-p*4),x=48+260*ramp(p,.25,.75),y=196-130*h
   return rect(48,66,260,130,white,faint)+poly([[48,196],[308,196],[x,y]])+line(x,y,x,196,red,3,'6 4')+
    point('P',x,y)+axes(356,196,260,167)+path('M356 196 '+(p>.25?'L416 66 ':'')+(p>.75?'L536 66 ':'')+'L'+(356+240*p)+' '+y,green,5)+dot(356+240*p,y,5,green)+text(566,225,'時刻',ink,22)
 },
 'M12-0':p=>{
   const points=Array.from({length:12},(_,i)=>polar(94,30*i))
   const v=12*p,j=Math.floor(v)%12,[x,y]=points[j], [u,w]=points[(j+1)%12]
   const X=x+(u-x)*(v%1),Y=y+(w-y)*(v%1)
   return group(poly(points)+ray(x,y,43,75+30*j,red,3)+dot(X,Y,7,green),307,123)
 },
 'M12-1':p=>line(90,22,558,22,ink)+line(90,222,558,222,ink)+line(202,122,202+100/Math.tan(angle(35)),22,blue,4)+line(202,122,202+100/Math.tan(angle(48)),222,green,4)+
  line(202,122,202+336*ease(p,.03,.55),122,red,3,'8 5')+text(177,127,'P')+text(401,57,'35°',blue)+text(361,205,'48°',green)+group(arc(67,-35,-35+83*ease(p,.47,1)),202,122),
 'M12-fold':p=>line(240,120,400,120,faint)+
   group(arc(100,-145,-145+359*ease(p,0,.64),blue,3),240,120)+group(arc(100,35,35+359*ease(p,.15,.79),green,3),400,120)+
   point('Ａ',240,120)+point('Ｂ',400,120)+line(320,60,320,60+120*ease(p,.6,1),red,3)+text(343,154,'M',red,22),
 'M13-area':p=>equiv(p,79,233,408,340),
 'M13-fan':p=>group(dot(0,0,102,white,faint)+poly([[0,0],[0,-102],...Array.from({length:30},(_,i)=>polar(102,-90+4*(i+1)*p))])+arc(102,-90,-90+120*p),316,120),
 'M13-0':p=>dot(138,121,72,mint)+rect(138,49,360*p,144,mint)+dot(138+360*p,121,72,sky,blue)+line(138,121,138+360*p,121,green,3,'5 6')+dot(138+360*p,121,5,blue)+ruler(138,498,233,'10 cm'),
 'M13-1':p=>group(group(rect(0,-116,116,116,sky,blue)+dot(116,0,7,red),0,0,-90*p)+arc(116,0,-90*p,red),320,210)+text(319,239,'Ａ',ink,22)+text(320+150*Math.cos(angle(p*90)),218-150*Math.sin(angle(p*90)),'Ｂ',red,22),
 'M14-0':p=>{
  const f=.4+.6*ease(p,.2,.88)
  return poly([[188,48],[188,208],[428,208]],ink,white)+poly([[188,48],[188,48+160*f],[188+240*f,48+160*f]],blue,sky)+
  line(188,112,284,112,green,4)+text(164,48,'Ａ')+text(165,221,'Ｂ')+text(455,221,'Ｃ')+text(166,122,'Ｄ')+text(309,112,'Ｅ')
 },
 'M14-1':p=>{
   const k=20*(1+.5*ease(p,.08,.82)),x=348
   return poly([[120,216],[120,96],[280,216]],blue,sky)+poly([[x,216],[x,216-6*k],[x+8*k,216]],green,'none')+
     text(98,225,'Ａ')+text(96,98,'Ｂ')+text(292,241,'Ｃ')+text(x-19,191,'Ｅ',green,22)+text(x+32,216-6*k+10,'Ｆ',green,22)+text(x+8*k+15,216,'Ｄ',green,22)
 },
 'M14-area':p=>poly([[128,218],[128,98],[328,218]],blue,sky)+poly([[128,218],[128,98-60*p],[328+100*p,218]],green,'none')+line(128,98,328,218,blue,3),
 'M14-shadow':p=>poly([[65,210],[65,168],[128,210]],blue,sky)+poly([[254,210],[254,210-168*p],[254+252*p,210]],green,mint)+line(28,210,594,210)+line(65,168,128,210,blue)+line(254,42,506,210,faint,2,'6 6'),
 'M15-net':p=>{
   const z=Math.PI*.5*p
   let pts=[[0,0]]
   for(let i=0;i<4;i++){const [x,y]=pts[i];pts.push([x+Math.cos(z*i),y+Math.sin(z*i)])}
   return seq(4,i=>rect(45+55*i,97,55,55,i%2?mint:sky,i%2?green:blue)+text(72+55*i,133,'ＡＢＣＤ'[i],ink,23))+
    seq(2,i=>rect(100,42+110*i,55,55,sand,red)+text(127,78+110*i,'ＥＦ'[i],ink,23))+
    group(seq(4,i=>line(pts[i][0]*59,pts[i][1]*59,pts[i+1][0]*59,pts[i+1][1]*59,i%2?green:blue,7)),363,43)+text(465,232,'上から見た帯',ink,23)
 },
 'M15-0':p=>{
   const a=Math.PI*2*p
   return line(314,15,314,231,faint,2,'5 5')+ellipse(314,184,128,36,faint)+ellipse(314,52,128,36,blue,sky)+ellipse(314,52,32,9,green,white)+
   line(186,52,186,184,blue)+line(442,52,442,184,blue)+poly([[32,0],[128,0],[128,132],[32,132]].map(([r,h])=>[314+r*Math.cos(a),52+h+r*.28125*Math.sin(a)]),red,sand)
 },
 'M15-1':p=>{
   const o=[303,94],u=[475,56],v=[191,51],w=[303,224],sum=(a,b)=>[a[0]+b[0]-o[0],a[1]+b[1]-o[1]],mid=([x,y])=>[(x+303)/2,(y+94)/2]
   const U=mid(u),V=mid(v),W=mid(w)
   return poly([o,u,sum(u,v),v],ink,white)+poly([o,u,sum(u,w),w],blue,sky)+poly([o,v,sum(v,w),w],green,mint)+
    [U,V,W].map(([x,y])=>dot(x,y,6,red)).join('')+seq(3,i=>{let [x,y]=[U,V,W][i],[X,Y]=[V,W,U][i],k=ramp(p*3-i)
      return line(x,y,x+k*(X-x),y+k*(Y-y),red,4)})
 },
 'M15-view':p=>[[4,2],[1,3]].map((row,j)=>row.map((h,i)=>seq(h,k=>rect(201+55*i+(1-j)*150*(1-p),191-k*48,52,46,j?sky:mint,j?blue:green))).join('')).join('')+
  text(112,120,'手前',blue,22)+text(497,120,'奥',green,22)
})
function tree(n,third){
 const palette=[red,blue,n===3?'#ba8400':green]
 let rows=[[null,0,0]]
 for(let i=0;i<n;i++){
  const next=[]
  rows.filter(r=>r[2]===i).forEach(([v,j])=>palette.forEach(c=>{
    if(c!==v&&(!third||i!==2||c!==rows.find(r=>r[2]===1&&r[1]===Math.floor(j/2))[0]))next.push([c,next.length,i+1,j])
  }))
  rows.push(...next)
 }
 const coords=(j,k)=>[81+k*(465/n),(j+.5)*234/rows.filter(r=>r[2]===k).length+5]
 return p=>{
   const t=p*n
   return rows.slice(1).map(([v,j,k,l])=>{
     const [x,y]=coords(l,k-1),[X,Y]=coords(j,k),u=ramp(t-k+1)
     return line(x,y,x+u*(X-x),y+u*(Y-y),u===1?v:faint,2)+dot(X,Y,k===4?4:7,u===1?v:faint)
   }).join('')
 }
}
const place=(vals,b)=>p=>seq(vals.length,i=>{
  const x=113+i*135,v=vals[i],n=vals.length-i-1
  return digit(b**n+'の位',x,53)+rect(x-49,78,98,76,p*vals.length>=n?sky:white,blue,4)+digit(v,x,126,blue)+
    seq(v,j=>dot(x-(v-1)*12+j*24,188,8,n===0?green:blue))
})
const coords=(a,b,n=1)=>p=>line(90,144,550,144,faint,3)+seq(9,i=>line(80+60*i,133,80+60*i,155,faint,2)+text(80+60*i,191,i-4,ink,22))+
  arrow(320+a*60,117,320+60*(a+(b-a)*ease(p,.04,.84)),117,n===1?blue:green,5)
const pieces=(groups,step)=>p=>groups.map(([n,label,c],i)=>{
  const y=57+i*77,f=ease(p,i*.04,.82)
  return text(152,y+25,label,c,23,'end')+seq(n,j=>rect(176+j*400/n,y,(400/n-1)*(step?f:1),36,c,white)+
    (!step&&j+1<=Math.round(n*p)?line(176+j*400/n,y,174+(j+1)*400/n,y+36,red,4):''))
}).join('')
function equation([l,r],[L,R],op){
 return p=>{
   const f=ease(p,.15,.72)
   const pair=(x,a,b,c)=>group(transform(a,b,p,76,277),x-320)+text(x,153,op,c,24)
   return pair(165,l,L,blue)+pair(474,r,R,green)+center('＝',76)+
     line(50,101,590,101,ink,4)+poly([[320,103],[296,136],[344,136]],ink,ink)+
     rect(98,173,134*f,9,blue)+rect(407,173,134*f,9,green)
 }
}
Object.assign(models,{
 'M16-0':tree(4,false),
 'M16-1':p=>seq(5,i=>dot(118+i*102,75,30,i?sky:mint,i?blue:green)+text(118+i*102,84,'ＡＢＣＤＥ'[i]))+
  text(118,155,'代表',green,22)+text(270+102*ease(p,.15,.85),163+42*Math.sin(p*Math.PI),'係Ｂ',blue,22)+text(372-102*ease(p,.15,.85),163-42*Math.sin(p*Math.PI),'係Ｃ',blue,22)+line(227,221,415,221,blue,3),
 'M16-2':p=>p<=.5?tree(3,true)(2*p):tree(3,false)(2/3+(p-.5)*2/3),
 'M16-grid':p=>seq(4,i=>line(151,210-i*60,475,210-i*60,faint)+line(151+i*108,30,151+i*108,210,faint))+
  seq(16,i=>{const x=i%4,y=Math.floor(i/4)
   return (x+y<=p*6?dot(151+x*108,210-y*60,19,sky,blue)+digit([1,1,1,1,1,2,3,4,1,3,6,10,1,4,10,20][i],151+x*108,219-y*60,blue):'')}),
 'M17-0':place([1,0,1,1],2),
 'M17-1':p=>{
   const b=90*(1-ease(p,.03,.84)),k=159/(100-b)
   return axes(95,212,479,199)+text(60,218,Math.round(b),ink,22)+[95,100].map((v,i)=>rect(181+i*191,212-k*(v-b),100,k*(v-b),i?green:blue)+text(231+i*191,200-k*(v-b),v,i?green:blue)).join('')
 },
 'M17-2':p=>[10,10,15,20,95].map((v,i)=>{
   const h=1.9*(v+(30-v)*(p<.5?ease(p,.07,.44):1-ease(p,.5,.8)))
   return rect(89+i*95,218-h,66,h,i==2?mint:sky,i===2?green:blue)+text(122+i*95,211-h,Math.round(h/1.9),ink,22)
 }).join('')+line(79,161,553,161,red,2,'6 7'),
 'M17-3':p=>seq(20,i=>{const x=88+(i%10)*51,y=70+Math.floor(i/10)*89,n=i+1
  return (n%3===0&&p>0?dot(x,y,20,sky,blue):'')+(n%5===0&&p>.5?rect(x-23,y-23,46,46,'none',green,4):'')+digit(n,x,y+9)
 }),
 'M17-4':p=>route(['０','２','１','３','２'],['＋２','−１','＋２','−１'])(Math.min(1,3*p)),
 'M17-5':p=>place(p<.62?[1,0,2]:[1,1,0],3)(1)+(p<.62?dot(473-204*ease(p,.18,.62),186+24*Math.sin(p*Math.PI),8,red):''),
 'M17-logic':p=>['ABC','ACB','BAC','BCA','CAB','CBA'].map((s,i)=>{
  const x=137+184*(i%3),y=78+Math.floor(i/3)*86
  return text(x,y,s,i<2&&p>.82?green:ink,30)+(i<2?'':line(x-41,y-11,x-41+82*ramp(p*6-[0,0,0,1,4,2][i]),y-11,red,5))
 }).join(''),
 'E01-0':bands([['代金',720],['支払い',720,280]]),
 'E01-1':p=>{const w=75+125*ease(p,.1,.72)
   return ruler(120,520,85,'10個')+rect(120,100,w,52,sky,blue)+rect(120+w,100,400-w,52,mint,green)+digit('x',120+w/2,137)+digit('10−x',320+w/2,137)},
 'E01-2':route(['12km','12000m','200m','200x m'],['×1000','÷60','×x']),
 'E02-0':p=>line(47,148,593,148,faint,3)+seq(9,i=>line(64+64*i,136,64+64*i,160,faint,2)+text(64+64*i,196,i-6,ink,22))+
   center('３×（−２）から７を足す',55,ink,25)+arrow(64,111,64+448*ease(p,.66,.98),111,blue,5),
 'E02-1':p=>group(transform('４−３＋２x','１＋２x',p,169))+display('４ − (３ − ２x)',66)+arrow(320,82,320,119,blue),
 'E03-0':equation(['７x−８','３x＋12'],['４x−８','12'],'−３x'),
 'E03-1':equation(['２x','８'],['０','０'],'×０'),
 'E04-0':equation(['(x＋２)/３−(x−１)/４','２'],['４(x＋２)−３(x−１)','24'],'×12'),
 'E04-1':equation(['0.2(x＋４)','1.6'],['２(x＋４)','16'],'×10'),
 'E04-2':equation(['x/４＋２','x/３'],['３x＋24','４x'],'×12'),
 'E04-3':bands([['４個',400,200],['７個',600,-100]]),
 'E05-0':p=>display('x ＋ y ＝ 10',66,blue)+display('x − y ＝ ４',124,green)+line(326,39,256,39+81*ease(p,.01,.78),red,3)+line(131,146,504,146,faint),
 'E05-1':equation(['x＋y','14'],['２x＋２y','28'],'×２'),
 'E06-0':p=>seq(8,i=>{const active=i<Math.floor(p*4)
  return rect(61+i*66,67,58,81,active?mint:sky,active?green:blue,4)+text(90+i*66,116,active?100:60,ink,23)})+text(319,205,(480+40*Math.floor(p*4))+'円'+(p===1?'　次は680円。660円を超える':''),ink,24),
 'E06-1':equation(['x＋２y','８'],['２x＋４y','16'],'×２'),
 'E06-2':equation(['２x＋y','260'],['４x＋２y','520'],'×２')
})
// Opening boards depict the situation before introducing any solution. The
// spoken question stays in the caption. Its short focus line fits on one row.
const pair=(left,right)=>()=>[left,right].map((v,i)=>{
 const x=171+i*298
 return rect(x-128,72,256,99,i?mint:sky,i?green:blue,8)+text(x,137,v,i?green:blue,fit(v,32,222))
}).join('')
const lead={
 'M01-0':['何を２倍した？',p=>route(['□','？','13'],['×２','＋３'])(1)],
 'M01-1':['２回分けると、何等分？',p=>seq(24,i=>dot(110+i%12*38,75+Math.floor(i/12)*78,13,i<12?blue:green))],
 'M01-2':['財布の中身で足りる？',pair('財布 95円','値札 98円')],
 'M01-split':['１箱減らすと何個減る？',pair('100箱','99箱')],
 'M02-0':['この２つは同じ時間？',pair('１時間30分','1.30時間')],
 'M02-1':['１Lの箱が何個入る？',.23],
 'M02-fraction':['合わせてピザ何枚分？',()=>[2,3].map((n,i)=>group(dot(0,0,94,white,faint)+
   path('M0 0 L0 -94 A94 94 0 0 1 '+polar(94,-90+360/n)+' Z',i?green:blue,3,i?mint:sky)+
   seq(n,j=>ray(0,0,94,-90+360*j/n,ink,2)),178+284*i,119)).join('')],
 'M03-0':['袋に入った数の共通点は？',pair('５個ずつ','８個ずつ')],
 'M03-1':['もう１班つくるには？',()=>seq(7,i=>dot(104+i*72,125,25,i<5?blue:white,blue))],
 'M03-gcd':['切る？　つなぐ？',twoBars(6,9,0,0,'６cm','９cm')],
 'M04-0':['10枚目は何列目？',p=>seq(4,i=>seq(i+1,j=>dot(209+j*65,40+i*54,17,i%2?green:blue)))],
 'M04-1':['木と木の間はいくつ？',()=>line(128,195,512,195,faint)+[147,493].map(x=>line(x,100,x,193,ink,10)+dot(x,87,47,mint,green)).join('')],
 'M04-2':['同じ曜日になる？',pair('７日後','７日目')],
 'M04-step':['３段目までに何回増えた？',p=>seq(3,i=>seq(7+i*4,j=>dot(320+(j-i*2-3)*33,55+i*64,11,i%2?green:blue)))],
 'M05-sum':['多い分はどこ？',twoBars(6,4,0,0,'兄','妹')],
 'M05-1':['誰を基準にしよう？',bands([['長女',7],['次女',6],['三女',4]])],
 'M05-age':['１年後も５倍かな？',p=>twoBars(40,8,1,1,'父','子')(p)+text(315,91,(p<.72?40:41)+'歳',white,23)+text(150,171,(p<.72?8:9)+'歳',white,23)],
 'M05-0':['余るときと足りないとき',.01],
 'M05-2':['両方とも足りないとき',bands([['手持ち',10],['２枚不足',10,2],['５枚不足',10,5]])],
 'M06-1':['２人を同じ点にするなら？',twoBars(40,80,0,0,'40点','80点')],
 'M06-2':['名簿を足すと何人分？',()=>dot(241,120,106,sky,blue)+group(dot(399,120,106,mint,green),0,0,0,.7)+text(216,128,'図書')+text(424,128,'放送')+dot(320,120,13,red)],
 'M06-eliminate':['１個の値段は分かる？',0],
 'M07-percent':['100円に戻るかな？',pair('２割増し','その後２割引き')],
 'M07-0':['袋を増やすと比は変わる？',p=>seq(4,j=>rect(57+j*136,56,113,125,white,faint,9)+seq(5,i=>dot(81+j*136+(i<2?15+33*i:(i-2)*33),i<2?100:143,12,i<2?red:white,ink)))],
 'M07-1':['100円の品ならいくら払う？',pair('値札100円','２割５分引き')],
 'M07-product':['同じ面積を保つには？',.25],
 'M08-back':['本全体は何ページ？',()=>strip(2,2,1)+text(190,131,'読んだ分')+text(450,131,'残り30ページ')],
 'M08-0':['一緒に進めるとき、何を足す？',pair('１日に３枚','１日に２枚')],
 'M08-1':['同じ金額を払うと？',twoBars(600,400,-100,-100,'兄','弟')],
 'M08-2':['列は何人分短くなる？',pair('７人が入店','３人が並ぶ')],
 'M09-0':['混ぜたら濃さは真ん中？',pair('うすい食塩水','濃い食塩水')],
 'M09-1':['どちらを多く混ぜる？',pair('４％の液','10％の液')],
 'M09-sale':['値引きしたら利益は？',pair('仕入れた金額','売った金額')],
 'M10-0':['２人の間は何m縮む？',0],
 'M10-1':['兄が立ち止まると？',.72],
 'M10-2':['流れの速さを見抜くには？',.7],
 'M10-3':['短い針は８ぴったり？',.38],
 'M10-pass':['最後の車両も渡り切った？',.75],
 'M11-0':['水面が高くなるのは？',()=>path('M125 45 V198 H209 V45')+path('M319 96 V198 H565 V96')+text(166,233,'コップ')+text(438,233,'お皿')],
 'M11-1':['歩いた距離と位置は同じ？',()=>line(65,158,575,158,faint,7)+runner(167,153,blue,1,0)+runner(473,153,green,-1,0)+ruler(65,167,203,'100m')+ruler(473,575,203,'100m')],
 'M11-2':['グラフはどこで曲がる？',.13],
 'M11-point':['形が変わると面積は？',.34],
 'M12-0':['１周で何度回る？',p=>rect(236,38,168,168,sky,blue)+dot(236+168*p,38,10,green)],
 'M12-1':['離れた２つの角を集めるには？',0],
 'M12-fold':['折り目はどこを通る？',0],
 'M13-area':['高さはどこで測る？',.94],
 'M13-fan':['外側と周りは同じ長さ？',1],
 'M13-0':['スタンプが通った面積は？',.55],
 'M13-1':['赤い点はどんな線を描く？',.32],
 'M14-0':['コピーで辺はどう伸びる？',.34],
 'M14-1':['向きが変わると、どの辺が対応？',.58],
 'M14-area':['２倍に拡大すると面積は？',()=>rect(112,123,84,84,sky,blue)+rect(324,39,168,168,mint,green)],
 'M14-shadow':['木に登らず高さを測れる？',.72],
 'M15-net':['組み立てると、どこと向かい合う？',.24],
 'M15-0':['回した中心に何ができる？',.12],
 'M15-1':['切り口はどんな形？',0],
 'M15-view':['正面からは何段見える？',()=>[2,3].map((n,j)=>seq(n,i=>rect(171+224*j,175-56*i,56,56,j?mint:sky,j?green:blue))).join('')],
 'M16-0':['１つおきなら同じ色でもいい？',()=>seq(4,i=>rect(136+92*i,82,92,92,i===0?red:i===1?blue:white,ink))+text(366,140,'？')],
 'M16-1':['同じ係なら別の組？',pair('Ｂ、次にＣ','Ｃ、次にＢ')],
 'M16-2':['最後の色はどう選ぶ？',()=>seq(3,i=>rect(182+92*i,82,92,92,i===0?red:i===1?blue:white,ink))+text(412,140,'？')],
 'M16-grid':['道順を漏れなく数えるには？',0],
 'M17-0':['２本ずつ束ねると？',p=>seq(12,i=>line(78+i*39+Math.floor(i/2)*10,57,78+i*39+Math.floor(i/2)*10,188,Math.floor(i/2)%2?green:blue,13))],
 'M17-1':['棒の長さも値も２倍？',0],
 'M17-2':['平均は真ん中の人？',0],
 'M17-3':['２つの印が付く数は？',.02],
 'M17-4':['２歩進んで１歩戻ると？',.13],
 'M17-5':['３つ集まったら？',()=>seq(3,i=>dot(216+104*i,122,34,i===2?green:blue))],
 'M17-logic':['順位は１通りに決まる？',0],
 'E01-0':['値段が分からなくても式にできる？',pair('１冊 ？円','４冊 ？円')],
 'E01-1':['どちらも同じ文字を使える？',0],
 'E01-2':['１分で何m進む？',pair('速さは時速','時間は分')],
 'E02-0':['ここから右に７進むと？',p=>line(47,148,593,148,faint,3)+
   seq(9,i=>line(64+64*i,136,64+64*i,160,faint,2)+text(64+64*i,196,i-6,ink,22))+
   seq(3,i=>{
     const x=448-i*128,f=ramp(3*p-i)
     return f>0?arrow(x,111,x-116*f,111,blue,5)+text(x-59,79,'−２',blue,25):''
   })+dot(448-384*p,148,8,red)],
 'E02-1':['何枚が手元に残る？',pair('３枚渡す','２枚戻る')],
 'E03-0':['つり合いを保つには？',()=>line(95,144,545,144,ink,5)+poly([[320,148],[254,209],[386,209]],blue,sky)+seq(2,i=>seq(3,j=>rect(108+255*i+59*j,84,53,53,i?mint:sky,i?green:blue)))],
 'E03-1':['元の点数を取り戻せる？',pair('３点 × ０','４点 × ０')],
 'E04-0':['どちらも整数にするには？',p=>group(strip(3,3,1),0,-45)+group(strip(4,4,1),0,55)],
 'E04-1':['小数点をなくすには？',pair('0.2倍','何組集める？')],
 'E04-2':['２cmは全体のどれだけ？',p=>group(strip(4,4,1),0,-45)+group(strip(3,3,1),0,55)],
 'E04-3':['両方に共通の金額は？',pair('４個なら余る','７個なら不足')],
 'E05-0':['両方を満たす組は？',pair('合計10個','差は４個')],
 'E05-1':['２倍したら新しい手がかり？',pair('合わせて14個','２倍して28個')],
 'E06-0':['切手は何枚ずつなら買える？',0],
 'E06-1':['両方の記録が成立する？',pair('１組８個','２組18個？')],
 'E06-2':['ペンの代金だけを取り出すには？',pair('ペン２本と消しゴム１個','ペン３本と消しゴム２個')]
}
diagrams.opening=(_,t,L)=>{
 if(L.id==='M10-meet'){
   const k=ease(t,.1,.75),x=100+64*k,X=540-88*k
   return center('出会うのはどこ？',61,ink,34)+line(79,186,561,186,faint,5)+runner(x,181,blue,1,k)+runner(X,181,green,-1,k)+
     arrow(x+24,160,x+77,160,blue,4)+arrow(X-24,160,X-91,160,green,4)+line(320,114,320,207,faint,2,'4 5')+
     text(320,250,'道の真ん中',ink,25)+text(540,250,'速い人',green,25)
 }
 if(L.id==='M06-swap')return swap([0],t)
 const [focus,view]=lead[L.id]
 const visual=typeof view==='number'?models[L.id](view):view(ease(t,.05,.85))
 return visual+display(focus,305,ink,29)
}

// Twelve pencils form one group of eight and one of four, read from the left.
diagrams.binaryBundles=(_,t)=>{
 const bits=[1,1,0,0]
 return seq(4,i=>{
   const x=110+i*140,n=8>>i,col=i?green:blue
   const known=t>.24+i*.16
   return text(x,47,n+'本の位',ink,23)+rect(x-59,65,118,121,white,faint,7)+
    seq(n*bits[i],j=>line(x-43+j%4*28,82+53*Math.floor(j/4),x-43+j%4*28,117+53*Math.floor(j/4),col,10))+
    text(x,237,known?bits[i]:'？',known?blue:faint,35)
 })+display(t>.81?'12本 → 二進法で １１００':'８本 ＋ ４本 ＝ 12本',304,ink,29)
}
