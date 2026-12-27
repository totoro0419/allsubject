// M0503. One clock drives writing, diagram transformations, scrubbing, and pause.
const W='#fffdf0',Y='#ffda7e',A='#a2e6d6',P='#ffab98',D='#20473d';
const {path:line,group:G,svg}=chalk;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const txt=(x,y,str,color=W,size=27)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="'+size+'">'+str+'</text>';
const box=(x,y,w,h,c,a=.12,dash=false)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" stroke="'+c+'" stroke-width="2.5" fill="'+c+'" fill-opacity="'+a+'" '+(dash?'stroke-dasharray="7 6"':'')+'/>';
const cue=(start,body,kind='write',length=.72,end='')=>'<g data-at="'+start+'" data-how="'+kind+'" data-span="'+length+'" data-end="'+end+'">'+body+'</g>';
const pop=(t,body,end)=>cue(t,body,'appear',.42,end);
const brace=(x1,x2,y,label,c=W,up=false)=>{
 const d=up?-1:1;
 return line('M'+x1+' '+y+'v'+(10*d)+'H'+x2+'v'+(-10*d),c,2)+txt((x1+x2)/2,y+(up?-23:42),label,c,25);
};
function vmark(x,y1,y2,label,c=W){
 return line('M'+x+' '+y1+'h10V'+y2+'h-10',c,2)+txt(x+47,(y1+y2)/2+9,label,c,25)
}
const arrow=(x,y,l,c=Y)=>line('M'+x+' '+y+'h'+l+'m-12 -9l12 9l-12 9',c,2.8);
const down=(x,y,l,c=Y)=>line('M'+x+' '+y+'v'+l+'m-8 -11l8 11l8-11',c,2.8);
const hatch=(x,y,w,h,c)=>{
 let body='';
 for(let i=12;i<w+h;i+=10){
   body+='M'+(x+Math.max(i-h,0))+' '+(y+Math.min(i,h))+'L'+(x+Math.min(i,w))+' '+(y+Math.max(i-w,0));
 }return line(body,c,2.5,'none',.29)
};
const grid=(x,y,w,h,n,c=W)=>repeat(n-1,i=>line('M'+(x+(i+1)*w/n)+' '+y+'v'+h,c,1.7,'none',.84));
const ticket=(x,y,n,s=1)=>G('translate('+x+' '+y+') scale('+s+')',box(-36,-55,72,110,n===2?A:Y,.1)+line('M-30 -48H30V48H-30Z',n===2?A:Y,1.25)+txt(0,9,n,n===2?A:Y,47)+txt(0,36,'点',n===2?A:Y,19));
const tickets=()=>ticket(115,155,2,1.45)+ticket(258,155,5,1.45)+txt(402,143,'計 10枚',W,28)+txt(402,191,'32点',Y,33)+brace(54,318,253,'それぞれ何枚？');
function intro(){
 return '<div class="bird">'+chalk.animals+'</div><div class="legs">'+
 svg('0 0 560 340',pop(.5,txt(166,306,'2 本',A,30))+pop(1.7,txt(394,306,'4 本',Y,30))+cue(3.5,arrow(235,296,90)))+'</div>'
}
function trade(mode){
 let b=brace(49,489,268,'合わせて 10 枚',W);
 const row=repeat(10,i=>G('translate('+(71+i*44)+' 205)',ticket(0,0,2,.5)));
 if(mode===0)return b+cue(.7,row,'write',1.65)+pop(3.7,txt(270,110,'2 点 × 10 枚 ＝ 20 点',A,34));
 if(mode===1){
   return b+repeat(10,i=>i===9?cue(-2,ticket(467,205,2,.5),'appear',.1,1.85):ticket(71+i*44,205,2,.5))+
   cue(1.97,ticket(467,205,5,.5),'drop',.68)+
   pop(-2,txt(262,98,'20 点',A,40),3.7)+pop(3.82,txt(262,98,'23 点',Y,40))+
   cue(2.8,line('M463 158 Q454 105 362 105 l13 -10 M362 105 l13 9',Y))+pop(3.3,txt(443,86,'＋3',Y,31));
 }
 let block=box(49,186,440,68,A)+grid(49,186,440,68,10,A);
 return b+cue(-2,repeat(10,i=>ticket(71+i*44,205,i===9?5:2,.5)),'appear',.1,1.6)+cue(1.75,block,'grow',.8)+
 pop(2.6,txt(19,229,'2',A))+cue(4.2,box(445,84,44,102,Y)+hatch(445,84,44,102,Y),'grow',.95)+
 pop(5.1,vmark(499,84,254,'5',Y))+pop(6.4,txt(320,131,'3点 増える',Y)+arrow(413,124,24));
}
// Below, one identical strip represents the base quantity in all the columns.
// Keep the variable width ungraduated until the division has been explained.
function area(which,mode){
 const config=[
  [10,4,2,3,'枚','点','20 点','12 点'],
  [15,4,0,6,'問','点','','24 点'],
  [19,8,5,3,'箱','枚','95 枚','24 枚'],
  [5,5,0,12,'組','点','','60 点']
 ][which];
 const [n,k,base,extra,u,v,common,diff]=config;
 const left=33,width=425,r=left+width,extraW=width*k/n,cut=r-extraW;
 const y=268,dy=186/(base+extra),sep=y-dy*base,top=82;
 const eq=mode==='eq',reverse=mode==='reverse',reveal=mode==='solve',known=mode==='check';
 const t=which===3?5.3:4.2;
 let b=brace(left,r,279,which===3?'':n+' '+u);
 if(which===3)b='';
 if(base){
   b+=box(left,sep,width,y-sep,A)+txt(left+width/2,sep+(y-sep)/2+10,common,A,30)+vmark(r+9,sep,y,base+v,A);
 }else if(which===1){
   b+=box(left,top,width,186,W,.015,true)+txt((left+cut)/2,172,'正解の失点は 0',W,23)
 }
 if(mode==='base')return b;
 if(reverse){
   b+=box(cut,top,extraW,sep-top,Y,.08)+txt((cut+r)/2,(top+sep)/2+9,'12 点',Y,26)+
     cue(.5,box(left,top,cut-left,sep-top,P)+hatch(left,top,cut-left,sep-top,P),'grow')+
     pop(2,txt((left+cut)/2,(top+sep)/2+10,'18 点',P,31))+
     vmark(r+9,top,sep,'3点',P)+pop(5.3,brace(left,cut,70,'2点札 6枚',P,true))+cue(5.3,grid(left,top,cut-left,sep-top,6,P),'write',1);
   return b+pop(5.21,box((left+cut)/2-51,(top+sep)/2-20,102,40,D,1)+txt((left+cut)/2,(top+sep)/2+10,'18 点',P,31))
 }
 if(mode==='split'){
   return box(left,sep,cut-left,y-sep,A)+box(cut,top,extraW,y-top,Y)+
    brace(left,cut,279,'(10 − x) 枚',A)+brace(cut,r,279,'x 枚',Y)+
    pop(1,txt((left+cut)/2,(y+sep)/2+9,'2(10 − x)',A,28))+
    pop(2.6,txt((cut+r)/2,185,'5x',Y,34))+vmark(r+9,top,y,'5点',Y)+txt(14,(sep+y)/2+10,'2',A,24);
 }
 let inside=box(cut,top,extraW,sep-top,Y)+hatch(cut,top,extraW,sep-top,Y);
 if(which===1||which===3){
   let split=which===1?top+dy*2:top+dy*5;
   inside=box(cut,split,extraW,sep-split,Y,.17)+box(cut,top,extraW,split-top,P,.17)+
   txt((cut+r)/2,(top+split)/2+9,which===1?'2点':'空欄で5点失う',P,24)+
   txt((cut+r)/2,(sep+split)/2+9,which===1?'4点':'間違いで7点失う',Y,24);
 }else if(!known){
   inside+=pop(mode==='diff'?4.2:-1,box(cut+extraW/2-55,(top+sep)/2-21,110,42,D,1)+txt((cut+r)/2,(top+sep)/2+10,eq?(extra+'x'):diff,Y,29));
 }
 if(mode==='diff')b+=cue(1,inside,'grow',.85);else b+=inside;
 b+=(mode==='diff'?pop(2.2,vmark(r+9,top,sep,extra+v,Y)):vmark(r+9,top,sep,extra+v,Y));
 if(which===1||which===3)b+=pop(eq?6:which===3?2.5:-1,txt(which===3?250:(left+cut)/2,which===3?315:226,eq?extra+'x ＝ '+diff:'失点 '+diff,Y,25));
 if(!known&&!eq){
   b+=pop(mode==='diff'?3:-1,brace(cut,r,71,'？ '+u,Y,true),reveal?t:undefined);
 }
 if(eq)b+=brace(cut,r,71,'x '+u,Y,true);
 if(reveal||known){
   const time=known?-2:t;
   b+=pop(time+.25,brace(cut,r,71,k+' '+u,Y,true));
   
   
   if(!known){
      // Clear the writing before ruling the columns, then give each one a value.
      b+=pop(time-.22,box(cut,top,extraW,sep-top,D,1)+box(cut,top,extraW,sep-top,Y,.14)+
        (which===1||which===3?box(cut,top,extraW,dy*(which===1?2:5),P,.23):hatch(cut,top,extraW,sep-top,Y)));
      const tick=(i,amt,y,c)=>txt(cut+extraW/k*(i+.5),y,String(amt),c,which===2||which===1?19:24);
      b+=cue(time,grid(cut,top,extraW,sep-top,k,Y),'write',1.1);
      b+=repeat(k,i=>pop(time+.32+i*.19,which===1||which===3?
        tick(i,which===1?2:5,top+dy*(which===1?1:2.5)+8,P)+tick(i,which===1?4:7,sep-dy*(which===1?2:3.5)+8,Y):
        tick(i,3,(top+sep)/2+8,Y)));
   }
   if(which===0||which===2)b+=pop(time+1.75,txt((left+cut)/2,top+45,(n-k)+' '+u,A,27));
 }
 return b;
}
function score(which){
 const x=270;
 if(which===0)return txt(116,90,'正解',A)+txt(438,90,'間違い',P)+txt(116,165,'＋4',A,48)+
   cue(1.6,arrow(174,150,57))+pop(2,txt(270,165,'0',W,44))+cue(3.8,arrow(308,150,65,P))+
   pop(4.2,txt(438,165,'−2',P,48))+pop(2.4,txt(200,207,'−4',Y,26))+pop(4.8,txt(340,207,'−2',P,26))+
   cue(6.5,brace(102,455,230,'合わせて 6 点の差',Y));
 return txt(x,66,'15問、すべて正解なら',A)+cue(.65,box(28,106,480,75,A)+grid(28,106,480,75,15,A))+pop(2.8,txt(273,237,'4 点 × 15 問 ＝ 60 点',A,33))+
   pop(5.2,txt(273,293,'実際は 36 点',Y,30));
}
function cookies(){
 const cookie=(x,y)=>G('translate('+x+' '+y+')',line('M0 -17 Q17 -16 17 1 Q15 17 0 17 Q-16 16 -17 0 Q-16 -15 0 -17Z',Y,2.1,Y,.77)+
   repeat(5,i=>'<circle cx="'+[3,-7,8,-3,1][i]+'" cy="'+[-10,-4,3,9,0][i]+'" r="2.5" fill="'+D+'"/>'));
 const jar=(x,y,n)=>G('translate('+x+' '+y+')',box(0,0,190,109,W,.04)+line('M5 101H185V6H5Z',W,1.2)+
   repeat(n,i=>cookie(n===5?([46,95,144,70,120][i]):29+44*(i%4),n===5?(i<3?30:77):31+47*Math.floor(i/4))));
 return jar(42,92,5)+jar(303,92,8)+txt(137,250,'小箱　5枚',A)+txt(398,250,'大箱　8枚',Y)+brace(42,493,271,'合わせて 19箱');
}
function rewind(){
 return txt(432,90,'食べた後',W)+txt(433,160,'112 枚',W,40)+txt(101,90,'買ったとき',A)+
   cue(-1,txt(102,160,'？ 枚',A,40),'appear',.1,4)+cue(1.2,line('M345 146 Q277 143 187 146 l15 -12 M187 146 l16 11',Y),'left',.75)+
   pop(2.1,txt(268,120,'＋7枚',Y,26))+pop(4.1,txt(101,160,'119 枚',Y,40))+
   cue(5.1,brace(26,517,213,'どの箱も 5枚入りか 8枚入り',A));
}
function pairs(mode){
 if(mode===2)return txt(139,58,'正解 2問',A)+txt(408,58,'間違いと空欄',Y)+box(55,91,164,67,A)+
   txt(137,136,'5 ＋ 5',A,34)+box(320,91,176,67,Y)+txt(408,136,'−2 ＋ 0',Y,34)+
   pop(1.2,txt(139,213,'10 点',A,38))+pop(2.3,txt(408,213,'−2 点',Y,38))+
   cue(4,brace(119,431,238,'1組につき 12点の差',Y));
 if(mode===3)return txt(270,47,'30 問',W,29)+
    pop(.6,box(18,94,302,92,A)+txt(169,149,'正解 18問',A,28))+
    pop(2.6,box(320,94,86,92,Y)+txt(363,149,'5',Y,30)+txt(363,229,'間違い',Y,22))+
    pop(3.8,box(406,94,120,92,P)+txt(466,149,'5 ＋ 2',P,26)+txt(466,229,'空欄',P,22))+
    cue(5.5,brace(18,526,251,'18 ＋ 5 ＋ 7 ＝ 30 問',W));
 let b=txt(76,125,'間違い',Y,25)+txt(76,217,'空欄',P,25)+
    box(146,79,235,70,Y)+box(146,171,235,70,P);
 if(mode===4)return b+box(381,171,112,70,P)+txt(263,124,'x 問',Y)+txt(263,216,'x 問',P)+txt(437,216,'2 問',P)+brace(146,493,262,'空欄は x ＋ 2 問',P);
 const block=box(381,171,112,70,P)+txt(437,216,'2 問',P);
 if(mode===0)return b+cue(1.2,block,'write')+cue(3.5,brace(146,381,259,'ここは同じ数',W))+
   cue(6.1,line('M382 63V254',W,2.3));
 return b+cue(.12,block,'aside',1.05)+cue(2.3,line('M202 79V149',Y)+line('M202 171V241',P))+
   pop(2.8,txt(174,124,'1問',Y,22)+txt(174,216,'1問',P,22)+txt(320,124,'…',Y,27)+txt(320,216,'…',P,27))+
   cue(4,line('M136 70 Q166 61 212 69 L212 250 Q175 262 135 251Z',W,3))+
   pop(4.6,txt(174,304,'1組 ＝ 2問',W,28))
}
function bundle(){
 return txt(270,60,'1 組 ＝ 2 問',Y,32)+repeat(5,i=>pop(.7+i*.38,G('translate('+(40+i*94)+' 90)',
   box(0,0,80,66,Y)+box(0,66,80,66,P)+txt(40,44,'×',Y,37)+txt(40,111,'空',P,26))))+
   cue(3,brace(40,496,246,'5 組で 10 問',Y));
}
function closeArt(){
 return pop(.2,txt(264,51,'合計の差',Y,30))+cue(1.4,box(105,87,316,157,Y)+hatch(105,87,316,157,Y),'grow',1)+
   pop(2.55,vmark(431,87,244,'差',Y)+txt(480,140,'1回の',Y,23))+
   pop(4,brace(105,421,261,'何回分？',A));
}

