"""物理の原稿から答えを読み取り、計算で求めた数値列と比較する。"""
from fractions import Fraction as F
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
# 章ごとに解法4問ずつ、最後に章末5問。文章だけの正答は数値判定の対象外。
# 多答は記載順。整数比は既約化。式のある答え欄は途中の数字も照合する。
def ratio(*a):
    from math import gcd
    return tuple(n // gcd(*a) for n in a)

def lens(d, f):
    return 1 / (F(1, f) - F(1, d))

def echo(t):
    return 340 * t / 2

def lamp(currents):
    return ratio(*(v * v for v in currents))

def lever(weight, arm, other_arm):
    return F(weight * arm, other_arm)

def mixed(*waters):
    return F(sum(m*t for m,t in waters), sum(m for m,t in waters))

def one(data):
    if len(data) != 1:
        raise ValueError(f'候補を一つに絞れない {data}')
    return data[0]

def expected():
    # 00　最終問は補正後の比。棚に入るカップ数は候補を全列挙する。
    yield [(14-8)/F(30-10), F(9*90-4*165, 9-4),
           max(n for n in range(2,30) if 11+(n-2)*F(3,2)<=23),
           F(19+35,2) - F(19-3*4,2), F(60*(11-1),4),
           (1,F(17-2,3)), (21*2-6,2*(21*2-6)), None, F(62-2,32-2)]
    # 01　像から目までの直線を内分。実像は薄レンズの公式から確認。
    mirror = lambda y,h,a,b: F(y*b+h*a,a+b)
    d=lens(30,10)
    yield [F(6*50,20),60-F(60*8,24),F(18*12,30),
           one([x for x in range(1,100) if x*30==(x+10)*20]),
           mirror(0,140,1,1),mirror(160,150,1,1),
           (mirror(0,140,1,1),mirror(150,140,1,1),F(150,2)),
           mirror(0,150,1,2),180-2*25,2*35,None,(d,F(3,30)*d),None]
    # 02　直接音と反射音の経路差。
    yield [echo(F(4,10)),340*F(5,2),echo(F(7,10)),34+echo(F(2,5)),
           F(12*100,2),None,F(17,340)-F(17,5000),echo(F(2,5)),(34000//85,34000//85)]
    # 03　等価抵抗から電流を求める。
    yield [F(6,30),F(6*10,3)-8,6*(F(1,12)+F(1,20)),2*(F(90,6)-5),
           None,F(150,2),None,F(3,1)/F(15,20),(1/(F(1,6)-F(1,15)),F(6,15))]
    # 04　同じ抵抗の模型で電圧の比から電力の比を求める。
    yield [F(6*6*20,12*2),F(30*6,6*6),F(6,2+4)**2*(4-2)*10,
           F(60*6,12*2),lamp([2,1,1]),F(2,1)**2,None,lamp([3,2,1,1]),
           ratio(180,50),F(2*30*4,3),F(2**2,2),F(2,1)**2,None]
    # 05　3条件の違いを1条件ずつつないでいく。
    changes=sum(a!=b for a,b in zip((1,80,2),(0,160,4)))
    yield [None,(120,F(4,10)),20*F(3,10),(changes-1,80,F(2,10),160,F(2,10)),
           None,None,None,None,F(7-3,10)]
    # 06　混ぜる問題は熱収支。氷は0℃の水を基準とし、融解熱も引く。
    yield [mixed((100,70),(200,10)),one([m for m in range(301) if mixed((m,80),(300-m,20))==40]),
           mixed((200,10),(50,10),(50,70)),one([m for m in range(1,101) if 200*40-80*m==(200+m)*16]),
           F(3,10)*F(6,2)*F(35-15,10),F(20*5,10),max(0,3-(4+6)*F(2,10)*2),
           (F(23,10)-F(8,10))*10/F(8-3,10),None,F(600,50)-F(600,100),
           20+F(21*100,420),90-F(150*40,80),F(600,250+600//4-100)]
    # 07　切片、直列の力・並列の伸び。下のばねの伸びだけを先に差し引く。
    x=F(150,20+30)
    yield [F(13*80-18*30,80-30),F(40*(21-12),18-12),2*8+F(50+70,10),(10+x,20*x),
           None,70,ratio(12,3),((10-8)*20,(15-10)*20),10*(14-F(60,20))-60]
    # 08　重心の式から棒と重さの両方を逆算。両端支持は全体の重心で計算。
    w=F(60*16-20*24,24-16)
    right=F(60*30+120*15,60)
    lower=lever(20,6,4)
    yield [F(50*12-40*5,10),F(80*6-40*8,20),lever(90,10,20),(w,2*(20+w)*24/w),
           lever(30,10,15),30+60,lever(150,80,30),(right,180-right),(lower,lever(20+lower,8,10))]
    # 09　滑車は入力と出力の仕事が一致するかも別に検査する。
    yield [(F(260+40,2),12*2),(160*2-50,F(30,2)),(lever(360,4,12),60*F(4,12)),
           (F(450,3),8*3),(50,70-50),200+F(200,2),F(12*9,36),lever(120,15,5)/20,
           (F(400,2*2),5*2*2)]
    # 10　浮力、圧力差、台ばかり。第4問の答えは移動距離の大きさ。
    yield [180-110,200-80*F(12,10),8-F(125+50,25),F(120-40,100),
           (2,3,1,F(600,min(2*3,2*5,3*5))),20*(8-5),150*(1-F(9,15)),(900,70,900+70),F(40*6,40*5)]
    # 11　通過は半周期単位。最初の一致は0.5秒ごとの候補から探す。
    simultaneous=[F(t,2) for t in range(1,13) if t%2==0 and t%3==0]
    yield [F(6*2,9-1),(F(24,20),F(24*3,40)),F(12*2,1)/(F(18,15)*2),tuple(simultaneous),
           2,64-64*F(8,16)**2,(32+4)*F(18,12)**2-4,F(2+1,2),
           ((24-15)*5,F(24*5,4)),F(240,120//2+120//6),F(30,10),
           (F(30*2,3),F(30*2,1)),one([v for v in range(1,10) if v*v*(45-40)==45])]
    # 12　先に1回当たりに固定の準備分を得る。
    overhead=F(20*14-8*32,20-8)
    yield [F(12*2*100,6*5*10)*10,F(10*3*100,5*60),2*F(3*8*20*3,10*4*18),
           overhead+14*2*F(32-14,20-8),17+echo(F(3,10)),F(3,2*10),F(16,20),
           200-lever(300,6,15),3*F(12,6)*F(100,150)]

def check():
    count=0
    for i,values in enumerate(expected()):
        path=ROOT / f'{i:02}.md'
        raw=path.read_text(encoding='utf-8')
        ans=re.findall(r'^\*\*[^*\n]+ 答え\*\*　(.+)$',raw,re.M)
        if len(ans)!=len(values): raise ValueError(f'{i:02} 答え欄{len(ans)}件、想定{len(values)}件')
        for j,(a,value) in enumerate(zip(ans,values),1):
            if value is None: continue
            want=value if isinstance(value,tuple) else (value,)
            nums=tuple(F(x) for x in re.findall(r'[0-9]+(?:\.[0-9]+)?',a))
            if nums!=want: raise ValueError(f'{i:02} 通し{j} {a} / 検算値{want}')
            count+=1
        if i==9:
            for j,w,h in [(0,300,12),(1,320,15),(2,360,20),(3,450,8),(8,400,5)]:
                f,d={1:(160,30),2:(values[2][0],60)}.get(j, values[j])
                if f*d!=w*h: raise ValueError(f'09 通し{j+1} 仕事の収支')
    print(f'物理13章 数値照合 {count}問、滑車・輪軸の仕事の収支5件 一致')

if __name__=='__main__':
    check()
