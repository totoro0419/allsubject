"""Reconstruct the numerical answers independently. Run at the project root."""
import json
import re
import subprocess
from datetime import date
from fractions import Fraction as F
from itertools import product, permutations
from math import isclose
from statistics import mean,median
from unicodedata import normalize

films = json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
globalThis.window={units:[],guides:[]}
await import('./math.js');await import('./math-guide.js')
const films=(await import('./studio/math.mjs')).default(window.units,window.guides)
console.log(JSON.stringify(films))
"""]))
by_id = {f['id']: f for f in films}
assert len(by_id) == len(films)
def only(it):
    result=list(it)
    assert len(result)==1,result
    return result[0]

def solve(eq):
    return only(x for x in range(-1000,1001) if eq(x))

def terms(a):
    return [F(n) for n in re.findall(r'-?[0-9]+(?:\.[0-9]+|/[0-9]+)?',normalize('NFKC',a.replace('²','').replace('³','')).replace('−','-'))]

def marks(n,end):
    return range(n,end,n)

total=0
def check(key,expected,n=1):
    global total
    out=by_id[key]['problems'][n][1]
    if isinstance(expected,str):
        assert expected==out,(key,expected,out)
    else:
        expected=expected if isinstance(expected,(list,tuple)) else [expected]
        data=terms(out)
        assert len(data)==len(expected) and all(isclose(x,y,abs_tol=1e-8) for x,y in zip(data,expected)),(key,data,expected)
    total+=1

check('M06-swap',solve(lambda n:n*4-(18-n)==42))
check('M06-swap',20-2*only(r for r in range(11) if 4*r+6*r+9*(20-2*r)==132),2)
check('M10-meet',solve(lambda n:90*(n+3)+45*n==1350))
check('M10-meet',only((75+50)*t for t in range(100) if 75*t-50*t==150),2)
check('M01-0',solve(lambda n:3*(n/3-2)==21))
check('M01-1',360/15*12/8)
check('M01-2','買えない' if sum([498]*9)>4450 else '買える')
check('M01-split',sum(n*13-n for n in range(1,101)))
check('M02-0',2*60+45-40)
check('M02-1',solve(lambda h:20*25*h==3000))
check('M02-fraction',F(2,3)%F(1,4))
check('M03-0',[n for n in range(1,100) if n%4==n%6==1][4])
check('M03-1',next(n for n in range(100,200) if n%6==4 and n%10==8))
joint=min(set(marks(18,200))&set(marks(30,200)))
check('M03-gcd',joint//18+joint//30)
check('M04-0',[(n,k) for n in range(1,20) for k in range(1,n*2)][49])
check('M04-1',len(list(marks(5,50))))
check('M04-2',[n for n in range(1,31) if date(2023,9,n).weekday()==5][4])
check('M04-step',sum(4+3*i for i in range(12)))
check('M05-sum',solve(lambda n:940-n-70==n+90))
check('M05-1',solve(lambda n:n+n/2+(n/2-3)==45))
check('M05-age',solve(lambda x:4*x+6==3*(x+6)))
check('M05-0',solve(lambda n:4*n+6==5*(n-1)+2))
check('M05-2',solve(lambda n:(n-11)/7==(n-3)/9))
check('M06-1',solve(lambda x:mean([140]*7+[x])==142))
check('M06-2',solve(lambda n:30-n-3+2*n+9==42))
check('M06-eliminate',only(a+b for a,b in product(range(400),repeat=2) if 2*a+3*b==690 and 3*a+2*b==660))
check('M07-percent',solve(lambda n:75*(100+n)==12000))
check('M07-0',solve(lambda n:n*7-n*4==9*11))
check('M07-1',divmod(100-80*80//100,10))
check('M07-product',solve(lambda n:10*n==90))
check('M08-back',solve(lambda n:2*n+400==2000))
check('M08-0',solve(lambda halfdays:F(3,10)+F(halfdays,30)==1)/2)
check('M08-1',solve(lambda n:n-200==3*n/5+200))
check('M08-2',solve(lambda v:(9-v)*10==(7-v)*15))
check('M09-0',solve(lambda n:6*(80+n)==15*80))
check('M09-1','できない' if 300*8<300*9 else 'できる')
check('M09-sale',solve(lambda p:80*p-8000==1600))
check('M10-0',solve(lambda v:5*v==150+5*50))
check('M10-1',solve(lambda t:90*(t-1)==300+60*t))
check('M10-2',mean([18/1.5,18/3]))
check('M10-3',abs((4+40/60)*30-40*6))
check('M10-pass',len([i for i in range(50) if 150<=i*25<450]))
check('M11-0',solve(lambda h:h*150+6*150==3600))
check('M11-1',only(60*i for i in range(20) if 60*i==360-30*i))
check('M11-2',solve(lambda a:2*a==150*4))
check('M11-point',solve(lambda t:12*(8-2*t/2)/2==18)/2)
check('M12-0','十角形' if only(n for n in range(3,51) if (n-2)*180==360*4)==10 else '')
check('M12-1',solve(lambda x:180-x==52+x))
check('M12-fold',0 if 4*2<10 else 2)
check('M13-area',12*14/2-9*14/2)
check('M13-fan',(3.14+2)*5)
check('M13-0',6*8+3.14*3*3)
check('M13-1',2*3.14*3)
check('M14-0',only(x for x in range(1,100) if F(9,x)==F(3,5)))
check('M14-1',solve(lambda x:9*40==x*24))
r=F(4,10)
check('M14-area',(r.numerator,r.denominator))
check('M14-shadow',solve(lambda x:5*x==x+8))
check('M15-net','ＥとＦ')
check('M15-0',sum(2*3.14*r*4 for r in [2,3]))
check('M15-1','正三角形ではない二等辺三角形' if len({a*a+b*b for a,b,_ in permutations((3,3,5))})==2 else '')
check('M15-view',max(2+2,5)-max(2,5))
check('M16-0',sum(a!=b and b!=c for a,b,c in product('ABCD',repeat=3)))
check('M16-1',len({frozenset((frozenset(x[:2]),frozenset(x[2:]))) for x in permutations('ABCD')}))
check('M16-2',sum(len(set(p))==2 and all(a!=b for a,b in zip(p,p[1:])) for p in product('ABC',repeat=4)))
check('M16-grid',sum(p[0]==p[1] for p in set(permutations('RRUU'))))
check('M17-0',int(bin(13)[2:]))
check('M17-1',solve(lambda v:(v-50)==3*(70-50)))
before=[1,2,3,4,10]
after=before[:4]+[30]
check('M17-2',(mean(after)-mean(before),median(after)-median(before)))
check('M17-3',sum((n%2==0)^(n%3==0) for n in range(1,25)))
check('M17-4',sum([5,-2,1][n%3] for n in range(101)))
check('M17-5',int('222',3)+1)
check('M17-logic',only(b for a,b,c in permutations([1,2,3]) if a!=3 and b>c and c!=1))
check('E01-0','合う' if 3*140+80==500 else '合わない')
check('E01-1',solve(lambda x:25-x==x+5))
check('E01-2',90*25/1000)
check('E02-0',4-(2*(-3)+1))
check('E02-1',2*(3-4)-3*(1-4))
check('E03-0',solve(lambda x:5*x+3==2*x-9))
check('E03-1','２乗後だけ当てはまる' if (-2)**2==2**2 and -2!=2 else '')
check('E04-0',solve(lambda x:F(x-2,3)+F(x+1,6)==2))
check('E04-1',solve(lambda x:4*(x-3)==x+9))
check('E04-2',solve(lambda x:F(x,6)+2==F(x,4)-1))
check('E04-3',solve(lambda x:5*x+40==8*x-140))
check('E05-0',solve(lambda y:2*(16-y)+1==y))
check('E05-1',only((x,y) for x,y in product(range(31),repeat=2) if x+2*y==11 and 2*x+3*y==18))
check('E06-0',solve(lambda n:n*80+(9-n)*50==570))
check('E06-1',sum(x+y==4 and 3*x+3*y==12 for x,y in product(range(1,5),repeat=2)))
check('E06-2',only(a-b for a,b in product(range(401),repeat=2) if a+2*b==350 and 2*a+b==400))
assert total==88
print('Math film independent exercises:',total)
