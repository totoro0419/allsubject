# 第Ⅳ部　地学の照合資料と検証

[講義一覧](../curriculum.md)　[検算](verify.py)

2026年12月27日。出題範囲は[Ｚ会の中学受験理科の分野別解説](https://www.zkai.co.jp/exam-navi/el/el-method/cl-21-01/)の地学の項目と、各章の題材を照らし合わせた。方位と等高線、日長、月と星の動き、川の地形は社会の地理や算数の比・速さとの接点にもなる。観測の手順を最初に置き、天体では地上の視点を作ってから地球の外へ出る。

数値を使う設問と実験結果は、明記した模型の条件で考えるための独自の教材値。特定の日の実況、予報、実測を報告するものではない。画像や設問の転載はない。

## 何を確かめたか

| 章 | 主な照合資料 | 原稿への反映 |
|---|---|---|
| SE00 | 国土地理院 [等高線](https://www.gsi.go.jp/KIDS/KIDS07.html) | 上から見た等高線と、同じ地点での高さを移した断面を対にした。斜面の距離と水平距離を区別する。 |
| SE01 | 気象庁 [気温・湿度の用語](https://www.jma.go.jp/jma/kishou/know/yougo_hp/kion.html)・[地上気象観測](https://www.jma.go.jp/jma/kishou/know/chijyou/surf.html)、仙台管区気象台 [湿度を測る器械](https://www.data.jma.go.jp/sendai/knowledge/sokki/detail_sokki4.html) | 相対湿度の分母と乾湿計の温度差。気温の測定では日射と通風の両方を扱い、学校の百葉箱と通風筒を分けた。 |
| SE02 | 気象庁 [雲の形](https://www.jma.go.jp/jma/kids/kids/faq/a2_14.html)・[フェーン現象](https://www.jma.go.jp/jma/kishou/know/faq/faq3.html)・[雷から身を守るには](https://www.jma.go.jp/jma/kishou/know/toppuu/thunder4-3.html) | 十種雲形と持続する雨・局地的な雨。山越えの例では乾いた区間と水滴が生じる区間を区別。後者の温度変化率は一定値を暗記させない。 |
| SE03 | 気象庁 [風が吹く仕組み](https://www.data.jma.go.jp/sendai/knowledge/kyouiku/yoho/a_kaze_ws.pdf)・[低気圧の渦](https://www.jma.go.jp/jma/kids/kids/faq/a4_31.html)・[天気図の記号](https://www.jma.go.jp/jma/kids/kids/faq/a5_51.html) | 圧力の差による力と実際の流れを別の矢印にした。北半球、地表付近、大きな気圧配置の条件を明示。 |
| SE04 | 気象庁 [前線](https://www.jma.go.jp/jma/kids/kids/faq/a5_28.html)・[季節予報の用語](https://www.jma.go.jp/jma/kishou/books/kisetutext/25/chapter6.pdf)・[台風の定義](https://www.jma.go.jp/jma/kishou/know/typhoon/1-1.html)・[台風に伴う雨](https://www.jma.go.jp/jma/kishou/know/typhoon/3-1.html)、釧路地方気象台 [冬の天気](https://www.data.jma.go.jp/kushiro/bosai/season/KushiroWinter.html) | 進む側の気団と持ち上がる空気を区別。相対的な温度・湿り気で気団を整理し、台風から離れた前線で大雨になる場合を含めた。 |
| SE05 | 国土交通省 [川の流れと地形](https://www.skr.mlit.go.jp/tokushima/river/event/yoshikouza/no05/text05-1-3.pdf)・[川の見方と流域の地形](https://www.cbr.mlit.go.jp/kawatomizu/tashizen/data/kawa_sodate.pdf) | 侵食・運搬・堆積を一つの流路で追う。上流・下流だけで粒径や地形を決めない。流量には断面平均流速を使う。 |
| SE06 | 産総研 地質調査総合センター [化石からわかること](https://www.gsj.jp/data/openfile/no0427/pl_8.pdf)・[仙山線沿線地質ガイド](https://www.gsj.jp/data/openfile/no0563/gsj_openfile_563jp.pdf) | 化石から読み取る時代と環境を区別する。運び直された化石、逆転・侵食・断層がある地層の扱いに注意した。 |
| SE07 | 産総研 地質標本館 [岩石の分類](https://www.gsj.jp/Muse/QR/hyohon/Rock/set-clasR.htm)・[火山の噴火](https://www.gsj.jp/Muse/kids/read/FullscreenBookBlock/volcano.html) | 灰が堆積した凝灰岩を火成岩と区別。火成岩を組織と色で整理する問題では、典型標本の候補を限定した。 |
| SE08 | 気象庁 [地震・津波・火山を知る](https://www.jma.go.jp/jma/kishou/know/svd/text/chapter_2.html)・[緊急地震速報のしくみ](https://www.jma.go.jp/jma/kishou/know/jishin/eew/shikumi/shikumi.html)・[津波](https://www.jma.go.jp/jma/kishou/know/faq/faq26.html)・[地震](https://www.jma.go.jp/jma/kishou/know/faq/faq7.html) | 震源域と震源、マグニチュードと震度を区別。揺れが速報より早い場合や後の津波が高くなる可能性も扱う。 |
| SE09・10 | 国立天文台 [時刻と地球の運動](https://eco.mtk.nao.ac.jp/koyomi/wiki/BBFEB9EF2FC3CFB5E5A4ACA4DEA4EFA4EBA4C8BBFEA4ACA4E1A4B0A4EB.html)・[太陽の南中高度](https://www.nao.ac.jp/faq/a0109.html)・[観察時の注意](https://www.nao.ac.jp/astro/basic/solar-eclipse-obs.html) | 時計の正午と南中を分離。最高高度は真上からの角度の大きさを引くので、熱帯でも90°を超えない。太陽直視は避け、影と記録画像を使う。 |
| SE11 | 国立天文台 [月の見え方](https://www.nao.ac.jp/faq/a0201.html)・[周期](https://eco.mtk.nao.ac.jp/koyomi/wiki/B7EEA4CECBFEA4C1B7E7A4B12FBCFEB4FC.html)・[月食の条件](https://eco.mtk.nao.ac.jp/koyomi/wiki/B7EEBFA92FBEF2B7EF.html)・[潮汐](https://eco.mtk.nao.ac.jp/koyomi/wiki/C4ACBCAE2FC2E7C4ACBEAEC4AC.html) | 恒星月と朔望月を分け、月齢と南中時刻は概数で示した。満ち欠け・食・潮汐を別の仕組みとして扱った。 |
| SE12 | 国立天文台 [季節の星座](https://eco.mtk.nao.ac.jp/koyomi/wiki/B5A8C0E12FB5A8C0E1A4CEC0B1BAC2.html)・[星の明るさと等級](https://paofits.nao.ac.jp/MklDocuments/tutorial/M45/M45TG.pdf)、札幌市青少年科学館 [星座早見盤](https://www.ssc.slp.or.jp/stargazing/advanced) | 日付と時計によるずれを同じ単位に変える。等級、色、星の並び、方位を切り分けた。 |
| SE13 | 国立天文台 [惑星・準惑星](https://www.nao.ac.jp/new-info/planet.html)・[金星の満ち欠けと等級](https://eco.mtk.nao.ac.jp/koyomi/topics/html/topics2007.html) | 軌道と天体のつくりは別の分類軸。金星の見かけの直径と欠け方は距離と角度に分けて考える。 |
| SE14 | 気象庁 [温室効果ガス](https://www.jma.go.jp/jma/kishou/know/ghg/term_ghg.html)・[オゾン層](https://www.jma.go.jp/jma/kishou/know/env/ozonehp/3-25ozone_depletion.html)、環境省 [酸性雨のモニタリング](https://www.env.go.jp/air/acidrain/monitoring/rep1/full.pdf) | 赤外線、紫外線、酸性物質の三つを分類し、一日の気温と長期の気候変化を分けた。 |

## 検証範囲

リポジトリ直下で `python3 docs/science/earth/verify.py` を実行する。解法型60問すべてと章末22問、計82問の正答欄の主要な数・語を、設問から別に入力した定数・条件で計算した値と照合した。全文の意味や設問中の数字の変更まで自動検出するものではない。検算は次のように行った。

- 飽和水蒸気量を扱う箱は体積一定。冷却後の液体を取り除く設問は、初めと最後の湿度を別々に求めて差を確認した。差の単位を％からポイントに区別した。
- 流量は体積の収支に戻した。積算雨量の途中、鍵層上面が二地点で同じ高さのときなど、複数の説明が残る問題では反例を置いた。
- 岩石名の候補を全列挙。チャレンジでは最後の色の情報を使わなくても、黒っぽい深成岩を決めると残りが一意になる。
- 地震の逆算では、二つの波の時刻差を使う方法と、二地点の到着時刻の記録を発生までさかのぼる方法を照合。秒をまたぐ問題は整数で検算できる距離に直した。
- 夏至の昼の長さは大気差と太陽の見かけの大きさを除いた模型で確認。高緯度の白夜は別扱い。天体の平均の動きを用いる設問は、実際の日付別・地点別の予報には使えない。
- 全章で方位、単位、図と視点、例題から演習への段階、解説と答えの対応を読み直した。時刻問題では過去の写真が未来に撮られたことになる設定を星座早見の設定日に変更した。難度と秒数は制作上の想定で、児童の試解や映像での検証は行っていない。
