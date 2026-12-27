"""地学原稿を組版後に検査。問題の定数を手で写した独立計算と解答欄を突き合わせる。"""
from itertools import permutations
from math import acos, degrees, radians, tan
from pathlib import Path
import re

root = Path(__file__).resolve().parent
answers = {}
for i in range(15):
    doc = (root / f"{i:02}.md").read_text(encoding="utf-8")
    for item in re.split(r"^#### ", doc, flags=re.MULTILINE)[1:]:
        key = item.split()[0]
        answer = re.search(r"^\*\*[^*]*答え\*\*　(.+)$", item, re.MULTILINE)
        if not answer:
            continue
        suffix = key.split("-")[-1]
        if suffix.isdigit():
            # 章内の最初の4題。追加の演習は見落とさないよう別の番号を指定する。
            suffix = int(suffix)
        if (i, suffix) in answers:
            raise ValueError(f"同じ章の演習に別の識別が必要 {key}")
        answers[i, suffix] = answer.group(1)
checked = set()


def test(chapter, number, *parts):
    key = chapter, number
    actual = answers[key]
    for value in parts:
        token = str(value)
        # 5 を 15 と読み違えない。小数点を含む場合も数の両端を区切る。
        pattern = (r"(?<![0-9.])" if token[0].isdigit() else "") + re.escape(token)
        if token[-1].isdigit():
            pattern += r"(?![0-9.])"
        if not re.search(pattern, actual):
            raise ValueError(f"{key} {token} が正答欄 {actual} にない")
    checked.add(key)


def four(chapter, *items):
    for n, parts in enumerate(items, 1):
        test(chapter, n, *(parts if isinstance(parts, tuple) else [parts]))


def hm(minutes):
    return f"{minutes // 60}時{minutes % 60:02}分"


