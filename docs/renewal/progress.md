# 2026-12-26 制作記録
- 起点 847dadc。main と同一、作業開始時に差分なし。Pages 200、前回 Publish Allsubject 成功。既存57本、補講96本、演習425＋長文23＋大問24、カード730＋漢字読み書き2052を実測。
- 57単元を恒久IDとして残す。映像は単元内の独立した講義。担当境界と教材形式を studio/contract.md に定義。教科ごとに原稿と描画を分離。

## 統合と検査

1. 旅人算、月、物語、季節風の代表場面から再生、発問、字幕、章移動を組み立てた。学習、復習、テストを主要な移動先に整理した。
2. [講義別表](curriculum-coverage.csv)に264講義、[単元別台帳](content-inventory.csv)に全57単元を収録。科目ごとの原稿と描画を統合。旧問を残し、演習549問とカード274枚を加えた。
3. 文字の領域外への突出、選択肢、条件不足、発問前の答え、画面下端、チャプター移動と再開、分数・小数の同値判定を点検して修正した。全講のプレイヤーをブラウザで開き、旧版からの更新と単体HTMLも検査した。
4. 配信の構成を main の Publish Allsubject ワークフローに一本化。ビルド、検査と台帳照合を終えてから静的ファイルを公開する。ビルドした教材識別子は ba8f592e688b4175。公開結果は [Actions](https://github.com/totoro0419/allsubject/actions/workflows/pages.yml) で対象コミットごとに参照できる。

[収録範囲](curriculum.md) ・ [教育設計](education-design.md) ・ [再生](animation-system.md) ・ [画面設計](design-system.md) ・ [移行](migration.md) ・ [検査](verification.md) ・ [出典](references.md) ・ [残件](remaining.md)

## 公開後の再点検と改稿

初回の映像版 933cb17 では、選択肢が開いている間の図の見やすさと、導入から考え方へ進む説明が不足していた。既存の演習、カードと映像IDを引き継ぎ、全264講で冒頭とそれ以降の原稿を変更した。場面数は算数・方程式653、理科474、国語483、社会548。計2158場面。

- [教育設計](education-design.md)に改稿例、[画面設計](design-system.md)に発問時の配置を記録。
- [移行](migration.md)に旧版からの再開と復習、[検査](verification.md)に全発問のブラウザ検査を追記。
