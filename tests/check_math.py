"""Run with python3 tests/check_math.py. No packages required."""
import collections
import itertools
import json
import re
import unicodedata
from pathlib import Path
from fractions import Fraction as F
from math import comb, prod

root = Path(__file__).resolve().parents[1]
curriculum = (root / 'docs/curriculum.md').read_text(encoding='utf8')
units = dict(re.findall(r'^\| (M\d{4}) \| ([^|]+?) \|', curriculum, re.M))
assert len(units) == 122
levels = ['例題', '確認', '応用', 'チャレンジ']
bank, seen = {}, {}
for n in range(1, 19):
    chapter = f'{n:02}'
    rows = json.loads((root / f'data/math/{chapter}.json').read_text(encoding='utf8'))
    expected = [f'{u}-{j}' for u in units if u[1:3] == chapter for j in range(1, 5)]
    expected += [f'R{chapter}-{j}' for j in range(1, 6)]
    assert [r['id'] for r in rows] == expected, chapter
    for r in rows:
        key = r['id']
        group, position = key.split('-')
        if key.startswith('R'):
            assert r['unit'] is None and r['level'] in levels[2:], key
        else:
            assert r['unit'] == units[group] and r['level'] == levels[int(position)-1], key
        for f in ('question', 'answer', 'prerequisites', 'focus', 'reason', 'solution', 'takeaway', 'visual'):
            value = r[f] if f in ('question','answer','prerequisites') else r['lecture'][f]
            assert isinstance(value,str) and value.strip() not in ('', '-', '未定'), (key, f)
            assert not re.search('TODO|FIXME|�|仮置き中', value), key
        alt = r['lecture']['alternative']
        assert alt is None or (isinstance(alt, str) and alt.strip() not in ('','-')), key
        q = unicodedata.normalize('NFKC', r['question'])
        normalized = re.sub(r'\d+(?:\.\d+)?|\s+', lambda m: '' if m[0].isspace() else '#', q)
        assert normalized not in seen, (seen.get(normalized), key)
        seen[normalized] = key
        bank[key] = r
assert len(bank)==578
print(len(bank),'items,',len(units),'units,',sum(k.startswith('R') for k in bank),'chapter review items')
print(dict(collections.Counter(r['level'] for r in bank.values())))
print(sum(bool(r['lecture']['alternative']) for r in bank.values()),'alternatives')

# Targeted regression checks. These do not grade prose or prove difficulty.
checked=set()
def check(key, value):
    assert bank[key]['answer']==str(value), (key, bank[key]['answer'], value)
    checked.add(key)
