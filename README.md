# Allsubject

中学受験の算数・国語・理科・社会を日本語で学ぶ、静的なWebアプリです。

[公開先](https://totoro0419.github.io/allsubject/) ・ [教材台帳](docs/renewal/curriculum.md) ・ [開発と検証の記録](docs/renewal/progress.md)

## はじめに

- 「学習」で教科・単元を選び、映像授業を再生します。画面の下の「自分で解く」で授業とつながる演習へ進みます。57単元・264授業、固定演習1021問、カード3056枚。各項目の内訳は教材台帳で確認できます。
- [旅人算](https://totoro0419.github.io/allsubject/#watch/M10-meet) ・ [月の満ち欠け](https://totoro0419.github.io/allsubject/#watch/R10-moon) ・ [心情変化](https://totoro0419.github.io/allsubject/#watch/J07-text1) ・ [季節風と山の両側](https://totoro0419.github.io/allsubject/#watch/S02-wind)
- 発問でいったん停止し、図の右か下に選択肢が出ます。長文の問いでは「本文を読み返す」を開けます。図を見直す、選んだ答えの理由を確かめる、章を移動する、原稿を読むといった操作ができます。端末に日本語の合成音声がないときは字幕で進みます。単元名を伏せた練習は「第一手を考える」から始めます。
- 算数は図や差の考え方で学べます。一次方程式と連立方程式には独立した講義と別解があります。右上の設定から方程式を隠せます。
- 「復習」のカードはタップで答えを表示。左は誤答、上は曖昧、右は正解。判定ボタンも使えます。漢字は読みと書きを別に記録します。
- 「テスト」は教科、難度、時間、問題数を選択。記述は解答例との自己照合です。短答で別表記が正解と認識されない場合、通常演習では自己採点に変更できます。
- 「記録」から模試の記録や家族の課題指定、バックアップに進めます。学習記録は同じブラウザ内に保存します。家族画面は同一端末での共同利用を想定しています。クラウド送信・アカウント登録はありません。
- オフライン学習には、通信できる間に設定の「全単元をオフライン用に保存」を実行し、57 / 57 を確認します。教材の更新後は再保存してください。外部資料の参照には通信が必要です。ホーム画面追加や保存領域の扱いはブラウザによって異なります。サイトデータを消す前に記録を書き出してください。

## 教材と資料

[算数](math-notes.md) ・ [国語](jp-notes.md) ・ [理科と社会](rs-notes.md)

白地図は [MapSVG](https://mapsvg.com/maps/japan) を基に [@svg-maps/japan 2.0.0](https://www.npmjs.com/package/@svg-maps/japan) で整形された地図データを使用。教材用に配色・番号・日本語地名を追加。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。離島を含めた正確な境界確定の用途には適しません。

## 実行と更新

Node.js 22以降とPython 3を用意し、リポジトリのルートで次を実行します。初回と教材変更後にはビルドが必要です。生成された movies は配信用です。原稿は studio にあります。

```sh
node studio/build.mjs
python3 -m http.server 8080
```

http://localhost:8080/ を開きます。PWAにはHTTPSまたはlocalhostが必要です。公開時は main への反映で [GitHub Actions](.github/workflows/pages.yml) が検査と生成を行い、GitHub Pages にデプロイします。教材を変更した場合は生成された2つのCSVもコミットします。

## 検査

ブラウザ検査には Python の Playwright と Chromium を使用します。環境変数 CHROME で実行ファイルを指定できます。更新試験は Python 3.12以降と旧コミットを含む履歴が必要です。

```sh
node tests/audit.cjs
python3 tests/verify_numbers.py
python3 tests/verify_challenges.py
node tests/films.mjs
node tests/numeric-answer.mjs
python3 tests/verify_math_films.py
node tests/science-movies.mjs
node studio/social-verify.mjs
python3 tests/movie-browser.py --boards
python3 tests/playback.py
python3 tests/upgrade.py
python3 tests/upgrade-films.py
python3 tests/questions.py --every
QUESTION_VIEW=360x800 python3 tests/questions.py --every
QUESTION_VIEW=800x360 python3 tests/questions.py --every
python3 browser-check.py
```

ビルド後に `python3 tests/standalone.py /tmp/Allsubject.html` で全教材を含む単体HTMLを出力できます。Web版と記録を移すときは書き出し・読み込みを利用します。[制約と残件](docs/renewal/remaining.md)も参照してください。
