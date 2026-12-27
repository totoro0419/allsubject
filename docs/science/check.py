"""章別 Markdown、講義目次、内部リンク、各分野の答えを検査。Python 3.9 以降。"""
from pathlib import Path
from collections import Counter
import re
import subprocess
import sys
import unicodedata

ROOT = Path(__file__).resolve().parent
AREAS = [('SP','physics',13), ('SC','chemistry',13), ('SB','biology',17), ('SE','earth',15)]


def require(ok, *detail):
    if not ok:
        raise ValueError(' '.join(map(str, detail)))


def capture(pattern, text, key):
    result = re.findall(pattern, text, re.M)
    require(len(result) == 1, key, pattern, len(result))
    return result[0]


def unique(registry, value, key):
    norm = re.sub(r'[\s。？、?！!]+', '', unicodedata.normalize('NFKC', value))
    require(norm not in registry, '重複', key, registry.get(norm), value)
    registry[norm] = key


def validate():
    ids, cards, questions = {}, {}, {}
    index = (ROOT/'curriculum.md').read_text()
    count = Counter()
    intros, reviews = [], []
    linked = []
    for code, folder, size in AREAS:
        totals = Counter()
        chapters = sorted((ROOT/folder).glob('[0-9][0-9].md'))
        require(len(chapters) == size, folder, '章数')
        for i, path in enumerate(chapters):
            ch = code + f'{i:02}'
            require(path.stem == ch[-2:], path)
            text = path.read_text()
            title = capture(r'^# 第.部　.+　第'+str(i)+r'章　(.+)$',text,ch)
            require(f'[第{i}章　{title}]({folder}/{path.name})　{ch}' in index,ch,'目次')
            require('**既習**　' in text and '**図と動き**　' in text,ch)
            require(not re.search('TODO|FIXME|未記入|仮置き|�|\\.\\.\\.',text),ch)
            intro,axis = capture(r'^## 総論　'+ch+r'-O　(\d+)秒\n\n> (.+)$',text,ch)
            length = int(capture(r'^## 総復習　'+ch+r'-R　(\d+)秒$',text,ch))
            intros.append(int(intro))
            reviews.append(length)
            require(10<=int(intro)<=30 and 180<=length<=300,ch,'時間')
            lessons, rest = text.split('## 各論\n',1)[1].split('## 総復習　')
            recap, end = rest.split(f'## 章末総合　{ch}　全5問')
            require('**通して残す軸**　'+axis in recap,ch,'総論と復習')
            parts = re.split(r'^### ',lessons,flags=re.M)[1:]
            intervals = re.findall(r'^\*\*(\d+)　(\d+)〜(\d+)秒　',recap,re.M)
            require(len(intervals)==len(parts)+1==recap.count('**再構成**')==recap.count('> → '),ch,'総復習の構成')
            pos = 0
            for n,(k,a,b) in enumerate(intervals,1):
                require(int(k)==n and pos==int(a)<int(b),ch,'場面時刻')
                pos = int(b)
            require(pos==length,ch,'合計時間')
            kinds=[]
            for n, part in enumerate(parts,1):
                key = ch+f'{n:02}'
                unique(ids,key,key)
                kind, heading = capture(r'^'+key+r'　(知識|解法|実験・考察)｜(.+)$',part,key)
                kinds.append(kind)
                require(f'<a id="{key.lower()}"></a>' in text,key,'アンカー')
                ref = f'[{kind[0]}・{heading}]({folder}/{path.name}#{key.lower()})'
                require(index.count(ref)==1,key,'各論の目次')
                linked.append(ref)
                totals[kind]+=1
                if kind=='知識':
                    for label in ['① 観察と比較','② しくみ','③ 必須','理解の補助','図・①→②']:
                        require('**'+label in part,key,label)
                    flist = re.findall(r'^\| (S\w+-F\d+) \| (.+?) \| (.+?) \|$',part,re.M)
                    require(flist,key,'カードなし')
                    for j,(fid,q,ans) in enumerate(flist,1):
                        require(fid==key+f'-F{j:02}' and ans.strip(),fid)
                        unique(ids,fid,fid)
                        unique(cards,q,fid)
                        totals['カード']+=1
                elif kind=='実験・考察':
                    labels=['① 疑問','② 仮説','③ 予測','④ 条件・資料','⑤ 結果','⑥ 考察','ここからは言えない','図・④→⑥']
                    offsets=[part.index('**'+label) for label in labels]
                    require(offsets==sorted(offsets), key)
                    table = [line for line in part.splitlines() if line.startswith('|')]
                    require(len(table)>=3 and len(set(r.count('|') for r in table))==1,key,'表')
                    require(all(x.strip() for row in table for x in row.split('|')[1:-1]),key,'表の空欄')
                else:
                    sequence = re.findall(r'^#### (\S+)　(\S+)$',part,re.M)
                    expected = [(key+'-'+str(j),lvl) for j,lvl in enumerate(['例題','確認','応用','チャレンジ'],1)]
                    require(sequence==expected and '**① 原理**' in part and '**② 解き方**' in part,key)
            require('知識' in kinds and '実験・考察' in kinds,ch)
            require(re.findall(r'^#### (\S+)　(\S+)$',end,re.M)==[(ch+f'-E{n}',f'第{n}問') for n in range(1,6)],ch)
            for part in re.split(r'^#### ',text,flags=re.M)[1:]:
                pid, level=part.splitlines()[0].split('　')
                unique(ids,pid,pid)
                q = capture(r'^\*\*出題・停止\*\*　(.+)$',part,pid)
                require(q.endswith(('。','？','?')),pid,'問題文末')
                unique(questions,q,pid)
                labels = re.findall(r'^\*\*[①-⑤] (原理|解き方|着眼|解説|答え)\*\*　.+$',part,re.M)
                require(labels==(['原理','解き方'] if level=='例題' else [])+['着眼','解説','答え'],pid,labels)
                capture(r'^\*\*解説図・動き\*\*　(.+)$',part,pid)
                totals['章末' if '-E' in pid else '段階問題']+=1
            totals['章']+=1
        require(totals['章末']==5*size and totals['段階問題']==4*totals['解法'],folder)
        print(code,dict(totals))
        count.update(totals)
    require(sum(index.count(r) for r in linked)==len(re.findall('md#s[pcbe]\\d{4}',index)), '各論リンク数')
    for path in ROOT.rglob('*.md'):
        for link in re.findall(r'\]\(([^)]+)\)',path.read_text()):
            if link.startswith(('https://','http://')):
                continue
            file,_,anchor = link.partition('#')
            target = (path.parent/file).resolve() if file else path
            require(target.is_file(),path,link)
            if anchor:
                require(f'id="{anchor}"' in target.read_text(),path,link)
    print(dict(count),'各論',len(linked),'全問',len(questions),'総論',min(intros),max(intros),'復習',min(reviews),max(reviews),flush=True)
    for _,folder,_ in AREAS:
        subprocess.run([sys.executable,str(ROOT/folder/'verify.py')],check=True)


if __name__=='__main__':
    validate()