const questions=[
  "2点の札と5点の札が、合わせて10枚あります。10枚の点数を足すと32点になりました。2点の札と5点の札は、それぞれ何枚ありますか。",
  "15問のクイズに、すべて答えました。0点から始めて、正解すると4点増え、間違えると2点減ります。最後の得点が36点のとき、何問間違えましたか。",
  "クッキーを8枚入りの大箱と5枚入りの小箱で、合わせて19箱買いました。買ったクッキーのうち7枚を食べたところ、112枚残りました。大箱は何箱買いましたか。",
  "30問のテストで、正解は1問につき5点、間違いは1問につきマイナス2点、答えを書かなかった問題は0点です。答えを書かなかった問題は、間違えた問題より2問多く、合計は80点でした。何問正解しましたか。"
];
const labels=['例題','確認','応用','チャレンジ'];
const course=[{part:'はじめに',name:'表紙',length:4}];
function board(part,name,length,head,figure,lines,tip,tipAt){
 course.push({part:typeof part==='number'?labels[part]:part,name,length,head,figure,lines,tip,tipAt});
}
function ask(id,name,figure){course.push({part:labels[id],name,length:10,gate:true,question:questions[id],figure})}
const equation=(n,d,lines,tip,at)=>board(n,'方程式で見る',d,'図と式をつなごう',()=>area(n,'eq'),lines,tip,at);
board('はじめに','鶴と亀の足',13,'鶴を亀に替えると？',intro,
 [[.45,'足は、鶴が {2本}、亀が [4本]。'],[3.35,'鶴を1羽減らし、亀を1匹増やす。'],[6.3,'[4] − {2} ＝ [2 本]','sum']],
 '合わせた数は同じでも、足は [2本ずつ] 増える。',8.6);
