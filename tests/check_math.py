"""Run with python3 tests/check_math.py. No packages required."""
import collections
import itertools
import json
import re
import unicodedata
from pathlib import Path
from fractions import Fraction as F
from math import factorial, isqrt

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
check('M0401-4',str(sum(7*n%4==1 for n in range(30)))+'個')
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

# New numerical regressions. Check both the starting conditions and the link
# between the diagram and the equation for all four problems in M0503.
def unique(values):
    values = list(values)
    assert len(values)==1, values
    return values[0]

corners = [sum(start+t for t in (0,2,10,12)) for start in range(1,14) if (start-1)%5 < 3]
check('M0102-4',str(unique(set(corners)&{64,68,70}))+'だけある')
def machine(x,steps):
    for step in steps:
        x = 2*x-3 if step=='A' else x+5
    return x
check('M0104-4','、'.join(str(x) for x in range(1,32)
                        if any(machine(x,s)==5*x for s in set(perms('AAB')))))
check('M0105-3',f"{unique(a for a in range(13) if 200*(12-a)+120*a==1960-40)}人")
# Three transfers starting from 11, 7 and 6 equal parts.
a,b,c=11,7,6
assert 16%(a-b)==0
scale=16//(a-b)
a,b=a-b,2*b
b,c=b-c,2*c
c,a=c-a,2*a
assert a==b==c==8
check('M0105-4',f'{(a+b+c)*scale}個')
big,small=min((a,b) for a in range(1,43) for b in range(1,a) if a*a-b*b==84)
check('M0106-4',f'{big}cmと{small}cm')
check('M0202-3',48*53+52*47)
rounding=[i for i in range(450,550) if ((i+5)//10+5)//10==6]
assert rounding==list(range(545,550))
check('M0207-4',f'{min(rounding)}〜{max(rounding)}の整数')
check('M0301-3','、'.join(str(i) for i in range(10) if (406+10*i)%3==0))
check('M0302-4',next(i for i in range(1,100) if factorial(10)%i==0 and
                     isqrt(factorial(10)//i)**2==factorial(10)//i))
bags=max(i for i in range(1,54) if len({q%i for q in (53,89,125)})==1)
check('M0304-4',f'{53%bags}個')
check('M0305-3',f"{unique(x for x in range(200,351) if all(x%d==0 for d in (8,12,15)))}個")
check('M0305-4',f"{sum(sum(t%d==0 for d in (6,10,15))==2 for t in range(1,61))}回")
check('M0306-4',3**20%7)
check('M0307-2','、'.join(str(x) for x in range(10,100) if x%5==3 and x%7==5))
check('R03-4',sum([x for x in range(1,110) if x%12==7 and x%18==13][:3]))
check('M0402-3','、'.join(f'{a}、{a+29*d}' for a,d in P(range(32),repeat=2)
                        if a+4*d==31 and a+12*d==79))
check('M0404-4',f"{unique(n for n in range(13) if sum(max(0,i-n) for i in range(1,13))==36)}枚ずつ")
check('M0405-3',list(itertools.chain.from_iterable(range(n,0,-1) for n in range(1,16)))[99])
check('M0407-3',f'{3*12+2*13}本')
check('M0501-4',f"{unique(a for a,b,c in itertools.combinations(range(1,25),3) if [a+b,a+c,b+c]==[17,21,24])}kg")
x = unique(n for n in range(11) if 2*(10-n)+5*n==32)
check('M0503-1',f'2点札{10-x}枚、5点札{x}枚')
y = unique(n for n in range(16) if 4*(15-n)-2*n==36)
check('M0503-2',f'{y}問')
z = unique(n for n in range(20) if 8*n+5*(19-n)-7==112)
check('M0503-3',f'{z}箱')
c,w,u=unique((c,w,u) for c,w,u in P(range(31),repeat=3)
             if c+w+u==30 and u==w+2 and 5*c-2*w==80)
check('M0503-4',f'{c}問')
for j,(height,width,area) in enumerate(((3,x,32-20),(6,y,60-36),(3,z,119-95),(12,w,140-80)),1):
    assert height*width==area
    item=bank[f'M0503-{j}']
    assert str(area) in item['lecture']['solution']
    assert f'{height}x' in item['otherMethods'][0]['solution']
    assert str(area) in item['otherMethods'][0]['principle']
n,low=unique((n,s) for n in range(3,100) for s in range(73)
             if 72*(n-2)+96==75*(n-1) and 72*(n-2)+s==69*(n-1))
check('M0504-4',f'{n}人、{low}点')
n,v=unique((n,v) for n,v in P(range(2,101),repeat=2)
           if n*v-84==(n-1)*(v-1) and n*v+60==(n+1)*(v-1))
check('M0505-4',f'{n}人、{v}点')
check('M0507-4',f"{unique(n for n in range(25) if n+2*(24-n)+24==22+21+19)}人")
check('M0603-3',f"{unique(a for a,b in P(range(315),repeat=2) if 3*a+2*b==940 and 2*a+3*b==860)}円")
check('M0604-4',unique(10*a+b for a,b in P(range(10),repeat=2) if a==2*b-1 and 9*(a-b)==27))
check('M0605-3',f"{unique(16-2*i for i in range(9) if 150*i+80*(16-2*i)==1250)}個")
a,b=unique((a,b) for a,b in P(range(1,17),repeat=2) if 5*a+8*b==100 and a+b<=16)
check('M0606-4',f'5個入り{a}袋、8個入り{b}袋')
check('R06-4','、'.join(f'{w}勝' for w,d in P(range(13),repeat=2) if 3*w+d==22 and 12-w-d>=2))
check('M0806-1',f'{(4+20)*100//300}％')
delta = (60*18+80*9)*(F(1,60)-F(1,80))*60
check('M1001-4',f'{delta//60}分{delta%60}秒')
check('M1103-2',f'{(380+120)//20}秒')
check('M1404-4',f'{24*(isqrt(4+5)-isqrt(4))//isqrt(4+5+7)}cm')
check('M1406-3',f"{float(F(8*8+6*6,2*8))}cm")
check('M1505-4',f'{isqrt(12**2+5**2)}m')
check('M1602-4',f"{unique(a for a in range(1,13) if 12%a==18%a==0 and (12//a)*(18//a)==24)}cm")
check('M1605-2',f'{3*3*6-2+4*3}cm²')
check('M1605-3',f"{sum(not(y==2 and (x==2 or z==2)) for x,y,z in P(range(5),repeat=3))}cm³")
check('M1608-3',f'{375*(125-27)//125}cm³')
check('M1703-4',f'{((200-50)*5+850+50*8)//200}cm')
check('M1705-4',f'{16*5*9-16*5*12//2}mL')
check('M1807-4','、'.join(f'{i}位{a}' for i,a in enumerate(unique(row for row in perms('ABCD')
     if row.index('B')>row.index('C') and row.index('A')<row.index('D') and
     sum((row[0]=='A',row[2]=='B',row[3]=='C',row[0]=='D'))==2),1)))
check('R18-5','、'.join(str(i) for i in range(1,6) if sum((i%2==1,i>3,i in (2,5)))==1)+'番')
print(len(checked),'distinct answers checked')
# A reference to an older alternative is kept for readers of the first edition.
# The primary lecture and otherMethods are the canonical list of methods.
source = (root / 'docs/math-methods.md').read_text(encoding='utf8')
index = (root / 'docs/math.md').read_text(encoding='utf8')
assert set(units) <= set(re.findall(r'M\d{4}', source)), 'missing research note'
for n in range(1, 19):
    path = f'data/math/{n:02}.json'
    lines = (root / path).read_text(encoding='utf8').splitlines()
    first = next(i for i, line in enumerate(lines, 1) if f'"R{n:02}-1"' in line)
    assert f'../{path}#L{first})' in index, path
counts = collections.Counter()
for key, item in bank.items():
    visual = item['questionVisual']
    assert visual is None or (isinstance(visual, str) and visual.strip() not in ('','-')), key
    assert item['question'].endswith(('。','？')), key
    assert not any(mark in item['question'] for mark in ('|','TODO','解法名','出題図')), key
    counts['diagrams'] += bool(visual)
    if 'hint' in item:
        assert item['hint'].strip() and item['hint'] not in item['question'], key
        counts['hints'] += 1
    main = item['lecture']
    assert main['benefit'].strip(), key
    others = item['otherMethods']
    assert isinstance(others, list)
    if main['alternative'] is not None:
        assert sum(m['solution']==main['alternative'] for m in others)==1, key
    methods = [main, *others]
    counts['methods'] += len(methods)
    counts['multiple'] += bool(others)
    counts['three_or_more'] += len(methods)>=3
    assert len({m['solution'] for m in methods}) == len(methods), key
    kinds = {m['kind'] for m in methods}
    assert '算数' in kinds and kinds <= {'算数','数学'}, key
    counts['both'] += len(kinds)==2
    for method in methods:
        for field in ('name','focus','reason','principle','solution','visual'):
            value = method[field]
            assert isinstance(value, str) and value.strip() not in ('','-','統合'), (key,field)
            assert not re.search('TODO|FIXME|�|仮置き中|算:|[|]',value), (key,field)
        if method is not main:
            ref = method['uses']
            assert isinstance(ref,list) and set(ref) <= set(units), key
            preview = key.startswith('M') and any(u > key[:5] for u in ref)
            assert bool(method.get('preview')) == preview, key
            counts['previews'] += preview
    if key.startswith('M0503-'):
        assert main['kind']=='算数' and '面積図' in main['name'],key
        assert all(v in main['visual'] for v in ('高さ','面積')),key
        assert any(m['kind']=='数学' and '方程式' in m['name'] and 'x' in m['solution']
                   and 'x' in m['principle'] for m in others),key
        assert item['question'] in index and main['solution'] in index,key
        assert all(m['solution'] in index for m in others), key
print(dict(counts))
# Verify self-contained chains of equalities, using exact rational arithmetic.
# Skip formulas containing letters, mixed numbers, percentages, ratios or remainders.
import ast
import operator
ops={ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv}
def calculate(expr):
    if isinstance(expr,ast.BinOp) and type(expr.op) in ops:
        return ops[type(expr.op)](calculate(expr.left),calculate(expr.right))
    if isinstance(expr,ast.UnaryOp) and isinstance(expr.op,ast.USub):
        return -calculate(expr.operand)
    if isinstance(expr,ast.Constant) and type(expr.value) in (float,int):
        return F(str(expr.value))
    raise ValueError
expressions=0
found=set()
for key,item in bank.items():
    for method in [item['lecture'], *item['otherMethods']]:
        for field in ('solution','reason','principle'):
            sentence=method[field]
            for match in re.finditer(r'[0-9.÷×＋−＝/()（）]+',sentence):
                raw=match[0]
                if '＝' not in raw or raw.startswith('＝') or raw.endswith('＝'):
                    continue
                before=sentence[:match.start()].rstrip()
                after=sentence[match.end():].lstrip()
                if re.search(r'[a-zA-Z：:²³％%対]$|余り$|[0-9]と$',before) or re.match(
                        r'(?!cm|kg|km|mL|m²|m³|m[。、のをにで]|g|L)[a-zA-Z：:²³％%対]|と\d|余[りる]|あまり|…|\.\.\.',after):
                    continue
                parts=raw.translate(str.maketrans('÷×＋−＝（）','/*+-=()')).split('=')
                try:
                    values=[calculate(ast.parse(part,mode='eval').body) for part in parts]
                except (SyntaxError,ValueError):
                    continue
                assert len(set(values))==1, (key,field,raw,sentence)
                expressions+=1
                found.add(key)
print(expressions, 'numeric equalities checked across', len(found), 'items')
