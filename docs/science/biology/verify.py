"""生物の解法9組と章末の数値解を、独立に計算し章別原稿の答え欄と照合する。"""
from fractions import Fraction as F
from itertools import accumulate, product
from pathlib import Path
import re


def only(values):
    (one,) = values
    return one


def reach(temps):
    return next(day for day, value in enumerate(accumulate(temps), 1) if value >= 250)


def verify():
    # 倍率×視野径は一定。小数の丸めを避け、直径内に収まる候補を列挙する。
    fit = max(k for k in (10, 20, 40, 60) if 3 * F('0.12') * k <= 16)
    # 発芽数は両方とも整数。25組などを仮定せず、全ての配分を試す。
    a = only(x for x in range(51) if 80*x + 60*(50-x) == 3600 and x % 5 == 0)
    # 表・裏・他を各0〜13gの範囲で列挙し、空でないことと一意性を確認。
    def split(total, sealed_top, sealed_bottom=None, other=None):
        return only((u,v,w) for u,v,w in product(range(total+1), repeat=3)
                    if u+v+w == total and v+w == sealed_top
                    and sealed_bottom in (None, u+w) and other in (None, w))
    if split(9,7,3,1) != (2,6,1):
        raise ValueError('蒸散の実験表を再確認')
    sun = only(h for h in range(25) if 5*h - 3*(24-h) == 16)
    warm = only(x for x in range(11) if 25*x + 20*(10-x) == 230)
    bright_area = only(x for x in range(101) if 8*x + 3*(100-x) == 570)
    answers = {
        0: [(F(18,40),), (F(20,10),), (F(20,20*5),), (fit,)],
        2: [(100*F(24,30),100*F(18,20)), (100*(1-F(6,40)),), (F(20*60+80*90,100),), (a,50-a)],
        3: [(7-1,), (4-1,), split(12,9,other=2)[:2], (split(13,10,5)[2],)],
        4: [(5+3,), (4-1,), (sum([6]*10 + [-2]*14),), (sun,)],
        9: [(reach([25]*15),), (reach([24]*15),), (reach([20]*4+[25]*11),),
            (warm, reach([20]*(10-warm)+[25]*warm+[20]))],
        11: [(F(60*75,1000),), (F(4200,70),), (F(80*30*120,15*1000),), (F(5*10,4),)],
        12: [(2000+300-1000,), (2600-2400,), (100*(1-F("1.5")/150),), (F(120,2)*F(2,3),)],
        15: [(sum((3,6,5,2))*30,), (30//6,30*10), (80*6+20*2,F(4*6+2,5)), (bright_area,)],
        16: [(F(12-6,2),), (8-5,), (F(9-3,2*3),), (5+2,5-1)]
    }
    # 章末。判定や理由は数値だけでは検証できない。
    spiders = only(s for s in range(13) if 8*s + 6*(12-s) == 82)
    time = (F('2.5')-F('1.7'))/(10-6)
    uptake = [-2,0,3,3]
    flat = only((j,j+1) for j in range(1,len(uptake)) if uptake[j-1] == uptake[j])
    ends = {
        (0,3): (F(10*20,15*10),),
        (2,5): (19-18,19-10,10),
        (3,3): (8-2,), (3,5): (F(2,4),),
        (4,4): (uptake.index(0)+1,*flat),
        (4,5): (12-4-5,),
        (6,5): (*[h for h in range(25) if 10 < h <= 12],11),
        (8,4): (spiders,), (8,5): (16-7,),
        (10,4): (F(6*8,6*4),),
        (11,1): (F(500*(21-16),100),), (11,4): ((20-15)*20,),
        (11,5): (F(120*75,75*60),1),
        (12,4): (F((300-280)*60,1000),),
        (13,5): (1,time,F('2.5')-10*time),
        (14,4): (2**4,F(1,2**4)),
        (15,4): (5000*F(1,5)**2,), (15,5): (F(12,10),F(16,20)),
        (16,4): (18*6+30*3,),
        (16,5): (min(h for h in range(25) if (9-4)*h >= 4*(24-h)),)
    }
    signs = {
        (0,4): (40 * F(10,20)**2 == 10, '必要ない'),
        (6,3): (max(23-18,8-0) < 12, '花芽をつくらない'),
        (7,2): (abs(40-40) < abs(25-16), 'イ。'),
        (7,5): (len(set(zip([1,1,0,0],[1,0,1,0]))) == 4, 'どちらからでも'),
        (9,5): (24>18 and F(24,30)<F(18,20), '数はア、割合はイ')
    }
    count = 0
    decisions = 0
    for chapter in range(17):
        data = Path(__file__).with_name(f'{chapter:02d}.md').read_text(encoding='utf8')
        blocks = re.split(r'^#### SB\d+(?:-E|-)(\d+)　([^\n]+)\n',data,flags=re.M)
        for i in range(1,len(blocks),3):
            pos, name, body = blocks[i:i+3]
            j = int(pos)
            if name in ('例題','確認','応用','チャレンジ'):
                expected = answers[chapter][j-1]
            else:
                expected = ends.get((chapter,j))
            ans = re.search(r'^\*\*\S+ 答え\*\*　(.+)$',body,re.M).group(1)
            if expected is None:
                if (chapter,j) in signs:
                    condition, text = signs[(chapter,j)]
                    if not condition or text not in ans:
                        raise ValueError((chapter,name,ans,text))
                    decisions += 1
                continue
            observed = tuple(F(n) for n in re.findall(r'[0-9]+(?:\.[0-9]+|/[0-9]+)?',ans))
            if observed != expected:
                raise ValueError((chapter, name, ans, expected))
            count += 1
    if count != 4*len(answers)+len(ends) or decisions != len(signs):
        raise ValueError(f'照合できた答え欄は{count}問。章記号や書式も確認する。')
    print(f'生物　解法{4*len(answers)}問＋章末{len(ends)}問の数値欄、章末{decisions}問の判定を照合。蒸散の実験表を再計算。')


if __name__ == '__main__':
    verify()