ask(0,'2種類の札',tickets);
board(0,'何をそろえる？',13,'分かっているのは、何？',tickets,
 [[.4,'札の枚数は [10枚]。'],[2.7,'合計は [32点]。'],[5.2,'でも、2点と5点が何枚かは分からない。']],
 'もし全部が同じ札なら、合計をすぐ出せるね。',8.7);
board(0,'全部を2点に',10,'まず、10枚とも2点なら？',()=>trade(0),
 [[.45,'[10枚] は変えずに、点数をそろえる。'],[3.3,'{2 × 10 ＝ 20 点}','sum'],[5.7,'実際は [32点]。まだ足りない。']],
 '2点札を5点札に替えると、どう変わるかな。',7.3);
board(0,'1枚だけ交換',12,'1枚だけ、5点に替えよう',()=>trade(1),
 [[.4,'2点を取り、5点を入れる。'],[3.25,'[5] − {2} ＝ [3 点]','sum'],[6,'{20} ＋ [3] ＝ [23 点]','sum']],
 '1枚替えるたびに、同じ [3点] が増えていく。',8.4);
board(0,'札を面積に',13,'点数を高さで表そう',()=>trade(2),
 [[.35,'横は枚数。縦は1枚の点数。'],[2.75,'横10 × 高さ2 ＝ {20点}'],[5.9,'5点札だけ、上に [3点] が出る。']],
 '横1枚分の柱を並べると、面積が合計点になる。',9.1);