# 物差し・空気・降水。体積を変えずに凝結分を除いた後の湿度差も別々に計算。
four(0, 4 * 25000 // 100, 150000 // 50000, 60 * 100 // 1200, f"{80000 // (5 * 100 // 125) // 10000}万分の1")
test(0, "E2", 4 // 2)
test(0, "E5", 130 - 18 - 105)
four(1, round(17.3 * 60 / 100, 2), round(9.2 * 100 / 23), round(3 * 23 * .60 - 3 * 9.4, 1),
     round(100 * (9.4 + 4.2 / 2) / 23 - 100 * 9.4 / 23, 1))
test(1, "E1", "昼" if 17.3 * .6 > 9.4 * .9 else "朝")
test(1, "E4", round(12.8 * 100 / 17.3))
test(1, "E5", (28 - 12) - (23 - 16))
four(2, 12 * 8, 90 // 6, (5 * 40 * 8 + 12 * 40 * 8) // 10, 180 // (15 * 6 // 10 - 3))
test(2, "E3", 25 * 4 * 10 // 100)
four(3, "道B" if 4 / 40 > 8 / 100 else "道A", (5 - 1) * 4 * 20 // 80, 12 * 100 // 150, 2 * 60 * 2 / (4 * 40))

# 雨の移流・水の収支・鍵層の標高
four(4, hm(14 * 60 + 60 * 60 // 40), 90 * 60 // 90, (f"{10 + (30 + 45 * 60 // 30) // 60}時", 150 * 30 // 60), 80 * 3 // 2 - 80)
four(5, round(5 * .4 * 2), 540 / (60 * 6), 8 * 15 // 30, round((4 * 1.2 * 300 - 3 * 300) * 100 / 600))
test(5, "E5", 2 * 10**6 * 10 * 3 // (1000 * 10 * 120))
four(6, 8 + 72 - 65, (80, (80 - 75) - (14 - 11)), 55 - (2 * 38 - 42), 62 - (48 + 57 - 54))
test(6, "E5", "残らない" if ((90 - 20) + (80 - 15)) / 2 > 67 else "残る")

# 火成岩の条件を列挙。最後の色の条件をあえて使わずに一意性を確認。
deep = {"花こう岩", "せん緑岩", "斑れい岩"}
dark = {"玄武岩", "斑れい岩"}
middle = {"安山岩", "せん緑岩"}
def only(s):
    if len(s) != 1:
        raise ValueError(s)
    return next(iter(s))

abc = only([(a, b, c) for a, b, c in permutations(["流紋岩", "安山岩", "せん緑岩"])
            if a not in deep and b not in deep and {b, c} == middle])
abcd = only([(a, b, c, d) for a, b, c, d in permutations(["花こう岩", "安山岩", "玄武岩", "斑れい岩"])
             if {a, b} == dark and {b, c} <= deep])
four(7, only(deep - dark - middle), only(dark - deep), "、".join(k + "は" + v for k, v in zip("甲乙丙", abc)),
     "、".join(k + v for k, v in zip("ABCD", abcd)))

# 地震。二本の到着時刻の直線を逆にたどって交点を求める。
def distance(t, p, s):
    return round(t * p * s / (p - s))


start = 10 * 3600 + 6 - 48 * (16 - 6) // (108 - 48)
# (16−t)/(10−t)=(32−t)/(20−t) を満たす共通出発秒を列挙
origin = only([t for t in range(-120, 10) if (16 - t) * (20 - t) == (32 - t) * (10 - t)])
four(8, distance(8, 6, 3), 72 // 4 - 72 // 6, hm(start // 60) + f"{start % 60}秒",
     (f"12時00分{origin:02}秒", 60 * (16 - origin) // (10 - origin)))
test(8, "E4", 40 // 4 - 5, 5 - 12 // 4)

# 経度と南中、地軸の傾き。日長は大気差等を除いた平行光の円模型で検算。
four(9, hm(12 * 60 - 5 * 4), hm(11 * 60 + 56 + 3 * 4), (12 * 60 + 10 - 11 * 60 - 42) // 4, 41 - (58 - 6 * 4))
if [round(10 / tan(radians(a)), 1) for a in (30, 45, 60)] != [17.3, 10.0, 5.8]:
    raise ValueError("影の長さ")
test(9, "E2", hm(9 * 60 - 10 * 120 // 8))
test(9, "E3", round(6 * 1.2 / .8))
test(9, "E5", 135 + (52 - 48) // 4)


def altitude(latitude, solar):
    return round(90 - abs(latitude - solar), 1)


latitudes = [d / 10 for d in range(-900, 901) if altitude(d / 10, 23.4) == 80]
four(10, altitude(35, 23.4), altitude(35, -23.4), altitude(90 - 52, 23.4), tuple(latitudes))
test(10, "E2", round(altitude(40, 23.4) - altitude(-40, 23.4), 1))
rise, sunset = 4 * 60 + 40, 19 * 60 + 10
test(10, "E4", hm((rise + sunset) // 2), hm(sunset - rise).replace("時", "時間"))
daylight = 8 * degrees(acos(-tan(radians(35)) * tan(radians(23.4))))
if abs(daylight - 860) > 5:
    raise ValueError("夏至日長")

# 月の南中・星の移動・太陽系の縮尺と距離
third = 21 * 60 + 40 + 3 * (1440 + 50)
four(11, 12 + 90 // 15, ((0 - 6) % 24, 6), 12 - 45 // 15 + 6, "月火水木金土日"[third // 1440] + "曜日" + hm(third % 1440))
test(11, "E5", 90 / (13 - 1), 360 // (13 - 1))
four(12, (21 * 60 - 30 * 4) // 60, (20 * 60 + 15 * 4) // 60, (20 - (22 - 45 // 15), 15),
     only([d for d in range(-60, 61) if (21 * 60 - d * 4) % 1440 == 18 * 60 + 40]))
test(12, "E1", 3 * 15)
test(12, "E4", (42 - 32) * 111)
test(12, "E5", 60 // 15, 30)
ten_thousands = 15000 * 18 // 25
four(13, 10 * 78 // 15, f"{ten_thousands // 10000}億{ten_thousands % 10000}万", (23 - 15, 23 + 15),
     only([r for r in range(1, 25) if 25 + r == 4 * (25 - r)]))
minutes, seconds = divmod(15000 // 30, 60)
test(13, "E4", f"{minutes}分{seconds}秒", (78000 - 15000) // (30 * 60))

# 総復習
flow = 3 * 10**6 * .012 / 4 / 3600
fill = 36000 // (600 - 200)
four(14, (9 * 60 + 60 * 60 // 30) - (10 * 60 + 30), (45 * 60 // 90, 10),
     (f"{flow}m³", f"{flow / 1}m²"), (hm(9 * 60 + fill), 120 * (600 - 200) - 36000))
test(14, "E2", distance(5, 6, 4))
test(14, "E4", 90 - 55)
delay = 6 * (50 + 4)
test(14, "E5", f"{delay // 60}時間{delay % 60}分")
if len(answers) != 15 * (4 + 5) or len(checked) != 82:
    raise ValueError("設問・検算の対象数を確認")
print(f"地学　解答欄と照合 {len(checked)}問（解法 {sum(isinstance(k[1], int) for k in checked)}問を含む）")
