"""数値の答えを原稿から読み、計算や代入、端の条件と照合する。"""
from pathlib import Path
from math import isclose
import re

here = Path(__file__).resolve().parent
count = 0

def check(ch, **tests):
    global count
    md = (here / f'{ch:02d}.md').read_text()
    rows = re.findall(r'^#### SC\d+-(E?\d).*?^\*\*[③⑤] 答え\*\*　([^\n]+)', md, re.S | re.M)
    assert len(rows) == (5 if ch==0 else 13 if ch==7 else 9)
    answers = dict(rows[:4] + rows[-5:])
    if ch == 7:
        answers.update({'G'+k:v for k,v in rows[4:8]})
    for key, test in tests.items():
        key = key.removeprefix('Q')
        numbers = [float(x) for x in re.findall(r'\d+(?:\.\d+)?', answers[key])]
        # 数字を単位や体積記号から切り分ける。第4章の一問には「2分目」等も含む。
        assert test(*numbers), (ch, key, answers[key])
        count += 1

eq = isclose
check(0, E1=lambda w,s: 26+w==94 and w+s+26==103,
      E2=lambda a,b: 2*a==4*2 and 2*b==4, E4=lambda g: 149+g-1==152,
      E5=lambda g: 96+g-2==99)
check(1, Q1=lambda v:eq((30-v)*2.7,54), Q2=lambda d: d*(49-44)==45,
      Q3=lambda m: m-6==(50-12)*3, Q4=lambda x: 8*x+3*(20-x)==120,
      E2=lambda m: m/10==56/7==32/4, E4=lambda p: 96*(1-p/100)==60,
      E5=lambda d: (82-32)*40/50-(96-32)*40/80==d)
check(2, Q1=lambda t: t*200==20*(80+20),Q2=lambda m: (30-m)*80==1600,
      Q3=lambda t: t*400==50*80,Q4=lambda t: (30+8*200/80)*t==5*200,
      E3=lambda v:eq((90+v)*.9,90),E5=lambda p: 80*p/10==40)
check(3, Q1=lambda p:500*p/100==400*.2+100, Q2=lambda v:v+2000*.21==2000,
      Q3=lambda p:500*p/100==300*.3, Q4=lambda x:600*.2+x==.4*(600+x),
      E4=lambda v:eq(v/.78*.0004*1000,20),E5=lambda v:3*v==v+320)
check(4, Q1=lambda m:(4-m)*200==500,Q2=lambda i:(i-1)*40<200<=i*40,
      Q3=lambda v,m:eq((4-m)*100,v) and v==45*240/30,
      Q4=lambda a,b:6*a==480 and (a+30-b)*6==600,
      E2=lambda a,b,x:(a,b)==(2,3) and (63-54)*x==54-36,
      E4=lambda p:eq(440/(p/100)*1.76,880))
check(5, Q1=lambda x: (8-x)*1.25+x==9.5,Q2=lambda x:x*5==15,
      Q3=lambda m,total: m==1+4 and total==m+2==7,
      Q4=lambda x:(17-x)*1.25+x==20,
      E3=lambda x: x/11==1.5/3, E4=lambda m:eq((6-m)/6,(7.2-6)/(7.5-6)))
check(6, Q1=lambda w:eq((150+w)*.09,150*.12),Q2=lambda p:(240-60)*p==240*6,
      Q3=lambda w:eq((250+w)*.10,150*.08+100*.14),
      Q4=lambda r:eq(15*(1-r/200)**2,9.6) and 0<=r<=200,
      E1=lambda p: p*(80+20)==20*100,E3=lambda x:x*25==125*(19-16),
      E4=lambda v: 16*v+6*(300-v)==10*300,E5=lambda x:(180+x)*19==180*10+100*x)
check(7,G1=lambda t:40+(t-30)*2==30*2,G2=lambda x:x*100/60==10+15,
      G3=lambda x:(40-x)/.8==30+2*5,G4=lambda w:(100-w)*.5==40,
      Q1=lambda x:240-x==240/160*120,Q2=lambda x:30-x==75*.32,
      Q3=lambda x,l: l+x==120+36-20 and l==124,
      Q4=lambda x:(200-x)*.2+70==100,
      E1=lambda w:w*.4==24,E2=lambda x:(65-x)*.3==x,
      E4=lambda x:40-x==15 and 30<=32,E5=lambda s:90/180*(80-s)==25)
check(8,E5=lambda p:p==min({3,7,10}-{10,7}))
check(9,Q1=lambda b:36*10==(18+b)*15,Q2=lambda a:a*8==20*12,
      Q3=lambda b:b*20==30*40*25/100,Q4=lambda a,b:a+b==70 and a*15==(b+5)*10,
      E2=lambda m:eq(m/3,.6),E3=lambda a,b:a<11<14<b and (a,b)==(10,15),
      E4=lambda r,x:r*10==x*20 and (15+x)*20==40*10)
check(10,Q1=lambda v:v==min(2*400,60*400/40),
      Q2=lambda m:eq((1.4-m)*400,360),Q3=lambda v:eq((50+v)*.6/25,1.8),
      Q4=lambda cu: [min((3-cu)*200,t*10) for t in (20,60)]==[200,360],
      E2=lambda x:eq(2.8-x,.1),E5=lambda m:m*400==480)
check(11,Q1=lambda p:120*p==100*(30-12),Q2=lambda p:40*p==30*100,
      Q3=lambda p:200*p==120*15,
      Q4=lambda x:eq(x+(140-x-90)*(50-x)/(140-x),32) and 0<=x<=32,
      E3=lambda x:x*12==9*8)
check(12,Q1=lambda a,b:a==0 and b+36==60 and 9/(34-9)==.36,
      Q2=lambda x:(40-x)/100==5/25<.36,
      Q3=lambda x,y:50-x==36+y==45<54,
      Q4=lambda x:70-x-68*36/136==45<54,
      E2=lambda v:v==2*(4+1),E3=lambda x:(30+x)/20==20/10,
      E4=lambda s:(5-s)*400==800,
      E5=lambda p:round((200-80-114*100/135)/2,1)==p)
# 氷1g当たりに毎分10cal。熱収支と氷の残量を二重に確認する。
assert [max(0,1-10*m/80) for m in (0,2,4,6,8,9)] == [1,.75,.5,.25,0,0]
assert 9*10-80==10
# 例題の境界と反例。SC11の第4問は砂10gでも20gでも同じ。
assert [s+max(0,40-s-20) for s in (10,20)] == [20,20]
assert [min(60-s,36) for s in range(25)]==[36]*25
print(f'化学　本文の数値解 {count} 件と熱収支・境界を照合')