board(0,'上に出た分',12,'上の長方形は何点分？',()=>area(0,'diff'),
 [[.3,'全体は32点。下の帯は {20点}。'],[3,'32 − {20} ＝ [12 点]','sum'],[6,'上の高さは 5 − 2 ＝ [3]。']],
 '上に出ているのは、5点札の分だけ。横幅は何枚分？',8.4);
board(0,'横幅を求める',13,'12点の中に、3点がいくつ？',()=>area(0,'solve'),
 [[.35,'面積 ÷ 高さ で横幅が分かる。'],[3,'[12 ÷ 3 ＝ 4 枚]','sum'],[6,'残りは 10 − 4 ＝ {6 枚}。']],
 '5点札が [4枚]、2点札が {6枚}。合わせて10枚。',8.9);
board(0,'答えを確かめる',15,'枚数も点数も合うかな？',buildTen,
 [[.3,'{2点札 6枚}、[5点札 4枚]'],[2.1,'{6} ＋ [4] ＝ 10 枚','sum'],[4.6,'{2 × 6} ＋ [5 × 4] ＝ 32 点','sum']],
 '最初の二つの条件に、どちらも合うね。',6.8);
board(0,'逆から見る',14,'全部が5点でも解ける？',()=>area(0,'reverse'),
 [[.4,'5 × 10 ＝ 50点。今度は多すぎる。'],[2.4,'50 − 32 ＝ <18 点>','sum'],[5,'<18 ÷ 3 ＝ 6 枚>','sum'],[8,'5点札は 10 − 6 ＝ [4枚]。']],
 '減らすのは1枚3点。今度は <2点札> の枚数が先に出た。',10.2);
