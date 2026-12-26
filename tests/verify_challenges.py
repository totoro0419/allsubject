"""上級大問の検算。リポジトリ直下で python tests/verify_challenges.py"""
from fractions import Fraction as F
from itertools import combinations, product
import subprocess
import json

sets=json.loads(subprocess.check_output(['node','-e',"""
global.window={}
require('./challenge.js')
console.log(JSON.stringify(window.challenges))
"""]))
def check(i,answers):
    s=sets[i]
    actual=[F(q[1].split('|')[0]) for q in s['qs']]
    assert actual==answers,(s['id'],actual,answers)
    print(s['id'],len(answers),'OK', ', '.join(map(str,answers)))

# 秒単位で円周上の位置を照合
def meet(rest):
    return next(F(t,60) for t in range((10+rest)*60+1,3601)
                if (120*(t-(10+rest)*60)-80*t)%(1200*60)==0)
check(0, [next(t for t in range(1,11) if (120*t+80*t)%1200==0),(-80*13)%1200,meet(3),min(range(1,10),key=meet)])

# 左上を原点とした座標で直線を交差させ、符号付き三角形の面積を加算
def det(a,b): return a[0]*b[1]-a[1]*b[0]
def diff(a,b): return tuple(x-y for x,y in zip(a,b))
def cross(a,b,c,d):
    s=F(det(diff(c,a),diff(d,c)),det(diff(b,a),diff(d,c)))
    return tuple(x+s*y for x,y in zip(a,diff(b,a)))
A,B,C,D,E,Ft=(0,0),(20,0),(20,12),(0,12),(4,0),(12,12)
P,Q=cross(A,Ft,D,E),cross(B,Ft,C,E)
R=cross(P,Q,A,D)
poly=[E,P,Ft,Q,E]
check(1,[(12-P[0])/P[0],Q[1],abs(sum(det(a,b) for a,b in zip(poly,poly[1:])))/2,R[1]])

# 全経路の列挙
paths=[]
for up in combinations(range(9),4):
    path=[(n-sum(i<n for i in up),sum(i<n for i in up)) for n in range(10)]
    paths.append(path)
forbidden={(2,1),(3,3)}
ok=[p for p in paths if forbidden.isdisjoint(p)]
check(2,[len(paths),sum(forbidden.issubset(p) for p in paths),len(ok),sum(all(x>=y for x,y in p) for p in ok)])

# 実際の並びを書き出す
rows=[[]]
n=1
for i in range(1,101):
    rows.append(list(range(n,n+i))[::1 if i%2 else -1])
    n+=i
j=next(k for k,r in enumerate(rows) if 2026 in r)
p=rows[j].index(2026)
check(3,[rows[20][0],p+1,rows[j-1][p]+rows[j+1][p],sum(row[0]%3==0 for row in rows[1:])])

# 食塩を1回ずつ移す
def change(a,b,m):
    return (a*(600-m)+b*m)/600,(b*(600-m)+a*m)/600
a,b=F(60),F(12)
total=a+b
first=change(a,b,150)[0]/6
steps=0
while abs(a-b)/6 >= F('0.3') and steps<100:
    a,b=change(a,b,150)
    steps+=1
check(4,[total,first,steps,next(m for m in range(601) if change(60,12,m)==(24,48))])

# 125個の立方体を座標で管理し、各面の隣を検査
cubes=set(product(range(-2,3),repeat=3))
remain={p for p in cubes if p.count(0)<2}
external=area=blank=0
for p in remain:
    exposed=0
    for axis,d in product(range(3),(-1,1)):
        q=tuple(c+d*(i==axis) for i,c in enumerate(p))
        external+=q not in cubes
        exposed+=q not in remain
    area+=exposed
    blank+=not exposed
check(5,[len(remain),external,area,blank])
