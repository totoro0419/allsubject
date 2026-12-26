# Allsubject

中学受験の算数・国語・理科・社会を日本語で学ぶ、静的なWebアプリです。

[公開先](https://totoro0419.github.io/allsubject/) ・ [教材台帳](coverage.md) ・ [開発と検証の記録](PROGRESS.md)

## はじめに

- 「今日」で時間の目安を選んで開始。期限の来たカードがあれば先に復習し、講義・例題・演習に進みます。「学ぶ」から好きな単元を直接開くこともできます。
- 算数は図や差の考え方で学べます。一次方程式と連立方程式には独立した講義と別解があります。右上の設定から方程式を隠せます。
- 「復習」のカードはタップで答えを表示。左は誤答、上は曖昧、右は正解。判定ボタンも使えます。漢字は読みと書きを別に記録します。
- 「テスト」は教科、難度、時間、問題数を選択。記述は解答例との自己照合です。短答で別表記が正解と認識されない場合、通常演習では自己採点に変更できます。
- 「記録」から模試の記録や家族の課題指定、バックアップに進めます。学習記録は同じブラウザ内に保存します。家族画面は同一端末での共同利用を想定しています。クラウド送信・アカウント登録はありません。
- オンラインで初回アクセス後、設定画面で教材が保存済みになったことを確認してください。外部資料の参照には通信が必要です。ホーム画面追加や保存領域の扱いはブラウザによって異なります。サイトデータを消す前に記録を書き出してください。

## 教材と資料

[算数](math-notes.md) ・ [国語](jp-notes.md) ・ [理科と社会](rs-notes.md)

白地図は [MapSVG](https://mapsvg.com/maps/japan) を基に [@svg-maps/japan 2.0.0](https://www.npmjs.com/package/@svg-maps/japan) で整形された地図データを使用。教材用に配色・番号・日本語地名を追加。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。離島を含めた正確な境界確定の用途には適しません。

## 実行と更新

ビルドやサーバー側の処理は不要です。ルートで `python3 -m http.server 8080` を起動し、http://localhost:8080/ を開きます。PWAにはHTTPSまたはlocalhostが必要です。配信するファイルを変更したら sw.js のキャッシュ名を更新します。main を開発元とし、配信用の gh-pages には同じコミットを反映。公開設定はブランチのルートを指定します。

検査には Node.js、Python 3、Playwright と Chromium を使用します。browser-check.py はプロジェクトを一時フォルダーの /allsubject/ で配信し、新規のブラウザ環境で検査します。環境変数 CHROME で実行ファイルを指定できます。

```sh
node tests/audit.cjs
python3 tests/verify_numbers.py
python3 tests/verify_challenges.py
python3 browser-check.py
python3 tests/standalone.py
```

最後のコマンドは単体HTML版を出力します。単体版とWeb版で記録を移すときは、書き出し・読み込みを利用します。