board(0,'枚数に名前を付ける',12,'5点札の枚数を x としよう',()=>area(0,'split'),
 [[.35,'2点札は残りの {10 − x} 枚。'],[3,'横幅 × 高さ で点数を表せる。'],[6,'[5x] ＋ {2(10 − x)} ＝ 32','calc']],
 '5x は 5 × x のこと。左右の面積を足すと32点。',8.7);
equation(0,15,[[.2,'5x ＋ 2(10 − x) ＝ 32','calc'],[2.8,'5x ＋ {20} − 2x ＝ 32','calc'],[5.5,'[3x] ＋ {20} ＝ 32','calc'],[8.1,'[3x ＝ 12]　→　x ＝ 4','calc']],
 '5x から 2x を引いて残る [3x] が、上の12点だ。',10.6);
board(0,'使える手がかり',11,'どんなときに使える？',closeArt,
 [[.3,'2種類を合わせた数が決まっている。'],[2.9,'1つ替えたときの差がいつも同じ。'],[5.7,'全部を片方にそろえて、合計を比べる。']],
 '[合計の差] ÷ [1回の差] ＝ {替えた回数}',7.8);
ask(1,'クイズの得点',()=>txt(140,102,'正解',A)+txt(406,102,'間違い',P)+box(44,133,192,98,A)+box(308,133,192,98,P)+txt(140,194,'＋4 点',A,39)+txt(406,194,'−2 点',P,39)+brace(45,500,255,'15問で 36点'));
board(1,'満点と比べる',11,'全部が正解だったら？',()=>score(1),
 [[.4,'間違いの数を知りたい。'],[2.5,'まず、全部正解と考えよう。'],[4.9,'60 − 36 ＝ [24 点]','sum']],
 '満点より24点低い。1問間違えると、何点下がる？',7);
