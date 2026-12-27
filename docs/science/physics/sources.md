# 第Ⅰ部　物理の参照先と検算

## 範囲のよりどころ

[文部科学省　小学校学習指導要領解説 理科編（平成29年告示）](https://www.mext.go.jp/component/a_menu/education/micro_detail/__icsFiles/afieldfile/2019/03/18/1387017_005_1.pdf) の第3章、各学年の「物質・エネルギー」で生活経験から入る範囲を確認。[予習シリーズ理科対応表](https://chugakujyuken.kobetsuba.jp/kobetsuba-kaisetsu/yosyu-kaisetsu/science-curriculum/) と[力学の総合](https://chugakujyuken.kobetsuba.jp/yosyu/yosyu_text/yosyu6th-rika-juyou-ge3/) で同じ原理が繰り返し現れる単元を照合した。電磁石では巻き数を変えると回路の抵抗も変わり得るので、先に電流・電圧を学ぶ。最後に、道具の異なる問題で同じ図や差の読み方を使い直す。

## 原理の照合先と教材での境界

以下の章番号付きリンクは OpenStax『College Physics 2e』。式の適用条件や図の方向を確かめるための編集者向け資料。実験の値は教材用に設定したもので、実測結果や原資料の図表の転載ではない。

| 章 | 原理と条件 |
|---|---|
| 00 | [1 単位・測定](https://openstax.org/books/college-physics-2e/pages/1-section-summary)。目盛りの細かさと、測り方に由来するずれを分ける。 |
| 01 | [25 幾何光学](https://openstax.org/books/college-physics-2e/pages/25-section-summary)・[25.2 反射](https://openstax.org/books/college-physics-2e/pages/25-2-the-law-of-reflection)。角度は面の垂線から。作図は光線近似で、レンズは薄く、中心の軸の近くを通る光を使う。 |
| 02 | [17 音](https://openstax.org/books/college-physics-2e/pages/17-section-summary)。空気中の音速は気温などで異なる。音速を数値で与えた問題では、その場で一定とする。 |
| 03・04 | [20 電流・抵抗・電力](https://openstax.org/books/college-physics-2e/pages/20-section-summary)・[21 直流回路と計器](https://openstax.org/books/college-physics-2e/pages/21-section-summary)。指定したモデルでは電源の電圧一定、導線と電流計の抵抗は0、電圧計に流れる電流も0。実物の電球の抵抗と明るさにはそのまま当てはめない。 |
| 05 | [22 磁場と力](https://openstax.org/books/college-physics-2e/pages/22-section-summary)・[23 電磁誘導](https://openstax.org/books/college-physics-2e/pages/23-section-summary)。極、電流、巻く方向の視点を固定。吸着個数そのものを磁力の単位にしない。 |
| 06 | [14 熱移動](https://openstax.org/books/college-physics-2e/pages/14-section-summary)。温度変化と物質の状態が変わる間の熱を分ける。熱量問題では容器・外気への移動の扱いが答えに効く。 |
| 07・11 | [4 力と運動](https://openstax.org/books/college-physics-2e/pages/4-section-summary)・[16 振動](https://openstax.org/books/college-physics-2e/pages/16-section-summary)。ばねは比例範囲、振り子の周期の規則は小さい振れ角。 |
| 08・09・11 | [9.5 単純機械](https://openstax.org/books/college-physics-2e/pages/9-5-simple-machines)・[7 仕事とエネルギー](https://openstax.org/books/college-physics-2e/pages/7-section-summary)。回転の腕は力の向きに垂直な距離。滑車と輪軸では糸の伸びや滑り、軸の摩擦を無視する。 |
| 10 | [11.7 浮力](https://openstax.org/books/college-physics-2e/pages/11-7-archimedes-principle)。押しのけた液体の重さを使う。底に密着した物体は対象外。 |
| 12 | 各章の適用条件を継承し、現象の組み合わせで再点検する。 |

## 補足照合と安全

- 第1章の鏡の問題では、物の位置を鏡面対称に写す。裏側へ延ばした線には光が走る演出を付けない。太陽を直接のぞかず、レンズも向けない。[国立天文台の注意事項](https://www.nao.ac.jp/astro/basic/solar-eclipse-obs.html)参照。
- 第3〜5章は回路図と記録で判断する。[電池の取り扱い](https://panasonic.jp/battery/attention.html) と[抵抗と温度](https://openstax.org/books/college-physics-2e/pages/20-3-resistance-and-resistivity)を参照。短絡、発熱体、乾電池の直並列を実際に試す指示にはしない。電球は抵抗一定という設問上の仮定で電力比を数値化した。
- 第6章の穴とバイメタルは[13.2 熱膨張](https://openstax.org/books/college-physics-2e/pages/13-2-thermal-expansion-of-solids-and-liquids)、水の体積の例外は[米国地質調査所の水の密度資料](https://www.usgs.gov/water-science-school/science/water-density)で照合した。
- 第11章の長さと周期は[16.4 単振り子](https://openstax.org/books/college-physics-2e/pages/16-4-the-simple-pendulum)で照合。軽く伸びない糸、重さを中心に集めたおもり、同じ場所、小さな振れで扱う。ピンは最下点で糸に触れ、運動を妨げず回転中心だけを変える模型。

## 原稿との照合

リポジトリのルートで `python3 docs/science/physics/verify.py` を実行する。解法17組68問と章末65問の計133問について、各章の答え欄の数を照合し、うち118問で答えに現れる数の列を分数演算等の結果と照合した。滑車・輪軸の5問は入出力の仕事の一致も確認した。数値照合は単位、文章、向き、証明や出題条件の正しさを保証しない。

個別の読み合わせでは、鏡の実線と補助線、分岐と合流、発熱の電圧一定と電流一定、棒の自重、浮力を受ける範囲、振り子が端・中央を通る間隔に注意した。滑車2段の問題では1本の糸の折り返しと別の糸を区別し、総復習では固定費に当たるエネルギーが正で残る値に調整した。児童の試解、実演や実測、画面での読み時間の確認は含まない。