P=itertools.product
perms=itertools.permutations
signs=[s for s in P((-1,1),repeat=5) if sum(a*(2**i) for i,a in enumerate(s))==-7]
assert len(signs)==1
check('M0101-4','、'.join('右' if x>0 else '左' for x in signs[0])+'の1通り')
sol=[(x,y,90-x-y) for x in range(91) for y in range(91-x) if 2*x+y==78 and y+90-x==105 and 180-x-2*y==87]
assert len(sol)==1
check('M0103-4',f'合計{sum(sol[0])}g、赤{sol[0][0]}g')
check('R01-2',str(next(x*(43-x) for x in range(1,40) if (x+2)*(40-x)==x*(43-x)))+'枚')
check('M0205-4',sum(F(1,i*(i+1)) for i in range(2,20)))
check('R02-3',sum(F(i,24) for i in range(25) if F(3,10)<F(i,24)<F(1,2)))
check('R02-4','、'.join(f'{i}g' for i in range(50) if (7*i+5)//10==25))
check('M0301-4',max(j for p in perms('123456',5) if (j:=int(''.join(p)))%6==0))
check('M0303-4',next(x for x in range(1,501,2) if sum(x%i==0 for i in range(1,x+1))==6))
check('M0307-4',next(x for x in range(100,201) if x%7==0 and x%4==1 and x%5==3))
check('M0308-4','、'.join(bin(i)[2:] for i in range(16,32) if bin(i).count('1')==3 and i%3==0)+'（2進法）')
check('M0401-4',str(sum(7*n%4==1 for n in range(30)))+'回')
check('M0403-3',sum(i for i in range(100,301) if i%7==0))
check('M0405-4',str(list(itertools.chain.from_iterable(range(1,n+1) for n in range(1,20)))[:100].count(7))+'回')
check('R04-4',sum(i for i in range(1,51) if i%4!=3))
check('M0502-4',str(next(7*n-11 for n in range(1,50) if 8<=2*n-11<12 and (7*n-11)%3==0))+'枚')
check('M0503-4',str(next(c for c in range(31) if 5*c-2*((30-c)//2-1)==80 and c%2==0))+'問')
check('M0605-4',str(next(18-3*s for s in range(7) if (18-3*s)*500+(2*s+2)*300+s*200==7500))+'人')
check('M0606-3',str(max(i+j for i,j in P(range(16),repeat=2) if 8*i+13*j==117))+'枚')
check('M0702-4',str(next(n for n in range(1,151) if 62*n%100==0 and 2*n>=200 and 2*n<300))+'人')
check('M0803-4',str(next(n for n in range(31) if n*600+(30-n)*420-12000==3840))+'個')
check('M0806-4',str(next(600-3*n for n in range(201) if 4*n+10*2*n+16*(600-3*n)==6600))+'g')
def times(seconds):
    return '、'.join(f'{s//60}分'+(f'{s%60}秒' if s%60 else '')+'後' for s in seconds)
check('M0906-4',times(i for i in range(721) if abs(12*60+2*i-min(i,360)*5)==180))
check('M1006-4',times(i for i in range(1201) if 300*60+40*i==100*(min(i,480)+max(0,i-840))))
def fold(d,l):
    return l-abs(d%(2*l)-l)
hits=[i for i in range(1,1081) if fold(100*i,720*60)==fold(60*i,720*60)]
assert len(hits)==2
check('M1107-4',times(hits[1:])+'、'+str(fold(100*hits[-1],720*60)//60)+'m')
check('M1201-4',str(next(a for a in range(1,125) if a+150+165==360))+'°')
check('M1301-4',str(8*13-6*11)+'m²')
check('M1405-4',str(next(n for n in range(1,15) if n*n==45+65-85))+'cm')
check('M1503-4',str(float(F(314,100)*12*5/3))+'cm')
check('M1601-4',str(min(sum(g) for g in P(range(1,4),repeat=9)
    if [max(g[i::3]) for i in range(3)]==[3,2,2] and [max(g[i:i+3]) for i in (0,3,6)]==[2,3,2]))+'個')
check('M1605-4',str(sum(sum(t in (0,3) for t in xyz)!=2 for xyz in P(range(4),repeat=3)))+'cm³')
check('M1704-4',str((8*100+8*150+4*50)//200)+'分後')
check('M1706-4',str(next(d for d in range(19) if 1080*F(18-d,18)**3==760-440))+'cm')
check('M1801-4',str(sum(all(row[i]!=row[i-1] for i in range(4)) for row in P(range(3),repeat=4)))+'通り')
check('M1802-4',str(sum(abs(r.index('a')-r.index('b'))==1 and abs(r.index('c')-r.index('d'))!=1 for r in perms('abcdef')))+'通り')
check('M1804-4',sum(int(''.join(r)) for r in perms('0123') if r[0]!='0'))
check('M1805-4',str(sum(sum(x)==4 and all(2*sum(x[:i])<=i for i in range(9)) for x in P(range(2),repeat=8)))+'通り')
check('R18-3',str(sum(int(''.join(r))%3==0 for r in perms('01234',3) if r[0]!='0'))+'個')
check('R18-4',str(sum(((sum(x[:2])==1)+(sum(x[:4])==2))==1 for x in P(range(2),repeat=6) if sum(x)==3))+'通り')
print(len(checked),'targeted answer checks passed')