board(1,'2点しか減らない？',13,'正解を間違いに替えると？',()=>score(0),
 [[.3,'正解なら {4点} もらえる。'],[2.45,'その [4点] がもらえなくなる。'],[4.75,'さらに <2点> 引かれる。'],[7,'[4] ＋ <2> ＝ [6 点]','sum']],
 '2点は引かれる点数。満点と比べると [6点] の差になる。',9);
board(1,'失った点を並べる',12,'24点は、何問分？',()=>area(1,'solve'),
 [[.3,'1問の失点を高さにしよう。'],[3.2,'[24 ÷ 6 ＝ 4 問]','sum'],[6.25,'正解は 15 − 4 ＝ 11問。']],
 '間違いは [4問]。11 × 4 − 4 × 2 ＝ 36点。',8.2);
equation(1,15,[[.3,'間違いが x 問なら、正解は 15 − x 問。'],[2.9,'4(15 − x) − 2x ＝ 36','calc'],[5.35,'60 − [4x] − <2x> ＝ 36','calc'],[8,'[6x ＝ 24]　→　x ＝ 4','calc']],
 '正解でもらえた [4x] と減点の <2x>。合計が失点の6x。',10.8);
ask(2,'クッキーの箱',cookies);
board(2,'いつの枚数？',12,'112枚のまま考えていい？',rewind,
 [[.35,'食べた後は、開いた箱がある。'],[2.8,'7枚を戻すと、どの箱も元どおり。'],[5.25,'112 ＋ 7 ＝ [119 枚]','sum']],
 '1箱の枚数が決まっている、買ったときに戻そう。',8.25);
board(2,'共通の5枚',12,'大箱も小箱も、まず5枚',()=>area(2,'diff'),
 [[.25,'小箱19箱なら 5 × 19 ＝ {95枚}。'],[2.8,'119 − {95} ＝ [24 枚]','sum'],[5.65,'大箱は1箱につき 8 − 5 ＝ [3枚] 多い。']],
 '上の24枚は、大箱にだけ入っていた分。',8.8);
board(2,'大箱の数',11,'3枚ずつ増えたのは何箱分？',()=>area(2,'solve'),
 [[.4,'横幅が、大箱の数になる。'],[3.3,'[24 ÷ 3 ＝ 8 箱]','sum'],[5.65,'小箱は 19 − 8 ＝ {11箱}。']],
 '大箱は [8箱]。8 × 8 ＋ 5 × 11 − 7 ＝ 112枚。',7.85);
equation(2,16,[[.25,'大箱が x 箱なら、小箱は 19 − x 箱。'],[3,'8x ＋ 5(19 − x) − 7 ＝ 112','calc'],[6,'[3x] ＋ {95} − 7 ＝ 112','calc'],[8.8,'[3x ＝ 24]　→　x ＝ 8','calc']],
 '式では食べた7枚を最後に引く。上の [3x] は同じ24枚。',11.6);
ask(3,'空欄のあるテスト',()=>repeat(3,i=>txt(96+i*180,105,['正解','間違い','空欄'][i],[A,Y,P][i])+box(20+i*180,138,152,92,[A,Y,P][i])+txt(96+i*180,197,['5 点','−2 点','0 点'][i],[A,Y,P][i],37))+brace(20,532,254,'30問で 80点'));
board(3,'3種類をどうする？',13,'正解、間違い、空欄の3種類',()=>pairs(0),
 [[.35,'空欄は、間違いより <2問多い>。'],[3.4,'この2問を脇に置いたら？'],[6.1,'[間違い] と <残った空欄> は同じ数。']],
 '間違いと空欄で失う点は違う。どうすれば差が一定になる？',9);
board(3,'1組にまとめる',13,'同じ数なら、組にできる',()=>pairs(1),
 [[.3,'空欄2問を外すと、30 − 2 ＝ 28問。'],[3.2,'0点を外すから、得点は [80点] のまま。'],[6,'間違い1問と空欄1問で [1組]。']],
 '28問を「正解」と「間違い・空欄の組」に分けて考えよう。',9.15);
