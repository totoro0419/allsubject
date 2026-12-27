"""社会の原稿を再点検する。標準ライブラリのみ。-O は使わない。"""
from pathlib import Path
from collections import Counter
import re
import unicodedata as ud

root = Path(__file__).resolve().parent
if not __debug__:
    raise RuntimeError("assert を有効にしてください")
parts = {"G": ("地理", 17), "H": ("歴史", 21), "C": ("公民", 10)}
index = (root / "curriculum.md").read_text(encoding="utf8")
ids, questions, problems = set(), set(), set()
totals, choices = Counter(), Counter()
times = {"総論": [], "各論": [], "復習": []}
texts = {f: f.read_text(encoding="utf8") for f in root.rglob("*.md")}


def unique(group, s):
    t = re.sub(r"[\s。?？]+", "", ud.normalize("NFKC", s))
    assert t and t not in group, s
    group.add(t)


for f, text in texts.items():
    assert not any(x in text for x in ("TODO", "TBD", "undefined", "�", "【】")), f
    assert text.count("【") == text.count("】"), f
    for href in re.findall(r"\]\(([^)]+)\)", text):
        if href.startswith("https://"):
            continue
        name, _, anchor = href.partition("#")
        file = (f.parent / name).resolve()
        assert file.is_file(), (f, href)
        if anchor:
            assert f'id="{anchor}"' in texts[file], (f, href)

for p, (name, count) in parts.items():
    sub = Counter()
    assert len(list((root / name).glob("*.md"))) == count
    for n in range(count):
        code = f"{p}{n:02}"
        doc = texts[root / name / f"{code}.md"]
        assert f"第{n}章" in doc.splitlines()[0]
        top, body, review, exercises = re.split(r"^## [①②③④] ", doc, flags=re.M)[1:]
        sub["章"] += 1
        times["総論"].append(int(re.search(r"-O　(\d+)秒", top)[1]))
        assert re.search("^> (.+)", top, re.M)[1] == re.search("^> (.+)", review, re.M)[1]
        length = int(re.search(r"-R　(\d+)秒", review)[1])
        assert sum(map(int, re.findall(r"\*\*R(?:\d+|終)　(\d+)秒", review))) == length
        times["復習"].append(length)
        lessons = re.split(r"^### ", body, flags=re.M)[1:]
        assert 3 <= len(lessons) == len(re.findall(r"^\*\*R[1-9]　", review, re.M)), code
        for j, lesson in enumerate(lessons, 1):
            uid = f"{code}{j:02}"
            assert lesson.startswith(uid+"　") and f"#{uid.lower()})" in index
            assert f"**既習**　{uid}" in review
            sub["各論"] += 1
            duration = int(re.search(r"　(\d+)秒", lesson)[1])
            scenes = re.findall(r"\*\*([ABC])　(\d+)秒\*\*\n\n> (.+)", lesson)
            assert "".join(x for x, _, _ in scenes) == "ABC", uid
            assert sum(int(t) for _, t, _ in scenes) == duration
            assert all(lesson.count(marker) == 3 for marker in ("**図・動き**","**既習**","**必須**","**補助**"))
            times["各論"].append(duration)
            cards = re.findall(r"^\| (\w+-F\d+) \| ([^|]+) \| ([^|]+) \|$", lesson, re.M)
            assert cards and len(cards) == lesson.count("-F"), uid
            for i, (key, q, a) in enumerate(cards, 1):
                assert key == f"{uid}-F{i:02}" and a.strip()
                unique(ids, key)
                unique(questions, q)
                sub["カード"] += 1
        exams = re.split(r"^### ", exercises, flags=re.M)[1:]
        assert len(exams) == 5, code
        assert len({e.splitlines()[0].split("　")[1] for e in exams}) >= 3
        for i, exam in enumerate(exams, 1):
            assert exam.startswith(f"{code}-E{i}　")
            for tag in ("出題｜停止","解説｜着眼","図・動き","解説｜判断","必須","補助"):
                assert f"**{tag}**" in exam, (code, i, tag)
            q, why, reason, answer = re.findall("^> (.+)", exam, re.M)
            unique(problems, q)
            assert answer.startswith("答え　") and answer[3:].strip()
            assert re.search(r"\*\*既習\*\*　(\w+)", exam)[1] in body
            if exam.splitlines()[0].endswith("四択"):
                assert all(q.count(c+" ") == 1 for c in "アイウエ"), q
                assert answer[3:] in list("アイウエ")
                choices[answer[3:]] += 1
            sub["演習"] += 1
    totals.update(sub)
    print(name, dict(sub))

for kind, (lo, hi) in zip(times, [(10, 30), (60, 180), (180, 300)]):
    values = times[kind]
    assert min(values) >= lo and max(values) <= hi
    print(kind, len(values), min(values), max(values), sum(values), "秒")
print("四択", dict(choices))
print("合計", dict(totals))

