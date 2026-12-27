# 第Ⅱ部　化学の照合資料

[講義一覧](../curriculum.md)　[検算](verify.py)

教科書に出る物質の性質と模型で決めた数値を分けた。本文の反応量、仮想の固体AやBの溶解度、時系列、観察の結果は独自の教材用データ。学校の教師による実験の記録を読む場面を想定している。特定の学校の実測値や薬品を扱う手順書としては用いない。

| 章 | 照合先 | 教材への反映 |
|---|---|---|
| 00・01 | 文部科学省 [小学校理科の器具・ろ過の図の説明](https://www.mext.go.jp/content/20240327-mxt_tokubetu01-000034750_25.pdf#page=63)・[中学校学習指導要領解説 理科編](https://www.mext.go.jp/content/20230522-mxt_kyoikujinzai02-000033060_04.pdf) | 液面と目線の高さをそろえる。物質と原子の種類を区別し、化学変化での質量保存は気体を含む範囲で使う。 |
| 01・02 | 米国地質調査所 [Water Density](https://www.usgs.gov/water-science-school/science/water-density)・[水の性質](https://www.usgs.gov/water-science-school/properties-water) | 氷と水の分子の並び、密度と温度。計算用の水1g/cm³、氷0.9g/cm³、氷の融解熱80cal/gは近似値。 |
| 03 | NASA [Facts About Earth](https://science.nasa.gov/earth/facts/)・啓林館 [気体検知管の扱い方](https://www.shinko-keirin.co.jp/keirinkan/rika/jikken/pdf/6_003.pdf) | 空気の割合は体積の概数。20％と置く計算と約21％の知識を区別し、二酸化炭素の概数は年別の観測値として採点しない。 |
| 03・04 | 啓林館 [気体の性質と集め方](https://org.shinko-keirin.co.jp/keirinkan/chu/science/support/data/r07_shidoupoint_rika.pdf#page=16)・[水の電気分解](https://www.shinko-keirin.co.jp/keirinkan/j-kadaiscie/0904/pdf/02.pdf)・山形大学 [石灰水](https://syllabus-pub2.yz.yamagata-u.ac.jp/amenity/Keyword/KeywordWeb.aspx?nKeywordID=3595) | 二酸化炭素を水上置換で集めることもできる。石灰水の白濁には二酸化炭素をさらに通すと消える場合がある。水素と酸素の体積比は同温・同圧で比較する。 |
| 04・05 | 駒沢学園女子中学校 [重曹の熱分解](https://www.komajo.ac.jp/jsh/junior/news_jh/news_jh_22012.html)・教育出版 [ものの燃え方](https://www.kyoiku-shuppan.co.jp/textbook/shou/rika/files/mk6/mk_6n1_j1k.pdf)・山形大学 [炎](https://syllabus-pub2.yz.yamagata-u.ac.jp/amenity/Keyword/KeywordWeb.aspx?nKeywordID=2691) | 出てきた気体と液を別々に確かめる。空気の通り道、炎の明るさと温度を分ける。 |
| 05 | 啓林館 [金属と酸素の化合](https://www.shinko-keirin.co.jp/keirinkan/chu/science/support/keyseat/data/rika_2nen1_03.pdf) | 黒色の酸化銅だけを生じる計算では銅と酸素の質量比を4対1に丸める。加熱の不足や粉の損失を条件から除外する。 |
| 06・07 | [OpenStax・気体の溶解度](https://openstax.org/books/chemistry-atoms-first/pages/11-3-solubility)・宮城県総合教育センター [水溶液の性質](https://www.edu-c.pref.miyagi.jp/midori/science/jugyo-sien/jugyouan/2010/t1/tyuu1_2_suiyoueki.pdf#page=15) | 気体では対象とする気体の圧力に注目。固体では分母と温度を指定し、溶ける速さと飽和量を分ける。グラフを直線として補間する場合は明記した。 |
| 06〜08・12 | 塩事業センター [食塩の溶ける量](https://www.shiojigyo.com/siohyakka/experiment/exp07.html)・[塩水のpHと塩の溶解度](https://www.shiojigyo.com/siohyakka/about/data/brine.html) | 20℃の水約100gに食塩約36gを目安にする。飽和液100g当たりの資料と混同しない。溶解度がこの目安と合わない演習は物質名と条件を点検した。 |
| 08〜10 | 文部科学省 [水溶液の性質](https://www.mext.go.jp/component/a_menu/education/micro_detail/__icsFiles/afieldfile/2012/01/12/1304649_25_1.pdf)・啓林館 [中和と中性](https://www.shinko-keirin.co.jp/keirinkan/chu/science/support/keyseat/data/rika_3nen1_03.pdf)・[水溶液と金属](https://www.shinko-keirin.co.jp/keirinkan/tea/sho/jissen/rika/201710/) | 指示薬で見分けられる濃さを想定。強い酸と強いアルカリの例を使い、中和が起きることと中性になることを区別。金属の溶解を水素への変化と誤解させない。 |
| 11・12 | 宮城県総合教育センター [身の回りの物質と蒸留](https://www.edu-c.pref.miyagi.jp/midori/science/jugyo-sien/jugyouan/2009/6nen/tyugaku/6nen_00_minomawari.pdf)・上記のろ過と再結晶の資料 | 元の容器と受け器に残る物、ろ紙に付着する液、飽和後の溶け残りをそれぞれ追う。 |

## 再点検した境界

- 第2章の加熱記録では毎分1g当たり10calの熱が入り、氷が8分でとけ、次の1分で水温が10℃上がる。同じ条件で横ばいの長さと傾きを説明できるよう修正した。
- 第3章の追加の酸素は取り除いた分だけでは足りないため、別に用意したものとした。第6章では、水80gに食塩25gが溶けきらないという不自然な設定を、固体の種類を伏せた観察問題に変更した。
- 第11章では乾かした後の固体32gに食塩4.5gも含まれる。砂27.5gにしみた液は22.5g、その20％が4.5gとなり、20％のろ液90gと合わせた質量も140gに戻る。
- 第12章の最終問は蒸留中に結晶が出る可能性がある。結晶6gを冷却終了までの合計とした。解答欄の数値82件を式への代入、範囲・反例、割合の比較で点検。問題定数は検算用に別入力した。文章の意味や記述の別解は自動検査に含まれない。