board(3,'正解2問と比べる',13,'1組で何点を失う？',()=>pairs(2),
 [[.4,'正解2問なら、合わせて {10点}。'],[2.5,'間違いと空欄なら、合わせて <−2点>。'],[5.6,'{10} − (<−2>) ＝ [12 点]','sum']],
 '間違いで5＋2＝7点、空欄で5点。合わせて [12点] の失点。',8.9);
board(3,'何組できる？',12,'28問の満点と比べよう',()=>area(3,'solve'),
 [[.3,'28 × 5 ＝ 140点が満点。'],[2.15,'140 − 80 ＝ [60 点]','sum'],[4.2,'[60 ÷ 12 ＝ 5 組]','sum']],
 'ここで分かったのは組の数。聞かれたのは正解の数だ。',7.3);
board(3,'組を問題数に戻す',12,'5組は何問分？',bundle,
 [[.4,'間違い5問と、空欄5問。'],[2.7,'5 × 2 ＝ [10 問]','sum'],[5.5,'28 − 10 ＝ {18 問}','sum']],
 '残った {18問} が正解。最初に外した空欄も戻してみよう。',8.4);
board(3,'30問に戻す',11,'空欄2問を戻して確かめる',()=>pairs(3),
 [[.35,'{正解18問}、[間違い5問]。'],[3.5,'空欄は 5 ＋ 2 ＝ <7問>。'],[5.6,'{18 × 5} − [5 × 2] ＝ 80 点','calc']],
 '30問、80点。どちらの条件も満たしているね。',8.1);
board(3,'方程式で見る',13,'間違いを x 問とすると？',()=>pairs(4),
 [[.4,'空欄は <x ＋ 2> 問。'],[2.55,'30問から両方を引くと、正解は…'],[5.1,'30 − [x] − (<x ＋ 2>)','sum'],[7.1,'＝ {28 − 2x} 問','sum']],
 '2x は、間違いと空欄を x 組作ったときの問題数だ。',9.6);
board(3,'12x の意味',16,'式にも1組分の差がある',()=>area(3,'eq'),
 [[.3,'5({28 − 2x}) − 2x ＝ 80','calc'],[3,'140 − 10x − 2x ＝ 80','calc'],[5.7,'[12x ＝ 60]　→　x ＝ 5','calc'],[8.9,'正解は 28 − 2 × 5 ＝ {18問}。']],
 '正解2問分の10点と減点2点。これが [12x] の12だ。',11.6);
board('まとめ','差を集める',17,'つるかめ算の見つけ方',closeArt,
 [[.4,'① 合わせた数を変えずに、そろえる。'],[3.4,'② 1回替えたときの差を調べる。'],[6.4,'③ 合計の差が何回分か考える。']],
 '[合計の差] ÷ [1回の差] ＝ {替えた回数}',9.8);

