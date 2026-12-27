# 第Ⅲ部　生物の照合資料と点検記録

[全講義](../curriculum.md)　[第0章から読む](00.md)　[数値の再点検](verify.py)

## 範囲と資料の扱い

- 文部科学省の[小学校学習指導要領解説・理科編](https://www.mext.go.jp/component/a_menu/education/micro_detail/__icsFiles/afieldfile/2019/03/18/1387017_005_1.pdf#page=28)と[中学校学習指導要領解説・理科編](https://www.mext.go.jp/content/20230626-mxt_kyoikujinzai02-000033064_05.pdf#page=90)で、生命分野のつながりを確認した。観察、成長・繁殖、体のつくりと機能、環境を軸に、細胞、受精、分類、器官の働きなどを必要な場所で先取りした。
- 文英堂[中学入試 理科 塾技100](https://www.bun-eido.co.jp/store/21610/)の公開情報を範囲検討の一資料とした。書籍の全問照合はしていない。[城北埼玉中学校の入試講評](https://www.johokusaitama.ac.jp/gokaku/kekka/fiscal2024/comment_2024h.pdf#page=11)から、消化酵素を相手別に整理し、吸収後まで追う深さを確認した。
- 章の流れ、図の指定、数値例、問いは独自に構成した。生物の観測値を扱う設問・実験記録は読み取りのための**架空の教材データ**。実測した記録、個人の成長を評価する基準値、飼育の推奨条件として使わない。以下は主な照合先で、全ての記述に個別対応する引用一覧ではない。

## 章と照合観点

| 章 | 公開資料 | 原稿に反映した区別 |
|---|---|---|
| [00](00.md)・[01](01.md) | 上記の学習指導要領解説、国立科学博物館[コケ類](https://www.kahaku.go.jp/research/db/botany/koke/)、福岡教育大学[花を構成する要素](https://staff.fukuoka-edu.ac.jp/fukuhara/keitai_nofig/6-1.html) | 細胞と器官、維管束と胞子、合弁と離弁を別々に判定する。学校の双子葉類という分け方は現代の系統分類と区別する。 |
| [02](02.md) | 日本植物生理学会[種子にたくわえる養分](https://jspp.org/hiroba/q_and_a/detail.html?id=1404)・[発芽と水分](https://jspp.org/hiroba/q_and_a/detail.html?id=209) | 胚と胚乳を区別。発芽条件は対象の植物を限定し、酸素の届き方を水の有無と混同しない。 |
| [03](03.md) | 日本植物生理学会[維管束](https://jspp.org/hiroba/q_and_a/detail.html?id=3547)・[気孔](https://jspp.org/hiroba/gallery/essay/kinoshita.html)、農林水産省[野菜のつくり](https://www.maff.go.jp/j/kids/kodomo_kasumi/2022/content/img/2022_drill_answer.pdf#page=12) | 師管は上下の向きで判定しない。気孔の分布には種類差がある。地下にある茎の例を追加。 |
| [04](04.md)・[16](16.md) | 日本植物生理学会[光の強さと呼吸](https://jspp.org/hiroba/q_and_a/detail.html?id=3646)・[光補償点](https://jspp.org/hiroba/q_and_a/detail.html?id=3706) | 葉だけ、植物全体、池全体を区別する。明暗で呼吸量が等しいのは計算の仮定。野外の差は空気との交換も含みうる。 |
| [05](05.md)・[06](06.md) | 日本植物生理学会[受粉と種子](https://jspp.org/hiroba/q_and_a/detail.html?id=1271)・[アサガオの花芽形成](https://jspp.org/hiroba/q_and_a/detail.html?id=750)・[限界暗期](https://jspp.org/hiroba/q_and_a/detail.html?id=2453)、[イネの生態](https://www.biodic.go.jp/bch/download/lmo/H28.3.31_ine_ap1.pdf#page=9) | 受粉と受精を分け、風による花粉移動例にはトウモロコシを採用。短日の問題では品種の差と暗い時間の連続性を明記。 |
| [07](07.md)・[08](08.md) | 国立科学博物館[魚類](https://www.kahaku.go.jp/research/db/zoology/uodas/course/what-fish/)、東京ズーネット[昆虫教材](https://www.tokyo-zoo.net/education/school-resources/pdf/insect.pdf#page=49)・[虫の名前調べ](https://www.tokyo-zoo.net/education/school-resources/pdf/mahou.pdf#page=4)・[カブトムシ](https://www.tokyo-zoo.net/tama/encyclopedia/japanese-rhinoceros-beetle/index.html) | 成長段階や観察部位を指定。水中生活だけで魚と決めず、幼虫と成虫の違いの大きさだけで完全変態としない。 |
| [09](09.md) | 千葉県教育委員会[メダカのたんじょう](https://www.pref.chiba.lg.jp/kyouiku/shidou/gakuryoku/cc100/rika/documents/04r5.pdf#page=3) | 典型的な成魚のひれを手掛かりにする。積算温度250℃・日は問題内の予測規則。個々の卵のふ化日を保証しない。 |
| [10](10.md)・[11](11.md) | 上記の城北埼玉中学校講評、日本赤十字社[血液の基礎知識](https://www.jrc.or.jp/mr/relate/knowledge/)、[循環器の構造](https://plaza.umin.ac.jp/~ehara/hirokoku/jintai4.pdf) | 胆汁の働きと酵素による分解を分ける。糖と脂肪の吸収経路、血球と血しょうの役割、動脈と動脈血を区別。 |
| [12](12.md)・[13](13.md) | 日本腎臓学会[腎臓の構造と働き](https://en.jsn.or.jp/general/kidneydisease/symptoms01.php)、東京大学[筋肉の動作と神経系](https://ocw.u-tokyo.ac.jp/lecture_files/gf_02/2/notes/ja/asashima02.pdf#page=43)、横浜市医師会[音が聞こえる仕組み](https://www.yokohama.kanagawa.med.or.jp/radio/common/docs/231012.pdf#page=2) | ろ過と再吸収、反射と意識的な判断、鼓膜から内耳までの振動の順を点検。 |
| [14](14.md) | 東京大学医学部健康と医学の博物館[こどもの発達と成長](https://mhm.m.u-tokyo.ac.jp/pdf/MHM_Catalog07.pdf)、[胎児循環の資料](https://w.kawasaki-m.ac.jp/info/teacher/pdf/04_matsumoto.pdf#page=50)、国際医療福祉大学成田病院[妊娠週数](https://naritahospital.iuhw.ac.jp/obstetrics/visit/index.html) | 受精と着床、胎盤と羊水、母体側と胎児側の血流、週数の起点を区別。 |
| [15](15.md)・[16](16.md) | 環境省[生態系の用語](https://www.env.go.jp/content/900511258.pdf#page=62)・[底層の酸素不足](https://www.env.go.jp/policy/hakusyo/h18/26891_k225_r721.html)・[外来種](https://www.env.go.jp/nature/intro/kids/1-1.html)・[生物濃縮](https://www.env.go.jp/chemi/communication/taiwa/text/seitaikei.pdf#page=18) | 食べられる側から矢印を引く。外来と有害を混同しない。全物質が高次の消費者で濃縮するとは扱わない。 |

## 点検記録

- 17章の場面順、問いと答え、条件、分類の例外、ヒントが解説前に現れないかを点検。蒸散量は装置全体と容器内の水だけを分け、ふさいだ面以外が一定の場合に限って差を使う。暗期は途中の点灯も含めて帯で比較。初見の発展問題では、発芽した総数からの逆算・二通りの比較・境界日の決定を採用した。
- リポジトリ直下から `python3 docs/science/biology/verify.py` を実行。解法9組36問と章末20問の答え欄の数値、章末5問の判定を原稿と照合し、蒸散の実験表も再計算した。例えば発芽率の混合は整数配分を全探索し、補償点は観測値のゼロと横ばいを別々に取り出す。
- 検算式の条件は手で転記した。自動検査で文章全体の妥当性、単位、記述別解、観測の再現性を保証しない。対象児童による試解、実験の追試、動画の可読性の確認、外部の専門家による監修は未実施。
