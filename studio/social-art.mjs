// Each stage is a function of the chapter and continuous local time.
const ink='#183352',blue='#1267da',sea='#197fa9',red='#bd412c',green='#00775f',muted='#506884',
  pale='#dceafb',line='#b8cbe2',white='#fff'
const clamp=x=>Math.max(0,Math.min(1,x))
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${Math.max(w,0)}" height="${Math.max(h,0)}" rx="${r}" fill="${fill}"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const txt=(x,y,s,c=ink,size=24,a='middle',b=600)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" fill="${c}" font-weight="${b}">${escape(s)}</text>`
const path=(d,c=ink,w=3,fill='none',progress=1)=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="${clamp(progress)} 2"/>`
const segment=(x,y,x2,y2,c=ink,w=3,k=1)=>path(`M${x} ${y}L${x2} ${y2}`,c,w,'none',k)
const many=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('')
const move=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`
function wind(p,k){
  const reverse=p===8
  const sign=reverse?-1:1
  const u=reverse?k*3:p<=3?Math.max(0,p-1+(p?k:0)):3
  const slope=path('M0 242H156L225 219L330 100L438 213L498 243H640V268H0Z','none',0,'#c5e1d9')+
    path('M0 241H156V268H0Z M498 241H640V268H498Z','none',0,'#8bd5ee')
  const map=slope+txt(75,307,'日本海',sea)+txt(555,307,'太平洋',sea)+txt(330,229,'山地',green)+
    txt(189,265,'新潟')+txt(452,265,'東京')+circle(189,231,6,ink)+circle(452,221,6,ink)
  if(!p)return map+txt(320,45,'日本列島を横から見る',ink,27)
  const route=reverse?'M608 149 Q479 170 401 96 T240 106 Q168 184 35 152':'M32 149 Q161 170 239 96 T400 106 Q472 184 605 152'
  const cloudX=reverse?432:207, waterX=reverse?565:74
  let flow=path(route,blue,6,'none',u/3)
  if(u>2.98) flow+=path(reverse?'M56 141L35 152L51 172':'M584 141L605 152L589 172',blue,5)
  flow+=many(5,j=>{let y=239-84*((k+j/5)%1);return circle(waterX-45+j*22,y,5,sea)})
  if(u>1)flow+=many(6,j=>circle(cloudX-50+j*20,100+12*Math.cos(j*1.2),clamp((u-1)*3)*24,'#b6cee8'))+
    many(11,j=>circle(cloudX+((j*23)%87)-43,127+64*((j/11+k*1.8)%1),clamp((u-1.2)*3)*4.2,sea))
  if(p===6||p===7) return txt(320,39,'1月の降水量（mm）')+
    ['新潟','東京'].map((name,j)=>{const y=88+j*88,v=[180.9,59.7][j],w=v*2.12*(p===6?k:1)
     return txt(97,y+24,name,ink,25,'end')+rect(120,y-6,w,44,j?green:blue,4)+(k>.6||p===7?txt(135+w,y+24,v,j?green:blue,25,'start'):'')
    }).join('')+txt(320,297,'気象庁　1991〜2020年の平年値',muted,22)
  return map+flow+txt(318,31,reverse?'風を逆にしたら？':p===1?'北西の風と水蒸気':p===2?'上昇して冷える':'北西の風　→',blue,24)+
    (u>2.2?txt(320+sign*192,108,'下降・昇温',red,22):'')
}
const label=(x,y,s,col=ink,w=177,size=24)=>txt(x,y,s,col,Math.min(size,w/Math.max(1,[...s].reduce((n,u)=>n+(/[\u0000-\u00ff]/.test(u)?.6:1),0))))

const arrow=(x,y,x2,y2,k,c=blue)=>{
  const a=Math.atan2(y2-y,x2-x),endX=x+(x2-x)*k,endY=y+(y2-y)*k
  return k<.03?'':segment(x,y,x2,y2,c,4,k)+`<path transform="translate(${endX} ${endY}) rotate(${a*180/Math.PI})" d="M-12 -7 L1 0 L-12 7" stroke="${c}" stroke-width="4" fill="none"/>`
}
const stage=(p,k,n)=>p<n?0:p===n?k:1
// Two paths share the same horizontal scale; the object above each line moves with it.
function route(p,k){
  const t=p?stage(p,k,1):1,z=p?stage(p,k,2):1
  const x=80+480*t
  let s=txt(320,39,'縮尺　2万5000分の1')+segment(80,131,560,131,line,4)+
    many(7,i=>segment(80+80*i,121,80+80*i,141,ink)+txt(80+i*80,111,i,muted,22))+
    txt(79,181,'学校')+txt(561,181,'駅')+txt(610,112,'cm',muted,22)+segment(80,131,560,131,blue,7,t)+
    circle(x,131,8,blue)+path('M80 203L224 267L338 214L432 253L560 203',green,6,'none',z)
  return s+txt(320,312,p>=7?'水平距離 1500m　＜　曲がり道':p>1?'道に沿った長さと比べよう':'地図上の直線は何cm？',green)
}
function grid(p,k){
 let s=''
 for(let i=-2;i<=2;i++){
   const y=170+i*55,x=330+i*102
   s+=segment(126,y,534,y,line,2)+segment(x,60,x,280,line,2)+txt(70,y+8,(35-i)+'°N',muted,22)+txt(x,36,(139+i)+'°E',muted,22)
 }
 const test=p>=4, a=(test?1:-1)*stage(test?p:Math.min(p,3),k,test?6:1),d=stage(p,k,test?7:2)
 return s+circle(330,170,8,ink)+segment(330,170,330,170+a*55,blue,5)+segment(330,170+a*55,330+d*102,170+a*55,red,5)+circle(330+d*102,170+a*55,7,red)+txt(320,325,'北が上　 N は北緯、E は東経（模式図）',muted,22)
}
function contours(p,k){
 let s=txt(320,33,'等高線をまっすぐ横切る（模式図）')
 for(let j=0;j<2;j++){
   let g=j?105:47,y=95+j*136,x=j?110:226
   s+=txt(48,y+9,j?'乙':'甲',j?green:blue,26)+many(5,i=>path(`M${x+i*g} ${y-41} q-9 20 0 41 t0 40`,muted,2)+
    (i%2?'':txt(x+i*g,y+68,100+20*(i/2)+'m',muted,22)))
   const z=stage(p,k,j+1)
   s+=segment(x,y,x+4*g,y,j?green:blue,5,z)+circle(x+g*4*z,y,7,j?green:blue)
 }
 return s
}
function clocks(p,k){
  const sample=p>=4
  const m=sample?2:9,delta=sample?-3:2
  const z=stage(p,k,sample?6:2)
  return txt(320,36,p===0?'同じ瞬間の二つの時計':p===1?'地球は約24時間で1回転':'東へ15度進むと1時間先（夏時間なし）',ink,23)+many(2,j=>{
    const x=149+j*342,y=167,hr=m+(j?delta*z:0)
    const point=(h,r)=>[x+r*Math.sin(Math.PI*h/6),y-r*Math.cos(Math.PI*h/6)]
    return circle(x,y,94,'#dce8f8')+circle(x,y,90,white)+many(12,i=>circle(...point(i,79),4,muted))+(j&&z===0?txt(x,y+13,'？',green,40):
        segment(x,y,...point(hr,53),j?green:blue,7)+segment(x,y,...point(hr*12,71),ink,3)+circle(x,y,7,ink))+
      txt(x,299,'東経'+(135+(j?15*delta:0))+'度',j?green:blue)+
      (sample?txt(x,330,j?(z>=.99?'月曜 午後11時':'何曜日？'):'火曜 午前2時',muted,22):'')
  })+txt(320,170,String(Math.abs(delta)*15)+'度',red,23)+
    (delta>0?arrow(267,196,374,196,z):arrow(374,196,267,196,z))
}
const climate={
 '新潟':[[180.9,115.8,112,97.2,94.4,121.1,222.3,163.4,151.9,157.7,203.5,225.9],[2.5,3.1,6.2,11.3,16.7,20.9,24.9,26.5,22.5,16.7,10.5,5.3]],
 '東京':[[59.7,56.5,116,133.7,139.7,167.8,156.2,154.7,224.9,234.8,96.3,57.9],[5.4,6.1,9.4,14.3,18.8,21.9,25.7,26.9,23.3,18,12.5,7.7]]
}
function rain(p,k){
  if(p>=4&&p<=7){
    // Compare the same month on shared, labelled scales. Numerical clues appear after the pause.
    return txt(320,32,'1月の平年値　気象庁 1991〜2020年',ink,23)+
      txt(32,44,'mm',blue,21)+txt(603,44,'℃',red,21)+
      many(3,i=>segment(75,266-96*i,566,266-96*i,line,2)+txt(40,274-i*96,i*100,blue,22)+txt(596,274-i*96,i*10,red,22))+
      ['新潟','東京'].map((city,j)=>{
        const x=193+j*260, [rain,temp]=climate[city], h=rain[0]*.96,y=266-temp[0]*9.6
        return rect(x-62,266-h,75,h,blue,3)+segment(x+16,y,x+78,y,red,4)+circle(x+47,y,6,red)+
          txt(x,304,city)+(p>=6?txt(x-25,254-h,rain[0],blue,21)+txt(x+47,y-12,temp[0],red,21):'')
      }).join('')+txt(320,333,'青は降水量　赤は平均気温',muted,20)
  }
  const city=p===3?'東京':'新潟'
  const [rain,temp]=climate[city]
  const b=stage(p,k,city==='東京'?3:1),d=stage(p,k,city==='東京'?3:2)
  return txt(320,33,city+'　気象庁平年値 1991〜2020年',ink,24)+
    txt(38,46,'mm',sea,22)+txt(599,46,'℃',red,22)+many(4,i=>segment(71,261-i*60,563,261-i*60,line,2)+txt(40,269-i*60,i*100,sea,21)+txt(595,269-i*60,i*10,red,21))+
    many(12,i=>rect(80+i*41,261-rain[i]*.6*b,29,rain[i]*.6*b,(i===0||i===1||i===11)&&p>=4?blue:'#7ccbe5')+txt(94+i*41,292,i+1,ink,20))+
    path(temp.map((r,i)=>(i?'L':'M')+(94+i*41)+' '+(261-r*6)).join(' '),red,4,'none',d)+
    txt(321,328,'棒は月降水量　折れ線は月平均気温',ink,22)
}
// Narratives have two independent reading directions: order in time and flow between actors.
function chain(p,k,args){
  const [caption,...node]=args
  let s=txt(320,38,caption)
  const stageN=p>=4?3:p
  node.forEach((a,i)=>{
    const [head,body,foot]=a.split('|'),x=112+208*i,active=stageN>=i+1||(!i&&p===0)
    const color=active?[blue,green,red][i]:muted
    const breath=p>=4?1:stage(p,k,i)
    s+=label(x,89,head,color,176)+circle(x,130,9,color)
    if(i){
      s+=segment(x-191,130,x-20,130,line,3)+arrow(x-191,130,x-20,130,breath,color)
    }
    if(active){
      const scale=p>=4?1:stage(p,k,i+1)
      s+=segment(x,143,x,201,color,3,scale)
      if(scale>.4)s+=rect(x-94,194,188,102,['#e0ecff','#dbf2eb','#fbe6df'][i],9)+
      label(x,237,body,color,176)+label(x,274,foot,ink,176,22)
    }
  })
  return s
}
function compare(p,k,args){
  const [caption,top,bottom]=args
  return txt(320,40,caption)+[top,bottom].map((row,j)=>{
    const [left,verb,right]=row.split('|'),y=119+j*132,c=j?green:blue
    const z=stage(p,k,1+j)
    return rect(18,y-43,169,84,j?'#daefe7':'#e0ecff',7)+label(103,y+8,left,c,153)+
      label(319,y-13,verb,muted,222,22)+segment(197,y+12,434,y+12,line,3)+arrow(198,y+12,434,y+12,z,c)+
      (z>.82?rect(451,y-43,171,84,white,7)+label(536,y+8,right,c,157):'')
  }).join('')
}
function bars(p,k,args){
  const [caption,legend,...rows]=args,max=Math.max(...rows.map(r=>r[1]))
  return txt(320,41,caption)+rows.map(([key,n],j)=>{
    const y=98+182/rows.length*j,z=stage(p,k,Math.min(j+1,2)),c=[blue,green,red,sea,muted][j]
    return label(95,y+8,key,ink,160)+rect(190,y-17,n/max*318*z,33,c,4)+
      (z>.9?txt(524,y+8,n,c,24,'start'):'')
  }).join('')+txt(320,310,legend,muted,22)
}
// Source coordinates follow MapSVG/@svg-maps/japan. The connectors show
// relationships between regions, not the true channel or highway geometry.
const details={
  'nagano':{box:[260,176,93,109],near:'ishikawa toyama yamanashi gunma fukushima saitama gifu tochigi shizuoka aichi',routes:[[286,236,302,211]]},
  'gunma':{box:[277,214,62,64],near:'tochigi niigata nagano saitama yamanashi ibaraki chiba kanagawa shizuoka',routes:[[296,238,315,254]]},
  'shiga,kyoto,osaka':{box:[188,244,76,75],near:'hyogo nara mie fukui wakayama kochi ehime okayama tottori hiroshima',routes:[[245,268,235,276],[203,298,203,291]]},
  'hyogo,osaka':{box:[149,237,107,114],near:'kagawa tokushima nara kyoto wakayama kochi ehime shimane tottori yamaguchi'},
  'hokkaido':{box:[285,-8,169,225],near:'aomori iwate miyagi akita fukushima niigata'}
}
function japan(p,k,args){
  const [caption,...pairs]=args
  const map=globalThis.jpMap||globalThis.window?.jpMap
  if(!map)throw new Error('Japan outline data required')
  const colors=[blue,green,red],lines=pairs.map(x=>x.split('|'))
  const regions=lines.map(x=>x[0].split(','))
  // The Nagano → Niigata route only belongs to the Shinano River lesson.
  // The upland/coast comparison must also show Kochi, outside that close-up.
  const detail=p&&lines[1][0]!=='kochi'&&details[lines[0][0]]
  const [left,top,w,h]=detail?detail.box:[0,0,438,516]
  const scale=Math.min(242/w,301/h), tx=131-(left+w*.5)*scale,ty=170-(top+h*.5)*scale
  const clip='scope-'+lines[0][0].replaceAll(',','-')+'-'+lines[1][0].split(',')[0]
  let s=`<defs><clipPath id="${clip}"><rect x="8" y="9" width="250" height="320" rx="4"/></clipPath></defs><g clip-path="url(#${clip})">${rect(8,9,250,320,'#edf4fe')}<g transform="translate(${tx} ${ty}) scale(${scale})">`
  s+=map.locations.map(({id,path})=>{
    const i=regions.findIndex(r=>r.includes(id))
    if(i<0&&detail&&!detail.near.split(' ').includes(id))return ''
    return `<path d="${path}" fill="${i<0||p>0&&p<i+1?'#cad9e9':colors[i]}" stroke="#fff" stroke-width="${1/scale}"/>`
  }).join('')+'</g>'
  if(detail?.routes)detail.routes.forEach(([x,y,u,v],i)=>{
    const zh=stage(p,k,detail.routes.length===1?2:i+1),a=tx+x*scale,b=ty+y*scale,d=tx+u*scale,e=ty+v*scale
    if(zh>0)s+=segment(a,b,d,e,white,7,zh)+arrow(a,b,d,e,zh,red)+circle(a,b,4,white)
  })
  return s+'</g>'+label(445,38,caption,ink,365,25)+lines.map(([,name,note],i)=>{
    const y=105+i*102
    return rect(275,y-16,16,16,colors[i],3)+txt(309,y,name,colors[i],24,'start')+
      segment(309,y+12,593,y+12,colors[i],3,stage(p,k,i+1))+
      (stage(p,k,i+1)>.55?txt(309,y+44,p>=6&&p<=7&&lines[0][0]==='hokkaido'&&i===0?'石狩平野の水田':note,ink,22,'start'):'')
  }).join('')+(detail?.routes?txt(445,306,'矢印は移動の向きの模式図',muted,21):'')
}
// Chronology in ordinal slots. Equal spacing denotes event order only.
function timeline(p,k,[caption,...items]){
 const row=items.map(x=>x.split('|')),n=row.length,step=186/(n-1)
 const track=stage(p,k,1)+stage(p,k,2)
 let s=txt(320,34,caption)+segment(143,77,143,263,line,4)+segment(143,77,143,77+93*track,blue,5)
 for(let j=0;j<n;j++){
   const [date,change,detail]=row[j],y=77+j*step,r=(track*.5)*(n-1),on=r+.01>=j,c=on?[blue,green,red,sea][j]:muted
   s+=label(69,y+8,date,c,123,23)+circle(143,y,9,on?c:line)
   if(on)s+=txt(176,y+8,change,c,24,'start')+txt(379,y+8,detail,ink,22,'start')
 }
 return s+txt(320,321,'出来事の順序（年代の間隔は表さない）',muted,21)
}
function exchange(p,k,[caption,left,right,to,back]){
 return txt(320,42,caption)+circle(104,173,79,'#dfefff')+circle(536,173,79,'#d7f0e9')+
 label(104,182,left,blue,140)+label(536,182,right,green,140)+
 label(319,106,to,blue,255)+arrow(170,124,461,124,stage(p,k,1),blue)+
 (p>=2?label(319,268,back,green,251)+arrow(460,229,168,229,stage(p,k,2),green):'')
}
function seats(p,k){
 const change=p>=8, favor=14, x=i=>144+i%5*88,y=i=>98+Math.floor(i/5)*70
 let s=txt(320,36,'安全保障理事会　15か国')+txt(59,107,'常任',muted,22)+txt(59,207,'非常任',muted,22)
 for(let j=0;j<15;j++){
   const voted=p>=4&&stage(p,k,4)*15>j
   const c=voted?(j===4?(change?muted:red):green):pale
   s+=circle(x(j),y(j),31,c)+txt(x(j),y(j)+8,voted?(j===4?(change?'棄権':'反対'):'賛成'):j+1,voted?white:muted,21)
 }
 return s+txt(320,311,p<4?'実質事項を決めるには？':favor+'か国が賛成　常任1か国が'+(change?'棄権':'反対'),ink,22)
}
function proportion(p,k){
 const stage1=stage(p,k,1),stage2=stage(p,k,2)
 let s=txt(320,43,'人口と子どもの割合（架空）')
 for(let j=0;j<2;j++){
   const z=[stage1,stage2][j],x=137,y=92+111*j,w=[142,426][j]
   s+=txt(66,y+29,j?'B町':'A町')+rect(x,y,w,41,line)+rect(x,y,w*z*(j?.1:.2),41,j?green:blue)
      +txt(137,y+75,j?'3万人の10％':'1万人の20％',ink,23,'start')
      +(p>=6?txt(562,y+75,j?'3000人':'2000人',j?green:blue,23,'end'):'')
 }
 return s+txt(320,323,'棒全体は町の人口、濃い部分は子ども',muted,21)
}

function purchasing(p,k){
  if(p<4)return chain(p,k,['ものとお金の流れ','領地|年貢米を運ぶ|船など','大坂|米を売る|蔵屋敷など','日用品|代金を支払う|布や油など'])
  const groups=p>=6, base=90
  let s=txt(320,44,'米2俵を売り、油を買う（仮定）')
  for(let i=0;i<2;i++){
    const value=i?720:900, size=value*2/base, y=115+99*i, t=stage(p,k,6+i)
    s+=txt(77,y+12,i?'変化後':'以前',ink,22)+rect(131,y-15,size*21,40,i?green:blue,4)+
       txt(134,y-29,'1俵 '+value+'文 × 2',i?green:blue,22,'start')
    if(groups)s+=many(size,j=>j/size<t?segment(131+j*21,y-16,131+j*21,y+26,white,3):'')+
      (t>.98?txt(131+21*size+9,y+12,size+'本',ink,22,'start'):'')
  }
  return s+txt(320,302,groups?'1マスは油1本分の90文':'油1本の値段は90文',muted,23)
}

function index(p,k){
 const z=p>=6?1:p===2?k:0
 const tick=p===1?stage(p,k,1):1
 const base=[4,1],later=[6,2]
 return txt(320,37,z===1?'基準の人数をそれぞれ100にする':'架空の町の乗車人数（万人）')+
  ['鉄道','バス'].map((s,i)=>{
    const y=78+i*111,start=base[i]*64+(190-base[i]*64)*z,end=start*(later[i]/base[i])
    return txt(61,y+41,s)+rect(118,y,start,32,line,3)+rect(118,y+40,(end-start)*tick+start,32,i?green:blue,3)+
      (z===0||z===1?txt(128+start,y+24,z?100:base[i],muted,22,'start')+(tick>=1?txt(128+end,y+64,z?100*later[i]/base[i]:later[i],i?green:blue,22,'start'):''):'')
  }).join('')+txt(320,319,'上は基準年　下は比較する年',muted,22)
}

// Two simple sketches place each inquiry before the graphs, figures and dates.
function opening([id,title,left,right],k){
 const two=(i,name,c,b)=>{
   const person=(x,y,z=1)=>`<g transform="translate(${x} ${y}) scale(${z})">`+
     circle(0,-23,15,c)+path('M-25 36V18Q-23 -2 0 -2Q23 -2 25 18V36Z',c,3,b)+'</g>'
   const cloud=path('M-47 2C-74 1 -72 -37 -39 -36 C-28 -75 23 -67 30 -37 C68 -42 73 2 43 2Z',c,4,b)
   const house=path('M-48 41V-5L0 -39L48 -5V41H-48Z',c,4,b)+rect(-10,5,20,36,c)
   const coin=circle(0,0,44,b)+circle(0,0,37,c)+txt(0,15,/ドル/.test(name)?'$':'¥',white,44)
   const book=path('M0 -30Q-25 -50 -60 -38V34Q-24 22 0 40Q24 22 60 34V-38Q25 -50 0 -30M0 -30V38',c,4,b)+many(3,j=>segment(15,-13+14*j,46,-18+14*j,c,3))
   if(id==='S01-map')return path(i?'M-90 10L-59 24L-9 -17L55 23L90 10':'M-90 10H90',c,6,'none',.4+.6*k)+circle(-90,10,8,c)+circle(90,10,8,c)
   if(id==='S01-slope')return path(i?'M-88 41L80 -43V41Z':'M-18 41L43 -43V41Z',c,4,b)
   if(id==='S01-grid')return circle(0,0,49,b)+(i?arrow(-55,0,60,0,1,c):arrow(0,55,0,-60,1,c))
   if(id==='S01-hour')return circle(0,0,52,b)+circle(0,0,48,c)+circle(0,0,43,white)+segment(0,0,0,-34,c,4)+segment(0,0,i?-17:21,-15,c,6)+circle(0,0,4,c)
   if(/雪|上流の空|雨|台風/.test(name))return cloud+many(5,j=>circle(-42+j*21,13+((k*28+j*12)%35),5,c))
   if(/晴れ|暖かい畑/.test(name))return many(8,j=>`<g transform="rotate(${45*j})">${segment(0,-42,0,-52,c,5)}</g>`)+circle(0,0,31,'#fabb46')
   if(/温度/.test(name))return path('M-12 10V-39Q0 -58 12 -39V10A23 23 0 1 1 -12 10',c,4,b)+circle(0,28,15,c)+segment(0,26,0,-22,c,9)
   if(/魚/.test(name))return path('M-33 0Q2 -54 63 0Q2 54 -33 0L-64 24V-24Z',c,4,b)+circle(34,-4,4,c)
   if(/川|海から|航路|船|港/.test(name))return path('M-65 1L-44 32H41L66 1H-65ZM-29 1V-22H37V1M-12 -22V-42H13V-22',c,4,b)+path('M-80 43Q-60 30 -40 43T0 43T40 43T80 43',sea,4)
   if(/鉄道|バス|道路|トラック/.test(name))return rect(-61,-32,122,60,c,8)+many(4,j=>rect(-51+27*j,-23,21,24,white,3))+many(2,j=>circle(-37+74*j,30,13,c)+circle(-37+74*j,30,7,white))
   if(/高原|村の畑/.test(name))return path('M-82 39L-18 -51L47 39Z M-19 39L31 -22L82 39Z',c,4,b)
   if(/田|畑|育つ|水が|使う量/.test(name))return many(3,j=>move(-60+60*j,0,segment(0,43,0,-13,c,5)+path('M0 8Q-25 7 -25 -20Q0 -20 0 8M0 -3Q22 -7 23 -38Q0 -33 0 -3',c,3,b)))+segment(-88,43,88,43,c)
   if(/丸い/.test(name))return circle(0,0,45,c)
   if(/四角い|広さ/.test(name))return rect(-45,-45,90,90,c,2)
   if(/円|ドル|費用|工事代|返済|税を|値段|油を|米を/.test(name))return coin
   if(/熱量|食べ物/.test(name))return path('M-48 0Q-47 40 0 40Q47 40 48 0Z',c,4,b)+many(3,j=>path('M'+(-24+24*j)+' -13q-9 -10 0 -20t0 -20',c,4))
   if(/時代|絵|日記|意見|法律|提案|議会|制度/.test(name))return book
   if(/町|店|家$|国$|建|温室|工場|作業場|平地|土地|裁く|生活|沖縄|本全体|万|市長|大仏|門を/.test(name))return house
   if(/子ども|年齢|学|医療|家族|人の数|全員|賛成|国の|代表|仲間|負担/.test(name))return person(-45,6,.82)+person(45,6,.82)+person(0,0,1.16)
   return person(0,0,1.3)
 }
 return label(320,61,title,ink,595,30)+circle(320,167,30,pale)+txt(320,178,'？',ink,33)+
    [left,right].map((name,j)=>{
      const x=j?482:158,c=j?green:blue,b=j?'#d5f2e8':'#dcecff'
      return move(x,167,two(j,name,c,b))+label(x,280,name,c,298,27)
    }).join('')
}

function exports(p,k){
  // Each strip represents the same 100 bundles, before and after the increase.
  const fill=stage(p,k,6)
  return txt(320,39,'生糸100束を国内と海外で分ける例')+
    ['以前','変化後'].map((s,j)=>{
      const y=81+j*98, abroad=20+20*j
      return txt(77,y+33,s)+rect(149,y,400,49,pale)+rect(149,y,4*abroad,49,blue)+
        rect(149+4*abroad,y,4*(100-abroad)*fill,49,green)+
        txt(149+2*abroad,y+32,abroad+'束',white,22)+
        txt(349+2*abroad,y+32,fill>.98?(100-abroad)+'束':'？',fill>.55?white:ink,23)
    }).join('')+txt(320,298,'左は輸出分　右は国内向け',muted,23)
}
function mounds(p,k){
  return txt(320,44,'遠くの古墳を真上から見比べる')+
    ['近畿の例','別の地域の例'].map((s,i)=>{
      const c=i?green:blue
      return move(160+320*i,155,`<g transform="rotate(${i?38*(1-stage(p,k,6)):0}) scale(${i?.85:1})">`+
        circle(0,-31,61,c)+path('M-32 12L-61 87H61L32 12Z',c,2,c)+'</g>')+
        txt(160+i*320,283,s,c)
    }).join('')+txt(320,327,'前方後円墳の形の模式図',muted,22)
}

function release(p,k){
  return txt(320,42,'同じ数の魚を放した二つの年（仮定）')+
    ['ある年','別の年'].map((s,j)=>{
      const y=117+104*j,c=j?green:blue
      return txt(73,y+11,s,c,23)+many(10,i=>circle(151+i*36,y,15,p<6?line:i<(j+2)*stage(p,k,6)?c:line))+
        txt(572,y+9,p<6?'100匹':10*Math.ceil((j+2)*stage(p,k,6))+'匹',c)
    }).join('')+txt(320,308,p<6?'丸一つが10匹　何匹育つ？':'色の濃いところが育った数の例',muted,23)
}
function density(p,k){
  if(p<6)return bars(p,k,['二つの市の総人口（万人）','面積　A市40km²　B市150km²',['A市',8],['B市',15]])
  return bars(2,1,['同じ広さに何人住む？','1km²あたりの人数（人）',['A市',2000],['B市',1000]])
}
function currency(p,k){
  return p<6?bars(p,k,['1ドル買うのに必要な円（仮定）','この値段で200ドル分を買う',['以前',100],['現在',120]]):
     bars(p===6?2:3,k,['200ドルの材料代','単位は円。売り値はどちらも10万円',['以前',20000],['現在',24000]])
}
function freight(p,k){
 if(p<6)return compare(p,k,['同じ重さの荷物で比較','道路だけ|トラック|400km','乗り継ぎ|鉄道 500km|道路 30km'])
 const w=stage(p,k,6)
 return txt(320,40,'トラックで何km分の排出量？')+
  txt(83,111,'道路だけ')+rect(156,80,400,40,blue)+txt(575,108,'400',blue,23,'start')+
  txt(83,207,'乗り継ぎ')+rect(156,178,100*w,40,green)+rect(156+100*w,178,30,40,blue)+
  (w>.95?txt(315,208,'100 ＋ 30 ＝ 130',ink,24,'start'):'')+
  txt(325,287,'鉄道 500 ÷ 5',green,24)+txt(325,322,'トラック 30 はそのまま',blue,23)
}
function burden(p,k){
 return txt(320,44,'地価100円の土地で収入だけが変わる例')+
  ['普段','不作'].map((s,j)=>{
    const y=90+100*j
    return txt(63,y+30,s)+rect(132,y,j?186:372,41,line)+
     (p>=6?rect(132,y,55.8*stage(p,k,6),41,blue):'')+
     txt(524,y+28,j?'10円':'20円',ink,23,'start')+
     (p>=7?txt(205,y+27,j?'30％':'15％',ink,23,'start'):'')
   }).join('')+txt(320,311,p>=6?'棒全体は収入、濃い部分が税の3円':'税のもとになるのは地価と収入のどちら？',muted,22)
}

const models={exports,release,freight,currency,density,burden,mounds,index,purchasing,timeline,exchange,seats,proportion,route,grid,contours,clocks,rain,chain,compare,bars,japan}

export default function draw(art,t){
  const [kind,...args]=art
  const k=clamp(t/.76)
  if(kind==='opening')return opening(args,k)
  const p=args.pop()
  if(kind==='wind')return wind(p,k)
  if(models[kind])return models[kind](p,k,args)
  throw new Error('Unknown geography model: '+kind)
}