function highlight(s){
 return s.replace(/\[([^\]]+)\]/g,'<strong>$1</strong>').replace(/\{([^}]+)\}/g,'<em>$1</em>').replace(/<([^<>/]+)>/g,(m,t)=>['em','strong'].includes(t)?m:'<b>'+t+'</b>');
}
let animated=[];
function mount(s){
 const ask=s.gate, diagram=s.figure===intro?s.figure():svg('0 0 560 340',s.figure());
 
 const title=ask?s.name:s.head;
 const text=ask?'<p class="problem">'+s.question.replace('答えを書かなかった問題は0点','答えを書かなかった問題（空欄）は0点')+'</p>':s.lines.map(([at,line,style])=>
   '<p class="note '+(style||'')+'" data-at="'+at+'" data-how="write" data-span="'+Math.min(1.4,line.length*.054)+'">'+highlight(line)+'</p>').join('');
 const bottom=ask?'<span>ここで一度、自分で考えよう。</span><button id="explain">'+icon('play')+'解説を見る</button>':
   '<div class="insight" data-at="'+s.tipAt+'" data-how="appear" data-span=".5">'+highlight(s.tip)+'</div>';
 $('stage').innerHTML='<article class="lesson'+(ask?' question':'')+(s.figure===intro?' intro':'')+'"><div class="heading"><span>'+s.part+'</span><h2>'+title+'</h2></div>'+
   '<div class="diagram" aria-hidden="true">'+diagram+'</div><div class="work">'+text+'</div><div class="summary">'+bottom+'</div></article>';
 if(ask)$('explain').onclick=toggle;
 if(s.figure===buildTen){
   const btn=document.createElement('button');btn.id='try';btn.textContent='札を替えてみる';
   btn.onclick=openLab;document.querySelector('.summary').append(btn);
 }
 animated=Array.from(document.querySelectorAll('#stage [data-at]'),el=>({
   el,at:+el.dataset.at,how:el.dataset.how,len:+el.dataset.span,end:+el.dataset.end,prior:null
 }));
}
function paint(s,t){
 const ease=f=>f*f*(3-2*f);
 const clamp=x=>Math.min(1,Math.max(0,x));
 const reduce=lowMotion.matches;
 for(const item of animated){
   const {el,at,how,len,end}=item;
   let p=reduce?+(t>=at):clamp((t-at)/len);
   let fade=end?clamp((end+.18-t)/.18):1;
   let status=p*fade;
   if(item.prior===status)continue;
   item.prior=status;
   const q=ease(p),st=el.style;
   st.visibility=status?'visible':'hidden';
   if(!status)continue;
   st.opacity=how==='appear'?q*fade:fade;
   if(how==='write'||how==='grow'||how==='left'){
     st.clipPath=p===1?'none':how==='write'?'inset(-8% '+(100-q*106)+'% -8% -9%) fill-box':
       how==='grow'?'inset('+(100-q*112)+'% -9% -9% -9%) fill-box':'inset(-9% -10% -9% '+(100-q*109)+'%) fill-box';
   }else if(how==='drop'){
     st.transform='translateY('+(-66*(1-q))+'px)';st.opacity=q;
   }else if(how==='aside'){
     st.transform='translate('+q*30+'px,'+q*51+'px)';
   }
 }
}
// The checking scene reconstructs all ten columns by exchanging one ticket at a time.
function buildTen(){
 let b=box(33,188,450,66,A)+grid(33,188,450,66,10,A)+
   brace(33,483,267,'合計 10 枚')+vmark(491,188,254,'2',A);
 for(let j=0;j<10;j++)b+=txt(55.5+45*j,230,2,A,24);
 for(let i=0;i<4;i++){
  const x=438-i*45,t=1+i*1.03;
  b+=cue(t,box(x,89,45,99,Y,.21)+txt(x+22.5,149,'+3',Y,25),'grow',.47)
 }
 for(let i=0;i<5;i++){
  b+=pop(i?i*1.03+.32:-1,txt(229,53,(20+3*i)+' 点',i?Y:A,36),i<4?(i+1)*1.03+.14:undefined)
 }
 return b+cue(4.5,vmark(491,89,188,'3',Y))
}
function openLab(){
 const paused=playing;
 setPlaying(false);
 const lab=document.createElement('dialog');
 lab.id='lab';lab.setAttribute('aria-label','札を替えてみよう');
 lab.innerHTML='<div class="sheetTitle"><h2>札を替えてみよう</h2><button id="exitLab" aria-label="黒板に戻る">'+icon('close')+'</button></div>'+
 '<div class="labBody"><p>札を押して、合計を32点にしてみよう。</p><output id="current" aria-live="polite"></output><div id="bars"></div><div id="mathLine"></div>'+
 '<div class="labActions"><button id="resetLab">全部2点にする</button><button id="returnLab">授業に戻る</button></div></div>';
 studio.append(lab);
 let count=0;
 const items=Array.from({length:10},(_,i)=>{
   const btn=document.createElement('button');
   btn.innerHTML='<span class="more">＋3</span><span class="two">2</span>';
   btn.setAttribute('aria-pressed','false');
   btn.onclick=()=>{btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'));update()};
   $('bars').append(btn);return btn
 });
 function update(){
  count=0;
  for(let i=0;i<10;i++){
   const five=items[i].getAttribute('aria-pressed')==='true';
   if(five)count++;
   items[i].setAttribute('aria-label',(i+1)+'枚目の札を5点にする');
  }
  $('current').textContent='合計 '+(20+3*count)+' 点'+(count===4?'　ぴったり！':'');
  $('mathLine').innerHTML='<em>2 × '+(10-count)+'</em> ＋ <strong>5 × '+count+'</strong> ＝ '+(20+3*count);
 }
 $('resetLab').onclick=()=>{items.forEach(btn=>btn.setAttribute('aria-pressed','false'));update()};
 $('returnLab').onclick=$('exitLab').onclick=()=>lab.close();
 lab.onclose=()=>{lab.remove();if(paused)setPlaying(true)};
 update();lab.showModal();
}
