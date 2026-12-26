from math import *
from fractions import Fraction as F
from itertools import combinations,permutations,product
from statistics import median
import json
# Python 3.9+ and Node. Run from repository root.
# Compare primary answers to an independent set of calculations.
# Geometry assumptions and non-numeric items include manual reference values.
import subprocess
us=json.loads(subprocess.check_output(['node','-e',"""
global.window={units:[]}
require('./math.js')
require('./science.js')
console.log(JSON.stringify(window.units))
"""]))
def n(s):return F(s) if s[0].isnumeric() or s.startswith('-') else s
def equal(a,b):return a==b if isinstance(a,str) else abs(a-b)<1e-8
def root(f,lo=-1000,hi=3000,step=1):
 result=[x/step for x in range(lo,hi) if abs(f(x/step))<1e-8]
 assert len(result)==1,result
 return result[0]
R=range
pi=3.14
def op(x):return x//2 if x%2==0 else x+5
idx=1
for _ in R(100):idx=op(idx)
M=[
[72-36/6*2,125*32*25,50-240/12,37*64+37*39-111,24*98+48,round(203*49,-3)],
[42/56,5/6-3/8,.375*3600,240%37.5,.08*1e4/5,.75/(2/5)],
[max(i for i in R(2,85) if 84%i==0 and all(i%j for j in R(2,i))),gcd(54,90),lcm(12,18),max(i for i in R(1,66) if 65%i==5 and 93%i==3),next(i for i in R(50,101) if i%7==6 and i%9==8),sum(72%i==0 for i in R(1,73))],
['月火水木金土日'[100%7],7+24*4,240/8,[i+1 for i,c in enumerate("赤青赤白白"*20) if c=="赤"][30],next(i for i in R(1,15) if sum(2*j for j in R(1,i+1))>=80),'木金土日月火水'[29%7]],
[root(lambda x:x+x+8-52),2*root(lambda x:x+x+4+2*x-44),root(lambda x:38+x-3*(10+x)),root(lambda x:5*x+8-6*(x-3)-4),180/15,root(lambda x:3*x+17-5*x-3)],
[15*3-11-14,18+15+4-30,root(lambda y:(750-3*y)*1.5+2*y-700),root(lambda x:72*x+84*(36-x)-80*36),root(lambda x:7*x+4*(12-x)-66),root(lambda x:5*x-2*(20-x)-65)],
[800*.25,66*7/11,root(lambda x:x*2/3+x*5/4-46),(1/.8-1)*100,18*20/30,42/3*7.5],
[45*8/3,root(lambda x:.75*x-300-900),5*root(lambda x:5*x-300-4*x),root(lambda x:x/15-x/10-12+17),root(lambda x:(10+x)/30+x/20-1),root(lambda x:3*x+8-2*(x+8))],
[20/2,800*1.25*.9-800,root(lambda x:(300-x)*.12-24),root(lambda x:.04*(500-x)+.14*x-50),120/.8,300*.1/4],
[54/3.6,1200/(70+50),18*35-150,90/5.5,(16-10)/2,2/(1/4+1/6),400/(90-65)],
[(300-100)/(6-2),300/5,root(lambda x:60*x-420+40*(x-2)),(9/6)/(6/12),root(lambda x:24-3*x-18+x),root(lambda x:18*x-24*(x-8))],
[(180-38)/2,180-62,360/(180-156),180-(180-40)/2,90,180-47-65],
[12*5/2,pi*12/3+12,60/2,pi*8**2/2-64,pi*4**2/4,2*96/(8+16)],
[25000*4/100,42*2/7,9*sqrt(75/27),35/(1-4/9),1.2/.9*6,84/2/3],
[3*4*5,2*pi*3*(3+4),sum(sum(i in (0,4) for i in loc)==2 for loc in product(R(5),repeat=3)),6/.5**3,120*2.5,max(2,3)+max(4,1)],
[4*3,comb(6,3),comb(5,2),sum(all(x[i]!=x[i-1] for i in R(4)) for x in product(R(3),repeat=4)),sum(b-a>1 for a,b in combinations(R(5),2)),sum((a*b)%2==0 for a,b in product(R(1,7),repeat=2)),sum(a!=0 and d%2==0 for a,b,c,d in permutations(R(4)))],
[median([4,9,2,4,6,11]),11/10,next(a for a,b,c in permutations([1,2,3]) if a!=1 and b<c and c!=3),idx,(50%27)//9,2]]
E=[
[9+7-6,3*4+2,10/4-.5,2*90+3*120,.6+80*15/1000,23-2*7-7],
[-4+9,2-(-6),4-7,3*(2*(-3)-5)-2*(-3-8),-2+5-12,-3+2*(-4)+1-5*(-4)],
[8+12,28/-4,root(lambda x:8*x+1-5*x-22),root(lambda x:15-4*x-2*x-24,step=2),root(lambda x:900+80*x-155*x),6*5-11-2*5],
[root(lambda x:2*(x+3)-18),root(lambda x:.3*x+.8-2.6),root(lambda x:(x-2)/5+1-x/3,step=2),root(lambda x:(x+1)/2-(x-3)/5-2),root(lambda x:x-x/3-x/4-50),root(lambda x:x-(x/2+120)-x/5)],
[root(lambda x:x-(13-x)-3),root(lambda y:2*(9-y)+y-14),root(lambda x:2*x+3*x-2-23),root(lambda y:5*(29-4*y)/3-3*y+29),root(lambda x:3*x+2*(19-2*x)/3-21),root(lambda x:x/2+(12-x)/3-5)],
['不定','不能',root(lambda x:700*x+400*(17-x)-9200),root(lambda x:.03*x+.09*(480-x)-.065*480),(24/2+18/3)/2,len([x for x in R(1,6) if 5-x>0]),root(lambda x:4*x+8*(30-x)-180)]]
N=0
steps={1:0}
for t in range(2,32):steps[t]=1+min(steps[t-1],steps.get(t/2,32))
extra=[sum(F(1,i*(i+1)) for i in range(1,11)),3*10**100//7%10,next(v for v in range(1,100) if isqrt(1260*v)**2==1260*v),sum(str(i).count('1') for i in range(1,251)),next(p for p,c in product(range(100),repeat=2) if p-6==7*(c-6) and p+6==3*(c+6)), next(x for x in range(21) if 2*x+10*x+8*(20-3*x)==112),.4*5*30/(4*.75+5*.6),2/(1/6+1/8+1/12),root(lambda x:(300-x)*.08-15,step=2),3*360-180,root(lambda x:x/15-x/24-3),60-30,10*2*4+pi*4,18*(1+5/3)**2,2*pi*(9-1)+2*pi*(3+1)*5,comb(7,3)-comb(3,1)*comb(4,2),steps[31],95-59,6-27+4,5*((22-7)/3)-16,root(lambda x:x/60-x/90-7),4*(41+39)/5,8+(50-6-8)*2/3]
for answers,v in zip(M+E,extra): answers.append(v)
for k,tbl in zip('ME',[M,E]):
 for i,ans in enumerate(tbl):
  u=next(x for x in us if x['id']==f'{k}{i+1:02}')
  assert len(ans)==len(u['qs'])
  for q,a in zip(u['qs'],ans):
   value=n(q[1].split('|')[0])
   assert equal(value,a),(u['id'],q,a)
   N+=1
print('Math passed',N)
science = {
    'R01':[12-3,8-3,8+4,8-2.8,5+4],
    'R02':[40*50/8],
    'R03':[2,36/12,24*(21-15)/(6*(21-16))],
    'R04':[45/15,200-120,250-60,120-(80-50),30/(5*2)],
    'R05':[10,25-36/2,100+10,10*.4,36*10/15,270*80/180-(270*100/180-30)*.30,50*15/20],
    'R06':[500*.21,10-8,63-59,10-2*4,5-105/30,8-(9.2-8)*2/.5],
    'R07':[16-10,20*9/6,15*2,14-20*(20-14)/(50-20),60/30,
           (50*30-60*10)/30,15*10/(2+3),6*12/3],
    'R08':[.3,600/3,200,(600-150)/3],
    'R09':[38,70*2,340*1.5/2,400-170*2,(255-85)*2/(1.6-.6),8*15/30],
    'R10':[360/24*3,10-30*4/60,55-23.4,(21-15*4/60-19)*15],
    'R11':[15/25*100,2*(16-10),(17.3*.8-12.8)*10],
    'R12':[40*12/5,65-18-(48-9),15+(10-5)*90/30],
    'R13':[10*4,(16+17+15)/30,52-2,(72-(52-20))/50],
}
import re
total=0
for uid,ans in science.items():
    unit=next(u for u in us if u['id']==uid)
    qs=[q for q in unit['qs'] if re.match(r'^[-+−]?[0-9]',q[1])]
    assert len(qs)==len(ans),(uid,len(qs),len(ans))
    for q,a in zip(qs,ans):
        assert equal(n(q[1].split('|')[0]),a),(q,a)
        total+=1
print('Science passed',total)
