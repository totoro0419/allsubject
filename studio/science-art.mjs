// All lengths in the 640 × 340 viewBox. Render from time, without timers or retained state.
const ink='#183352',blue='#1267da',sky='#27abca',red='#ca4630',green='#008369',gold='#ffbd35',fog='#deebfa',snow='#f6f9fe',gray='#58738e',mint='#c9efe6',rose='#ffded2',deep='#193257',white='#fff'
const {sin,cos,PI,abs,round,sqrt}=Math,T=2*PI
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>clamp(x)**2*(3-2*clamp(x))
const mix=(a,b,t)=>a+(b-a)*t, ramp=(x,a,b)=>ease((x-a)/(b-a))
const text=(x,y,s,c=ink,z=24)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+z+'" font-weight="600" fill="'+c+'">'+s+'</text>'
const box=(x,y,w,h,c=fog,r=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
const dot=(x,y,r,c=blue,stroke='none',w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const path=(d,c=ink,w=3,f='none',dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+(dash||'none')+'"/>'
const line=(x,y,a,b,c,w,d)=>path('M'+x+' '+y+'L'+a+' '+b,c,w,'none',d)
const group=(s,x=0,y=0,a=0,op=1)=>'<g transform="translate('+x+' '+y+') rotate('+a+')" opacity="'+op+'">'+s+'</g>'
const arrow=(x,y,a,b,c=blue,w=4)=>{
 const h=Math.min(13,Math.hypot(b-y,a-x)*.42)
 return line(x,y,a,b,c,w)+group(path('M0 0L-'+h+' '+h*.55+'V-'+h*.55+'Z',c,1,c),a,b,Math.atan2(b-y,a-x)*360/T)
}
const plate=(x,y,s,c=ink,bg=fog,w=152)=>box(x-w/2,y-25,w,50,bg,10)+text(x,y+8,s,c)
// Paths with moving tracers distinguish flow direction from chronology.
const flow=(x,y,a,b,t,c=blue,w=6,n=2)=>arrow(x,y,a,b,c,w)+rep(n,i=>{
 const v=(t*1.2+i/n)%1
 return dot(mix(x,a,v),mix(y,b,v),w*.64,white,c,2)
})
function bars(data,p,unit='',max=Math.max(...data.map(x=>x[1]))){
 const h=231/data.length
 return data.map(([name,v,c=blue,from=0,label=''],i)=>{
  const n=mix(from,v,p),y=78+h*(i+.5)
  return text(112,y+8,name,ink,22)+box(221,y-17,281,34,fog)+box(221,y-17,281*n/max,34,c)+text(566,y+8,label||String(v)+unit,c,22)
 }).join('')
}
const graph=(pts,p,ux,uy,c=blue)=>{
 const end=pts.at(-1)[0],hi=Math.max(...pts.map(x=>x[1])),X=x=>82+471*x/end,Y=y=>256-166*y/hi
 return arrow(82,256,606,256,gray,3)+arrow(82,256,82,47,gray,3)+text(82,31,uy,ink,21)+text(558,318,ux,ink,21)+
 pts.map(([x,y],i)=>{
  const [a,b]=pts[i-1]||[x,y],u=i?clamp((p*end-a)/(x-a)):1
  return (u?line(X(a),Y(b),X(mix(a,x,u)),Y(mix(b,y,u)),c,5):'')+(u===1?dot(X(x),Y(y),6,c)+text(X(x),286,x,ink,21)+(i?text(X(x),Y(y)-16,y,c):''):'')
 }).join('')
}
const leaf=(x,y,a=0,c=green)=>group(path('M0 0Q-38 -87 86 -66Q97 24 0 0Z',c,1,c)+line(0,0,76,-59,mint,2),x,y,a)
const beaker=(x,y,w,h,level,c='#b8e5fc')=>box(x,y-level,w,level,c,0)+path('M'+x+' '+(y-h)+'v'+h+'h'+w+'v-'+h,gray,4)
const sun=(x,y,r=24)=>dot(x,y,r,gold)+rep(8,i=>group(line(r+6,0,r+15,0,gold,4),x,y,i*45))

function circuit(names,edges,t){
 return edges.map(([i,j,c=blue])=>{
  const [a,b]=names[i], [x,y]=names[j], w=x-a,h=y-b
  const q=Math.max(abs(w)/78,abs(h)/28)
  return flow(a+w/q,b+h/q,x-w/q,y-h/q,t,c,5)
 }).join('')+names.map(([x,y,s,c,b])=>plate(x,y,s,c,b)).join('')
}
const art={
 bridge(key,p,t){
  if(key==='winter')return text(320,40,'印つきの割合で全体を見積もる')+
   rep(4,i=>group(rep(5,j=>dot(181+j*70,87+55*i,17,j===0?red:sky)),0,0,0,i===0?1:ramp(p,(i-1)/4,i/4)))+
   text(320,318,'１組に１匹が印つきの模型',red)
  if(key==='insect')return text(320,47,'カエルの成長')+
   box(43,169,260,120,fog)+
   group(dot(128,200,21,blue)+path('M140 200 Q176 180 215 209',blue,10)+text(148,266,'えら',blue),0,0,0,1-.5*p)+
   arrow(275,155,275+92*p,155,green)+group(dot(486,177,52,green)+
   rep(2,i=>dot(458+56*i,130,20,green)+dot(458+56*i,130,10,white)+dot(458+56*i,130,4,ink))+
   text(488,268,'肺・皮膚',green),0,0,0,.22+.78*p)
  if(key==='heat')return text(320,46,'同じ熱を与える')+
   rep(2,i=>beaker(69+298*i,257,141,167,136/(i+1))+box(225+298*i,257-60*p*(i+1),27,60*p*(i+1),red,2)+
    text(169+298*i,302,i?'水 100 g':'水 200 g')+text(162+298*i,85,'上昇 '+round((i+1)*5*p)+' 度',red,22))
  if(key==='mirror'){
   const m=351-48*p,b=2*m-158
   return text(320,45,'鏡だけを手前へ')+line(m,82,m,259,gray,10)+
    line(158,195,b,195,blue,3,'6 5')+dot(158,195,17,blue)+dot(b,195,17,white,blue,3)+
    text(158,157,'物')+text(b,157,'像')+text(m,296,'鏡')+arrow(351,104,m,104,red)
  }
  return text(320,45,'表示は 容器 ＋ 中身')+beaker(63,256,132,149,0)+
   beaker(432,256,132,149,102*p)+text(133,304,'空容器')+text(501,304,'水を入れる')+
   arrow(227,183,393,183,blue)+text(309,154,'水 30 mL')+text(310,235,'約 30 g',blue)
 },
 season(k,p){
  const a=(k<=2?70-43*p:73.4-46.8*p)*PI/180, dx=151/Math.tan(a),w=57/sin(a)
  return text(320,35,'同じ太さの光の束')+line(28,250,610,250,gray,5)+
   path('M'+(425-dx-w/2)+' 99h'+w+'l'+dx+' 151h-'+w+'Z','none',0,'#ffedb6')+
   rep(3,i=>arrow(425-dx+(i-1)*w/2,99,425+(i-1)*w/2,250,'#c47c00',4))+
   line(425-w/2,249,425+w/2,249,red,7)+
   text(425,301,'照らす幅',red)+text(124,299,k>=5?(round(a*1800/PI)/10)+' 度':'水平な地面')
 },
 quake(k,p){
  return text(320,38,'１つの地震　｜　震度の観測例')+
    rep(3,i=>dot(251,174,126*p*(i+1)/3,'none',blue,2))+
    dot(251,174,11,red)+text(251,201,'震源',red)+dot(365,174,11,ink)+dot(403,174,11,ink)+
    line(365,174,416,95,gray)+line(403,174,441,248,gray)+
    text(485,86,'Ａ　30 km')+text(511,128,'震度３',green)+text(507,260,'Ｂ　40 km')+text(521,300,'震度４',red)
 },
 scope(k,p){
  const r=119,x=314,y=170,z=1+1.5*p
  return dot(x,y,r,white,ink,4)+
   '<clipPath id="r-scope-window"><circle cx="'+x+'" cy="'+y+'" r="'+r+'"/></clipPath><g clip-path="url(#r-scope-window)">'+
   rep(49,i=>{const a=(i%7-3)*38*z,b=(Math.floor(i/7)-3)*38*z;return Math.hypot(a,b)<=r+12*z?dot(x+a,y+b,12*z,i===24?red:sky):''})+'</g>'+
   text(103,139,'対物')+text(103,197,(4*z).toFixed(1)+' 倍',blue,29)+
   text(524,139,'実際の幅')+text(524,197,k>=5?(5/z).toFixed(1)+' mm':'？',green,27)+text(320,327,'同じ位置を拡大')
 },
 nerve(k,p,t){
  return text(320,41,'見て、選んで、押す')+
   circuit([[114,125,'目'],[513,125,'脳',green,mint],[513,263,'指の筋肉',red,rose]],[[0,1,blue],[1,2,red]],t)+
   text(316,107,'感覚神経',blue)+text(428,205,'運動神経',red)+
   rep(3,i=>dot(60+i*55,232,19,i===1?blue:gray))+text(114,290,k>=3?'青だけ押す':'光の合図')
 },
 pressure(k,p){
  return text(320,39,'同じ力を分ける')+rep(2,j=>{
   const x=165+308*j,w=85*(j+1)
   return box(x-w/2,268-151/(j+1),w,151/(j+1),fog)+line(x-122,268,x+122,268,gray,4)+
    rep((j+1)*3,i=>{
      const a=x-w/2+14+i*28
      return arrow(a,93+49*j,a,93+49*j+95*p/(j+1),red)
    })+text(x,246,j?'12 cm²':'６cm²')+
    text(x,315,k>=5?(j?'１cm² に10g重':'１cm² に20g重'):'120 g重')
  })
 },
 track(k,p,t){
  const u=clamp(t*.98)
  return text(320,37,'高さをそろえて比べる')+
   rep(2,i=>{
    const w=i?214:342,h=75,y=78+i*132,x=64
    const v=clamp(u*(i?1.54:1))**2
    return path('M64 '+y+' l'+w+' '+h+' H594',ink,4)+
     rep(i?4:6,j=>dot(x+w*(j*(i?1.54:1)/5)**2,y+h*(j*(i?1.54:1)/5)**2,5,blue))+
     group(box(-21,-25,42,18,green)+dot(-13,-5,5,ink)+dot(13,-5,5,ink),x+w*v,y+h*v,v===1?0:Math.atan2(h,w)*360/T)+
     text(516,y+37,i?'急な坂':'緩い坂')
   })
 },
 series(k,p,t){
  const two=k===2||k>=6,off=k===3||k===4||k===5
  const lamp=(x,y,on)=>dot(x,y,23,on?gold:white,ink,3)+line(x-15,y-15,x+15,y+15)+line(x-15,y+15,x+15,y-15)
  return text(320,36,k===3?'片方を外すと？':two?'並列':'直列')+
   path('M291 288H96V105H544V288H345',ink,4)+line(291,251,291,324,ink,6)+line(345,269,345,307,ink,8)+
   text(252,315,'＋')+text(387,315,'−')+
   (two?line(96,186,544,186,ink,4)+lamp(319,105,true)+lamp(319,186,true)+flow(123,186,259,186,t,blue)+flow(123,105,259,105,t,blue):
   lamp(206,105,!off)+(off?box(391,75,63,61,snow,0)+dot(390,105,7,ink)+dot(454,105,7,ink):lamp(421,105,true)+flow(250,105,369,105,t,blue)))+
   (!off?flow(96,260,96,200,t,blue)+flow(544,200,544,260,t,blue):'')
 },


 wave(k,p,t){
  const u=k<3?p:k<5?p*.5:p
  return text(320,40,'震源から 60 km の模型')+
   line(80,72,80,248,gray,3)+line(560,72,560,248,gray,3)+
   rep(2,i=>{
    const y=111+94*i,d=480*Math.min(1,u*(i?1:2)),c=i?red:blue
    return text(40,y+8,i?'Ｓ':'Ｐ',c)+line(80,y,560,y,fog,11)+line(80,y,80+d,y,c,8)+dot(80+d,y,12,c)
   })+text(80,288,'震源')+text(559,288,'観測点')+text(320,300,round(20*u)+' 秒後',ink,30)
 },
 river(k,p){
  return text(320,38,'同じ流れで運ばれる粒の模型')+box(24,69,592,208,fog)+
   arrow(71,102,557,102,blue)+line(25,277,615,277,gray,6)+
   rep(3,i=>{
    const u=Math.min((i+1)/3,p),x=63+470*u,y=131+(146-[18,11,5][i])*u*3/(i+1)
    return dot(x,y,[18,11,5][i],ink)+text(63+470*(i+1)/3,319,['れき','砂','泥'][i])
   })
 },
 layers(k,p){
  const z=k<3?p:k===3?0:p
  return text(320,35,'地表の高さが違う２地点')+
   rep(2,i=>{
    const x=i?446:62,y=i?137:73,h=i?32:80
    return box(x,y,137,279-y,'#eedfcf',0)+box(x,y+h,137,22,gray,0)+
     text(x+69,y-13,i?'Ｂ 60 m':'Ａ 80 m',ink,22)+text(x+69,y+h-6,i?'10 m':'25 m',ink,22)
   })+
   line(199,153,199+247*z,153+16*z,blue,4,'6 6')+
   text(316,229,'同じ灰',blue)+line(30,279,608,279,ink)+text(320,317,'共通の高さを基準に')
 },
 rocks(k,p){
  return text(320,38,'冷え方と結晶の大きさ')+
   rep(2,i=>{
    const x=37+i*305
    return box(x,64,253,194,fog)+rep(i?80:20,j=>{
     const n=i?10:5,w=i?24:48,r=(i?7:19)*(.25+.75*p)
     return group(box(-r,-r,2*r,2*r,[gray,'#a8bed4',white][j%3],1),x+7+w/2+w*(j%n),68+w/2+w*Math.floor(j/n),13*j%65)
    })+(i?rep(3,j=>group(box(-19,-17,38,34,ink),x+50+70*j,111+45*j,23*j)): '')+
    text(x+126,298,i?'細かな部分と斑晶':'大きさが近い')
   })
 },
 control(k,p){
  return text(320,40,'変えた条件を見つけよう')+text(233,94,'温度')+text(447,94,'光')+
   rep(k===3?2:3,i=>{
    const y=138+70*i
    return text(72,y+7,'ＡＢＣ'[i])+plate(233,y,i?'10 ℃':'20 ℃',ink,i?fog:rose)+
     plate(447,y,i===1?'暗い':i===2&&k<=2?'？':'明るい',ink,i===1?'#d7dfef':'#feefbf')
   })+arrow(574,141,574,141+(k===3?70:140)*p,green)
 },
 vessel(k,p){
  return text(320,39,'同じ体積を足す　｜　断面の模型')+
   rep(2,i=>{
    const x=i?325:103,w=i?260:52,h=i?23:115
    return beaker(x,269,w,199,50+h*p)+line(x-20,219,x+w+20,219,green,3,'6 5')+
      arrow(x+w+18,219,x+w+18,219-h*p,blue)+text(x+w/2,312,i?'底面積 20 cm²':'底面積 ４cm²',ink,22)
   })
 },
 graph(k,p){return graph([[0,0],[2,6],[5,12]],p,'時間（分）','水深 cm',blue)},
 error(k,p){
  const u=k<2||k===3?0:p
  return text(320,39,'共通のずれを取り除く')+
   rep(3,i=>{
    const y=107+68*i
    return text(73,y+9,i+1+' 回')+line(128,y,550,y,gray,2)+rep(6,j=>line(148+74*j,y-8,148+74*j,y+8,gray,2))+
     dot(148+74*([3,5,4][i]-3*u),y,13,blue)
   })+rep(6,i=>text(148+74*i,299,i+60,ink,22))+text(586,299,'g')
 },
 shadow(k,p,t){
  if(k===2){
   const x=233+96*p
   return line(31,268,598,268,gray,5)+line(370,268,370,137,ink,9)+
    sun(x,54)+line(x,54,370+(370-x)*131/83,268,gold,4)+line(370,268,370+(370-x)*131/83,268,gray,12)+text(313,318,'横から見た影の長さ')
  }
  const a=(-PI*.25+.75*PI*p),x=cos(a),y=sin(a)
  return text(320,29,'北')+text(320,331,'南')+text(125,178,'西')+text(516,178,'東')+
   dot(320,171,125,'none',gray)+line(320,171,320-103*x,171-103*y,ink,9)+dot(320,171,11,blue)+
   sun(320+95*x,171+95*y,12)+arrow(320+76*x,171+76*y,320+20*x,171+20*y,gold)
 },
 stars(k,p){
  const a=PI*(k<3?p*.8:p*20/180),x=207+110*cos(a),y=171-110*sin(a)
  return dot(207,171,139,deep)+dot(207,171,6,white)+text(207,205,'北極星',white,21)+dot(x,y,12,gold)+
    path('M317 171A110 110 0 0 0 '+x+' '+y,'#b4ddff',3,'none','4 6')+
    text(479,98,'北の空')+text(479,170,'反時計回り',blue)+text(479,240,k>=5?'20日で約20°':'１日 約１°')
 },
 venus(k,p){
  const a=PI*2*p,x=266+99*cos(a),y=171-99*sin(a)
  return dot(266,171,150,'none','#b7c9de')+dot(266,171,99,'none',gray)+sun(266,171)+
   line(416,171,266,171,gold)+line(416,171,x,y,green,4)+dot(x,y,11,green)+dot(416,171,16,blue)+
   arrow(443,171,599,171,red)+text(512,133,'反対方向',red)+text(419,222,'地球',blue)+text(100,72,'金星',green)
 },
 humidity(k,p){
  const u=k===0||k===2||k>=5?p:0,n=20-11*u
  return text(319,42,'空気 １m³ の中')+box(103,71,187,220,fog,0)+box(103,291-Math.min(12,n)*11,187,Math.min(12,n)*11,blue,0)+
    line(78,291-n*11,315,291-n*11,red,4,'6 6')+text(460,101,'限度 '+round(n)+' g',red)+text(466,178,'水蒸気 '+round(Math.min(12,n))+' g',blue)+
    rep(Math.max(0,round(12-n)),i=>dot(411+i*40,231,11,sky))+text(452,291,'水滴')
 },
 front(k,p,t){
  const x=173+250*p
  return text(320,45,'寒冷前線の断面')+box(25,101,590,177,rose,0)+
   path('M25 101 H'+(x-128)+' L'+x+' 278 H25Z','none',0,fog)+
   flow(x+30,258,x-84,86,t,red)+flow(49,250,x-41,250,t,blue)+text(98,223,'寒気',blue)+text(526,229,'暖気',red)+line(25,279,615,279,ink,4)+
   rep(5,i=>dot(x-87+23*i,94-21*sin(i),24,'#c8d8e7'))+text(320,322,'地表')
 },
 breeze(k,p,t){
  const night=k===2
  return box(39,241,280,49,'#c1e5fc')+box(319,220,282,70,'#e6d0b8')+
    text(163,276,'海',blue)+text(463,276,'陸',green)+text(320,38,night?'夜':'昼')+
    (night?flow(189,205,189,75,t,red)+flow(457,190,229,190,t,blue):flow(451,186,451,76,t,red)+flow(179,192,407,192,t,blue))+
    text(320,133,night?'陸風':'海風')+text(320,325,'海と陸を横から見る',gray,20)
 },
 storm(k,p,t){
  return text(320,30,'北')+text(320,332,'南')+text(126,175,'西')+text(520,175,'東')+
    rep(3,i=>dot(320,169,57+34*i,'none',gray,2))+text(320,179,'低',blue,32)+
    rep(6,i=>{
     const a=i*T/6+t*2.2,r=127-39*t
     return group(arrow(0,0,-6,-26,blue),320+r*cos(a),169-r*sin(a),-a*360/T)
    })+dot(445,169,9,red)+(k>=4?arrow(445,195,445,133,red):'')
 },
 branch(k,p,t){
  return text(320,29,'回路の一部　｜　電流の向き')+
   flow(20,166,170,166,t,ink,5,7)+flow(470,166,621,166,t,ink,5,7)+
   rep(2,i=>{
    const y=i?252:93,c=i?green:blue
    return line(170,166,170,y,c,5)+flow(170,y,470,y,t,c,5,i?5:2)+line(470,166,470,y,c,5)+
     text(320,y+(i?47: -16),i?k>=5?'0.5 A':'？':'0.2 A',c)
   })+dot(170,166,9,ink)+dot(470,166,9,ink)+text(83,143,'0.7 A')+text(555,143,k>=5?'0.7 A':'？')+text(320,173,'分岐と合流',gray)
 },
 coil(k,p,t) {
  if(k>=3)return text(320,48,'巻き数 と 電流')+
   rep(3,i=>text(79,113+83*i,'ＡＢＣ'[i])+text(218,113+83*i,(i?100:50)+' 巻',blue)+text(433,113+83*i,(i===1?'0.2':'0.3')+' A',green))+
   (k>3?group(line(161,177,161,274,blue,5)+line(503,98,503,270,green,5)+dot(503,98,7,green)+dot(503,270,7,green),0,0,0,p):'')
  const n=5+round(p*5)
  return box(91,135,458,72,gray)+rep(n,i=>path('M'+(172+i*32)+' 214 q-33 -130 20 -87',gold,9))+text(320,77,'同じ向きに巻く')+
   text(320,277,n+' 巻',blue,30)
 },
 dynamo(k,p){
  const u=k===0?p:k===1?p:k===2?1:k<=4?0:k===5?clamp(p*3)-clamp(3*p-2):1-p
  const x=40+145*u, a=(k===5?(p<1/3?sin(PI*p*3):p>2/3?-sin(PI*p*3):0):k===1?sin(PI*p):0)
  return text(320,41,'コイルを通る磁石の働き')+
   box(x,122,72,60,blue)+box(x+72,122,72,60,red)+text(x+36,161,'Ｓ',white)+text(x+108,161,'Ｎ',white)+
   rep(8,i=>path('M'+(370+i*21)+' 212q-36 -112 0 -123q11 1 15 13',green,6))+
   group(arrow(0,0,0,-63,red),318,316,a*48)+text(318,242,'０')+text(474,290,'計器の針')
 },
 mirror(k,p){
  const d=224*Math.tan(25*PI/180)
  return line(39,231,601,231,ink,9)+line(320,43,320,254,gray,3,'8 7')+
   arrow(96,231-d,320,231,blue)+text(126,211,'25°',blue,27)+text(320,304,'鏡の面')+text(320,29,'法線')+
   (k===0||k===1||k===3?'':arrow(320,231,320+224*p,231-d*p,red))+
   (k>=5?text(417,131,'65°',red,27):'')
 },
 bend(k,p) {
  const x=334,y=169,sx=267,sy=295
  return box(28,y,584,152,'#c6eafa')+line(28,y,612,y,sky)+line(x,40,x,324,gray,3,'5 7')+text(123,63,'空気')+text(112,237,'水')+
    dot(sx,sy,13,gray)+arrow(sx,sy,x,y,blue)+arrow(x,y,x+147*p,y-132*p,blue)+text(536,49,'目')+
    (k===2||k>=5?line(x,y,sx,y+60,red,3,'5 5')+dot(sx,229,7,red)+text(242,201,'見かけ',red,21):'')
 },
 lens(k,p) {
  return line(31,179,607,179,gray,3)+path('M382 60Q426 179 382 275Q338 179 382 60Z',blue,2,'#cfedfc')+
    dot(294,179,6,red)+dot(470,179,6,red)+text(470,150,'焦点',red,21)+
    arrow(118,179,118,113,green,7)+line(118,113,118+396*p,113+99*p,blue,4)+
    line(118,113,382,113,red,4)+line(382,113,382+132*p,113+99*p,red,4)+
    (p>.95?arrow(514,179,514,212,green,7):'')+
    text(118,81,'物体')+text(250,257,'24 cm')+text(452,257,'12 cm')+
    text(323,324,k>=5?'高さ ６cm → ３cm':'中心を通る光は直進',blue,22)
 },
 sound(k,p) {
  if(k<3)return text(320,43,'同じ時間の振動')+rep(2,i=>{
   const y=118+i*122
   return line(61,y,579,y,gray,2)+path('M61 '+y+rep(round(p*240),j=>'L'+(61+517*j/240)+' '+(y-39*sin(j*PI*(1+i)/30))),i?red:blue,4)
  })+text(320,324,'時間 →')
  return box(532,44,24,262,gray)+text(575,178,'壁')+
   rep(2,i=>{
    const x=87+138*i,y=88+i*149
    return arrow(x,y,530,y,blue)+arrow(530,y+40,530-(530-x)*p,y+40,red)+dot(x,y+19,16,ink)
   })+line(87,166,225,166,green,5)+text(156,201,'34 m',green)
 },
 oxide(k,p,t){
  return text(320,45,'量る範囲を変える')+box(49,76,542,204,white,15)+
    rep(4,i=>box(119+70*i,172,68,66,gray,3))+box(471-72*p,91+81*p,68,66,red,3)+
    text(248,154,'金属 ４g')+text(495-57*p,76+81*p,k>=5?'酸素 １g':'酸素',red,22)+
    line(114,247,397+72*p,247,ink)+text(320,314,k<3?'物質の量を色の面積で表す':k===6?'出入りなし':'完全に反応すると５g')
 },
 stop(k,p){
  return graph([[0,0],[1,.4],[2,.8],[3,.8]],k===1?p*2/3:p,'金属 g','増加 g')+(k===5?text(439,168,'ここから余る',red)+arrow(377,132,396,95,red):'')
 },
 gas(k,p,t){
  return text(320,47,'燃焼と気体　｜　物質の道すじ')+
    circuit([[105,132,'ろう'],[105,261,'酸素'],[320,197,'燃焼',red,rose],[535,132,'水'],[535,261,'二酸化炭素']],[[0,2],[1,2],[2,3,red],[2,4,red]],t)
 },
 lever(k,p){
  const u=k===5?p:k===6?1:0, angle=k===5?6*ramp(p,.7,1):k===6?6:0
  const a=-30*(6+u),b=30*(4+u)
  return text(320,46,'同じ重さのおもり　｜　１目盛り１cm')+
    path('M320 144L282 210H358Z',ink,4,fog)+
    group(line(-248,0,248,0,ink,9)+rep(17,i=>line(30*(i-8),-8,30*(i-8),8,ink,2))+
      group(arrow(0,0,0,58,blue)+rep(2,i=>dot(-19+38*i,77,18,blue)),a,0,-angle)+
      group(arrow(0,0,0,87,red)+rep(3,i=>dot(-38+38*i,106,18,red)),b,0,-angle)+
      text(a,-25,k===5&&p<.98?'':round(6+u)+' cm',blue)+text(b,-25,k===5&&p<.98?'':k<=4?'？':round(4+u)+' cm',red),320,144,angle)+
    text(320,321,k>=5&&u>.9?'２×７　＜　３×５':'左２個　　　右３個',ink,27)
 },
 pulley(k,p){
  const u=k===3?0:p,y=212-65*u
  return line(88,52,175,52,ink,10)+dot(200,y,49,fog,blue,6)+
   path('M148 52 V'+y+'a52 52 0 0 0 104 0V'+(141-130*u),green,5)+
   line(200,y,200,y+55,gray,6)+box(146,y+55,108,48,blue)+text(200,y+87,'荷物',white)+
   arrow(119,y,119,y-72,red)+arrow(279,y,279,y-72,red)+
   text(464,96,'動くひもは２本',green)+text(463,176,k===5?'上がる 12 cm':'短くなる分は？')+
   text(461,243,k===5?'引く 24 cm':'',red)
 },
 spring(k,p) {
  p=round(4*p)/4
  return text(320,40,'全長 ＝ 自然の長さ ＋ 伸び')+
    rep(2,i=>{
     const h=170+40*p*i, x=128+247*i
     return line(x-57,69,x+57,69,gray,7)+path('M'+x+' 69'+rep(16,j=>'L'+(x+(j%2?17:-17))+' '+(69+h*(j+1)/16)),blue,4)+
      box(x-40,69+h,80,43,gray)+text(x,69+h+29,round(30+i*20*p)+' g',white,22)+
      text(x+98,162,round(h/10)+' cm')+
      (k>=5?line(x-41,69,x-41,179,green,6)+line(x-41,179,x-41,69+h,red,6):'')
    })
 },
 wheel(k,p) {
  const a=1.5*PI*p,r=111
  const arc=h=>'M'+(207+h)+' 178A'+h+' '+h+' 0 '+(a>PI?1:0)+' 1 '+(207+h*cos(a))+' '+(178+h*sin(a))
  return dot(207,178,r,white,gray,4)+dot(207,178,r/3,fog,gray,3)+
   path(arc(r),blue,8)+path(arc(r/3),red,8)+line(207,178,207+r*cos(a),178+r*sin(a),ink,5)+dot(207,178,7,ink)+
   text(471,92,'半径 15 cm',blue)+text(471,152,'半径 ５cm',red)+
   line(395,221,395+175*p,221,blue,8)+line(395,261,395+175*p/3,261,red,8)+text(482,308,'動いた距離')
 },
 pend(k,p,t) {
  const u=k===3?p*.5:k===4?.5+p*.5:p,a=.49*sin(T*u)
  return text(320,36,'１往復の模型　｜　振れ幅は強調')+
   path('M211 257Q320 313 429 257',gray,2,'none','5 6')+
   group(line(0,0,0,225,ink,4)+dot(0,225,23,blue),320,58,-a*360/T)+dot(320,58,7,ink)+
   text(111,170,'左端')+text(529,170,'右端')+
   arrow(320,169,320+86*cos(T*u),169,red)+text(320,331,'最下点')
 },
 float(k,p,t){
  const y=k<3?108+38*p:138
  return beaker(65,300,324,224,205)+line(231,28,231,y,gray)+box(177,y,108,76,'#8ba4bc')+
    (k<3?rep(3,i=>arrow(194+37*i,y-35,194+37*i,y,red)+arrow(194+37*i,y+148,194+37*i,y+76,blue))+
     text(508,109,'上から押す',red)+text(508,258,'下から押す',blue)+text(500,181,'水圧',ink,28):
     arrow(227,186,227,276,red)+arrow(199,170,199,110,blue)+arrow(249,168,249,138,green)+
     text(503,82,'糸の力',green)+text(506,125,k>=5?'30 g重':'？',green,27)+
     text(506,192,k>=4?'浮力 60 g重':'浮力は？',blue)+text(506,278,'重さ 90 g重',red))
 },
 phase(k,p){
  const u=k===0?0:k===1||k===3?p:1
  return text(320,41,'変化を粒で見る　｜　模式図')+
   beaker(48,284,312,185,153)+rep(28,i=>{
    const row=Math.floor(i/7),col=i%7,g=clamp(u*4-3+row)
    return dot(85+39*col+12*sin(i*7+p*9)*g,151+37*row+9*cos(i*6.4+p*12)*g,11,g>.6?blue:gray)
   })+text(501,119,'温度',gray)+text(501,187,k===2?round(p*10)+' ℃':'０ ℃',red,40)+
   text(501,261,u===1?'すべて水':'氷と水')+text(205,322,'粒の数は同じ',blue)
 },
 heat(k,p,t){
  if(k===2||k>=3)return text(320,41,'金属を伝わる熱')+rep(8,i=>box(267,69+29*i,106,28,i<=p*7?red:gray,2))+arrow(412,80,412,80+211*p,red)+text(166,87,'温かい',red)+text(166,284,'冷たい',blue)
  return text(320,44,'下から温める場合')+beaker(130,286,380,218,188)+box(161,291,117,14,red)+
    flow(209,255,209,132,t,red)+flow(227,124,420,124,t,red)+flow(432,132,432,258,t,blue)+flow(418,264,225,264,t,blue)+text(320,201,'対流')
 },
 density(k,p) {
  return text(320,50,'同じ体積の水と比較')+
    bars([['Ａ',64,green],['Ａと同じ体積の水',80,blue],['Ｂ',36,red],['Ｂと同じ体積の水',30,blue]],p,'g')
 },
 salt(k,p){
  const limit=k===0||k===1?30:k===2||k===5?30-18*p:k===6?12:30
  const level=Math.min(24,limit)
  return text(320,36,'水 60 g　｜　物質 24 g')+
    box(90,72,238,210,fog,0)+box(90,282-level*7,238,level*7,blue,0)+
    line(62,282-limit*7,357,282-limit*7,red,4,'9 6')+text(206,320,'溶けている量',blue)+
    text(483,86,'限度 '+round(limit)+' g',red)+text(483,163,'溶けた分 '+round(level)+' g',blue)+
    rep(round(24-level),i=>box(424+28*(i%6),263-28*Math.floor(i/6),21,21,gold,3))+text(495,320,'結晶')
 },
 filter(k,p){
  return text(320,42,'ろ紙で分ける　｜　模式図')+
   box(158,199,310,100,'#cdebfc')+line(120,174,506,174,gray,8,'12 6')+
   rep(8,i=>dot(166+40*i,154-5*abs(3-i),17,'#ab7944'))+
   rep(15,i=>dot(174+58*(i%5),95+14*Math.floor(i/5)+(i%4?150:24)*p,6,blue))+
   text(558,182,'ろ紙')+text(69,133,'砂')+text(547,266,'食塩',blue)+text(318,326,'一部が砂に残る')
 },
 acid(k,p) {
  const u=k>=5?1:p
  return text(320,41,'打ち消す量　｜　模型')+
   rep(10,i=>dot(95+50*i,111+(i<8?41*u:0),18,i<8&&u>.9?mint:red))+
   rep(8,i=>dot(95+50*i,223-38*u,18,u>.9?mint:blue))+
   text(324,84,'酸の分',red)+text(320,271,'アルカリの分',blue)+
   text(320,314,k>=5?'酸の分が残る':'１組ずつ対応',green)
 },
 web(k,p,t) {
  const u=k>=5?(k===5?p:1):0
  return text(320,44,'養分が進む向き')+rep(4,i=>{
    const x=85+156*i
    return dot(x,162,56+([0,11,-18,0][i]*u),[mint,fog,rose,'#e7deff'][i])+text(x,171,['草','バッタ','カエル','ヘビ'][i])+
     (i<3?flow(x+49,162,x+107,162,t,green,4,1):'')
   })+(k>=5?text(314,273,'バッタが食べられる機会が減る',green):'')
 },
 winter(k,p,t){
  const a=k<=2?p:k===3?.71:.7+.3*p
  return text(320,45,'モンシロチョウの成長')+
    line(80,170,556,170,gray,4)+rep(4,i=>{
     const x=80+i*158
     return dot(x,170,51,i===2?mint:fog)+text(x,179,['卵','幼虫','さなぎ','成虫'][i])+
      (i===2?text(x,270,'冬越し',green):'')
    })+dot(80+474*a,94,12,green)
 },
 cycle(k,p,t){
  return circuit([[320,117,'植物',green,mint],[533,206,'動物'],[320,281,'分解者'],[108,206,'無機養分']],[[0,1],[1,2],[2,3],[3,0]],t)+
   sun(130,50,19)+(k===3||k===4?text(235,57,'？',red,33):flow(174,52,272,88,t,'#bd7200'))+
   flow(533,171,533,89,t,red)+text(533,65,'熱',red)
 },
 insect(k,p,t){
  return text(320,38,'昆虫の体　｜　上から')+
   rep(3,i=>rep(2,j=>{
    const x=297+62*(i-1),s=j?1:-1
    return path('M297 163 L'+x+' '+(163+48*s)+' l'+(i-1)*38+' '+(42*s),green,7,'none')+
     dot(x,163+48*s,6,green)
   }))+rep(3,i=>dot(177+122*i,163,59,i===1?mint:fog))+dot(526,163,49,fog)+box(423,116,100,94,fog)+
   text(177,171,'頭')+text(299,171,'胸',green)+text(453,171,'腹')+text(316,313,k>=5?'３対 ＝ ６本':'左右を１組に',green)+
   rep(3,i=>rep(2,j=>dot(297+100*(i-1),163+(j?1:-1)*90,9,round(p*2)===i?gold:green)))
 },
 heart(k,p,t) {
  return circuit([[129,169,'右心室',blue],[320,51,'肺',green,mint],[510,169,'心臓の左',red,rose],[320,286,'全身']],[[0,1,blue],[1,2,red],[2,3,red],[3,0,blue]],t)+
   text(101,63,k>=3?'肺動脈':'酸素が少',blue,22)+text(532,63,k>=3?'肺静脈':'酸素が多',red,22)+text(320,180,'心臓',ink,27)
 },
 food(k,p,t) {
  const u=k===3?0:p
  return text(320,43,k<2?'でんぷんのつながり':'かたまりを分ける模型')+(k<2?
   rep(9,i=>dot(112+52*i,160+sin(i*2)*65*u,24,blue))+text(320,298,'小さく分解する',blue):
   rep(4,i=>box(240+i%2*80+(i%2?45:-45)*u,90+Math.floor(i/2)*80+(i<2?-29:29)*u,80,80,gold,2))+
   rep(2,i=>rep(2,j=>line(320+(i?45:-45)*u,90+j*80+(j?29:-29)*u,320+(i?45:-45)*u,170+j*80+(j?29:-29)*u,red,4)+line(240+i*80+(i?45:-45)*u,170+(j?29:-29)*u,320+i*80+(i?45:-45)*u,170+(j?29:-29)*u,red,4)))+text(320,325,'新たに外に出る面',red))
 },
 kidney(k,p,t){
  return text(320,37,'腎臓の中の水の流れ')+plate(113,122,'血液')+plate(528,122,'血液')+flow(189,122,450,122,t,red)+
   flow(222,122,222,240,t,blue)+flow(222,240,455,240,t,blue)+plate(531,240,'尿',green,mint)+
   flow(364,240,364,122,t,green)+text(131,209,'こし出す')+text(439,197,'戻す',green)+text(320,313,'矢印は経路を示す。量の比ではない。',gray,21)
 },
 baby(k,p,t){
  return box(27,79,259,224,rose,24)+box(354,79,259,224,fog,24)+box(288,75,64,233,mint,8)+
    text(151,48,'母体の血液')+text(320,48,'胎盤',green)+text(483,48,'胎児の血液')+
    flow(116,152,520,152,t,red)+flow(520,257,116,257,t,blue)+text(151,130,'酸素・養分',red)+text(490,233,'二酸化炭素',blue)
 },
 leaf(k,p,t){
  const u=k===0||k===2?p:k>4?1:0
  return text(320,40,k<=2?'光を受ける葉':'光をさえぎって比べる')+sun(518,110)+
   rep(3,i=>arrow(470,97+i*28,364,121+i*28,gold))+
   path('M288 62Q86 141 288 282Q490 141 288 62Z',green,3,'#7dd5ae')+
   line(288,72,288,315,green,6)+rep(4,i=>rep(2,j=>line(288,143+i*34,288+(j?1:-1)*[44,75,68,39][i],107+i*34,green,3)))+
   (k>=3&&k<5?box(183,68,104,206,gray):'')+
   (k===1?flow(66,172,187,172,t,blue)+text(102,145,'二酸化炭素',blue,20)+flow(320,286,320,230,t,blue)+text(351,300,'水',blue):
    group(rep(k<3?36:18,i=>dot(i<18?319+29*(i%2):257-29*(i%2),117+12*i%103,5,'#4e3294')),0,0,0,u)+text(488,297,k>=5||k===2?'青紫＝でんぷん':'',ink,21))+
   (k>=3?text(94,189,k<5?'おおう':'暗い側',gray):'')
 },
 seed(k,p){
  const u=k===0?0:k<3?p:k>4?1:0
  return text(320,40,'インゲンマメ　｜　発芽の模型')+rep(2,i=>{
   const x=160+317*i,g=i?0:u
   return box(x-135,198,270,75,i?'#e9d6bf':'#b6dff7')+dot(x,189-g*54,24,'#a96d39')+
    path('M'+x+' '+(190-g*54)+'q-22 38 5 '+g*122,green,6)+
    group(leaf(0,0,-10),x,189-g*54,0,g*.95)+text(x,311,i?'乾いた紙':'湿った紙')+
    (k>=3&&k<=4&&!i?sun(66,99):'')
  })
 },
 breath(k,p,t){
  return text(320,45,'酸素の出入り　｜　１時間')+leaf(272,201)+
    flow(99,188,251,188,t,red)+text(171,152,'呼吸で消費',red)+
    (k!==2?flow(375,188,537,188,t,blue)+text(469,152,'光合成で発生',blue)+sun(317,91):'')+
    text(320,281,k<3?'':k<5?'暗所 −２　　明所 ＋６':'８ − ２ ＝ ６ mL',green,30)
 },
 water(k,p,t){
  if(k>=3)return text(320,42,'枝全体の減少量')+bars([['そのまま',10,blue],['裏をふさぐ',4,green,10],['両面をふさぐ',1,red,4]],k===3||k===5?p:1,'g')
  return text(320,39,'水はどこへ？')+beaker(140,289,198,134,88-23*p)+path('M239 262V128L285 100',green,12)+leaf(269,111,20)+flow(239,258,239,123,t,blue)+
   rep(3,i=>flow(353+i*13,107+i*18,402+i*28,75+i*16,t,sky,3,1))+text(534,106,'蒸散',green)+
   (k===2?box(137,150,204,14,ink)+text(443,185,'水面をおおう'):flow(179,214,179,112,t,sky,3,1))
 },
 flower(k,p){
  const u=k===2||k===5?p:k>2?1:0,w=45+u*43
  return text(320,36,'ヘチマの雌花　｜　断面の模型')+
   rep(5,i=>group(path('M0 0Q-46 -64 0 -55Q41 -60 0 0Z',gold,1,gold),293,114,i*58-116))+
   line(293,101,293,209,green,12)+box(293-w,147,w*2,142,mint,40)+
   rep(6,i=>dot(293+(i%2?1:-1)*w*.39,175+Math.floor(i/2)*41,8+7*u,green))+
   dot(k<2?470-177*p:293,k<2?89+12*p:101,8,red)+text(501,74,'花粉',red)+
   line(134,200,293-w,200,gray)+text(101,180,u>.8?'果実':'子房')+line(293+w*.39,216,478,216,gray)+text(529,224,u>.8?'種子':'胚珠')
 },
 moon(k,p,t) {
  // Sun to the right, seen from north. A projected half sphere has an elliptical terminator.
  if(k===8){
   return text(320,40,'真横から見た模型　｜　満月のころ')+path('M430 150L32 161V207L430 218Z','none',0,'#c9d7eb')+text(135,193,'地球の影',ink)+dot(430,184,34,blue)+line(84,76,430,184,gray,2,'6 7')+dot(84+55*p,76+55*p*108/346,19,gold)+rep(3,i=>arrow(621,149+35*i,488,149+35*i,gold))+text(430,261,'地球')+text(546,109,'太陽光')+text(321,315,'上下のずれを強調',gray,22)
  }
  if(k===3||k===4||k===5) {
   const r=k===5?p:0, x=320+242*sin(r*PI/2),y=242-149*cos(r*PI/2)
   return text(320,38,'日本から南を向く　｜　模式図')+
   path('M78 242A242 149 0 0 1 562 242',gray,3,'none','8 8')+line(42,242,598,242,ink,3)+
   text(77,297,'東')+text(320,297,'南')+text(562,297,'西')+
   (k===5?'':dot(562,242,18,gold)+text(562,208,'夕日',red))+
   group(dot(0,0,25,deep)+path('M0 -25a25 25 0 0 1 0 50Z','none',0,gold),x,y,r*90)+
   text(320,211,k===5?'約 '+round(r*6)+' 時間後':'夕方の半月',blue)
  }
  const a=PI*({0:.45,1:.45*(1-p),2:p*.5,6:1.5+.5*p,7:.5+p*.5,9:1+.5*p,10:1.5}[k]??0)
  const x=188+104*cos(a),y=171-104*sin(a),left=a>PI,rx=abs(62*cos(a))
  const phase=group(dot(0,0,62,'#374e70')+path('M0 -62 A62 62 0 0 1 0 62 A'+rx+' 62 0 0 '+(cos(a)>0?0:1)+' 0 -62Z','none',0,'#ffdb71'),493,166,left?180:0)
  return box(5,4,630,332,deep,15)+text(184,33,'北極の上空',white,22)+text(496,33,'地球から',white,22)+
   dot(188,171,104,'none','#819ac0',2)+rep(4,j=>arrow(385,102+j*42,324,102+j*42,gold,3))+text(357,75,'太陽光',gold,21)+
   line(188,171,x,y,'#76d6ff',3,'5 5')+dot(188,171,29,blue)+path('M188 142a29 29 0 0 1 0 58Z','none',0,'#3ca8d9')+text(188,174,'地球',white,20)+
   dot(x,y,18,'#536d90',white,1)+path('M'+x+' '+(y-18)+'a18 18 0 0 1 0 36Z','none',0,'#ffdb71')+
   (k===9?text(493,187,'？',white,62):phase)+text(493,287,k===9?'どちらが光る？':k===1&&p>.98?'新月':k===2&&p>.98?'上弦':k===7&&p>.98?'満月':k===10?'下弦':'北が上の模型',white,22)
 }
}
export default function draw([key,k],t) {
 return art[key](k,ease(t/.77),t)
}
