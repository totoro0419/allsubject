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
  const t=stage(p,k,1),z=stage(p,k,2)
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
  return txt(320,36,'東へ15度進むと1時間先（夏時間なし）',ink,23)+many(2,j=>{
    const x=149+j*342,y=167,hr=m+(j?delta*z:0)
    const point=(h,r)=>[x+r*Math.sin(Math.PI*h/6),y-r*Math.cos(Math.PI*h/6)]
    return circle(x,y,94,'#dce8f8')+circle(x,y,90,white)+many(12,i=>circle(...point(i,79),4,muted))+segment(x,y,...point(hr,53),j?green:blue,7)+segment(x,y,...point(hr*12,71),ink,3)+circle(x,y,7,ink)+
      txt(x,299,'東経'+(135+(j?15*delta:0))+'度',j?green:blue)
  })+txt(320,170,String(Math.abs(delta)*15)+'度',red,23)+
    (delta>0?arrow(267,196,374,196,z):arrow(374,196,267,196,z))
}
const climate={
 '新潟':[[180.9,115.8,112,97.2,94.4,121.1,222.3,163.4,151.9,157.7,203.5,225.9],[2.5,3.1,6.2,11.3,16.7,20.9,24.9,26.5,22.5,16.7,10.5,5.3]],
 '東京':[[59.7,56.5,116,133.7,139.7,167.8,156.2,154.7,224.9,234.8,96.3,57.9],[5.4,6.1,9.4,14.3,18.8,21.9,25.7,26.9,23.3,18,12.5,7.7]]
}
function rain(p,k){
  const city=p<3||p>6?'新潟':'東京'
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
  const detail=p&&details[lines[0][0]]
  const [left,top,w,h]=detail?detail.box:[0,0,438,516]
  const scale=Math.min(242/w,301/h), tx=131-(left+w*.5)*scale,ty=170-(top+h*.5)*scale
  const clip='scope-'+lines[0][0].replaceAll(',','-')+'-'+lines[1][0].split(',')[0]
  let s=`<defs><clipPath id="${clip}"><rect x="8" y="9" width="250" height="320" rx="4"/></clipPath></defs><g clip-path="url(#${clip})">${rect(8,9,250,320,'#edf4fe')}<g transform="translate(${tx} ${ty}) scale(${scale})">`
  s+=map.locations.map(({id,path})=>{
    const i=regions.findIndex(r=>r.includes(id))
    if(i<0&&detail&&!detail.near.split(' ').includes(id))return ''
    return `<path d="${path}" fill="${i<0||p<i+1?'#cad9e9':colors[i]}" stroke="#fff" stroke-width="${1/scale}"/>`
  }).join('')+'</g>'
  if(detail?.routes)detail.routes.forEach(([x,y,u,v],i)=>{
    const zh=stage(p,k,detail.routes.length===1?2:i+1),a=tx+x*scale,b=ty+y*scale,d=tx+u*scale,e=ty+v*scale
    if(zh>0)s+=segment(a,b,d,e,white,7,zh)+arrow(a,b,d,e,zh,red)+circle(a,b,4,white)
  })
  return s+'</g>'+label(445,38,caption,ink,365,25)+lines.map(([,name,note],i)=>{
    const y=105+i*102
    return rect(275,y-16,16,16,colors[i],3)+txt(309,y,name,colors[i],24,'start')+
      segment(309,y+12,593,y+12,colors[i],3,stage(p,k,i+1))+
      (stage(p,k,i+1)>.55?txt(309,y+44,note,ink,22,'start'):'')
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

const models={index,purchasing,timeline,exchange,seats,proportion,route,grid,contours,clocks,rain,chain,compare,bars,japan}

export default function draw(art,t){
  const [kind,...args]=art
  const p=args.pop(),k=clamp(t/.76)
  if(kind==='wind')return wind(p,k)
  if(models[kind])return models[kind](p,k,args)
  throw new Error('Unknown geography model: '+kind)
}
