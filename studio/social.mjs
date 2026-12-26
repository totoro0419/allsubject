import openings from './social-opening.mjs'
import writing from './social-writing.mjs'
import land from './social-land.mjs'
import past from './social-past.mjs'
import publicLife from './social-public.mjs'
// The old unit ID + guide ordinal selects the original source example.
// Each entry adds a worked investigation and alternate contexts.
const first = (q,a,b,c,reason,hint,second,third) =>
  [q,a,reason,hint,'第一手',[b,c],second,third].filter(x=>x!==undefined)
const write = (q,a,hint,rubric,why) => [q,a,why,hint,'記述',rubric]
const tryIt = (q,a,b,c,reason,hint,type='転移') => [q,a,reason,hint,type,[b,c]]
const say = s => s.replace(/国内/g,'こくない').replace(/国会議員/g,'こっかいぎいん')
  .replace(/源頼朝/g,'みなもとのよりとも').replace(/頼朝/g,'よりとも').replace(/義経/g,'よしつね').replace(/石狩/g,'いしかり')
  .replace(/生糸/g,'きいと').replace(/口分田/g,'くぶんでん').replace(/配給/g,'はいきゅう').replace(/一俵/g,'いっぴょう')
  .replace(/前方後円墳/g,'ぜんぽうこうえんふん').replace(/大宝律令/g,'たいほうりつりょう').replace(/太閤検地/g,'たいこうけんち')
  .replace(/日本海/g,'にほんかい').replace(/月別/g,'つきべつ').replace(/石高/g,'こくだか')
  .replace(/(\d+(?:\.\d+)?)mm/g,'$1ミリメートル').replace(/(\d+)km²/g,'$1平方キロメートル')
  .replace(/(\d+)km/g,'$1キロメートル').replace(/(\d+)cm/g,'$1センチメートル').replace(/(\d+)m/g,'$1メートル')
  .replace(/(\d+)t/g,'$1トン').replace(/(\d+)g/g,'$1グラム').replace(/×/g,'かける').replace(/÷/g,'割る').replace(/＝/g,'は、')
  .replace(/嬬恋村/g,'つまごいむら').replace(/御恩/g,'ごおん').replace(/御家人/g,'ごけにん').replace(/千曲川/g,'ちくまがわ')
  .replace(/蔵屋敷/g,'くらやしき').replace(/株仲間/g,'かぶなかま').replace(/問屋/g,'とんや').replace(/造立/g,'ぞうりゅう')
  .replace(/墾田永年私財法/g,'こんでんえいねんしざいほう').replace(/金剛力士像/g,'こんごうりきしぞう').replace(/甲/g,'こう').replace(/乙/g,'おつ')
  .replace(/石塁/g,'せきるい').replace(/地租改正/g,'ちそかいせい').replace(/班田収授法/g,'はんでんしゅうじゅのほう').replace(/元寇/g,'げんこう').replace(/十勝/g,'とかち').replace(/根釧/g,'こんせん').replace(/夢洲/g,'ゆめしま').replace(/倭寇/g,'わこう').replace(/勘合/g,'かんごう')
  .replace(/地頭/g,'じとう').replace(/衆議院/g,'しゅうぎいん').replace(/庄内/g,'しょうない').replace(/琵琶湖/g,'びわこ').replace(/シラス台地/g,'しらすだいち')
export default function build(units,guides){
  const lessons=[]
  function entry(id,title,goal,art,steps,source,clue,ask,finish,problems,cards){
    const unit=id.split('-')[0], base=units.find(u=>u.id===unit)
    const [example,solution]=Array.isArray(source)?source:source===0?[base.example,base.solution]:guides.filter(g=>g[0]===unit)[source-1].slice(3)
    const scenes=[]
    const [board,story,orient,reason]=openings[id]
    // While a learner is choosing an answer, keep the givens on the board.
    // For example, avoid displaying a chart whose label names the correct option.
    const questionBoard={
      'S03-food':['compare','夏の高原から東京へ','夏の生産|高原は涼しい|畑で育つ','出荷した後|東京に着くまで|何が必要？'],
      'S06-land':['compare','広さが同じ二枚の田','村の田①|同じ広さ|水が十分','村の田②|同じ広さ|水が不足'],
      'S07-cloth':['compare','問屋の店から出発','原料の糸|商人が配る|複数の農家','織った布|商人が集める|問屋の店'],
      'S08-treaty':['compare','戦いの相手と条約を結ぶ','日清戦争|清との講和|下関条約','日露戦争|ロシアとの講和|ポーツマス条約'],
      'S08-war':['compare','子どもの日記から','食べ物|列に並ぶ|何のため？','住まい|地方へ移る|何のため？'],
      'S08-peace':['timeline','年と出来事を結び直す','1951年|条約への署名|約束を交わす','1952年|条約の発効|主権を回復','その後|沖縄の復帰|何年だった？'],
      'S10-choose':['chain','総理大臣が決まるまで','選挙|国民が投票|議員を選ぶ','指名|誰が指名？|議員の中から','任命|天皇が任命|指名に基づく'],
      'S10-local':['compare','本のお金はいつ決まる？','市長|予算案を発表|提案','市議会|この後の手続き|何を調べる？'],
      'S11-tax':['compare','レシートから税の流れを追う','消費者|税込みの代金|店に払う','店|代金を受け取る|納税は誰？'],
      'S11-debt':['timeline','校舎を建てる費用','建設前|市が借り入れ|工事代に使う','完成後|校舎を利用|授業が続く','将来|市の支払い|何が残る？'],
      'S12-supply':['compare','国産品の値段だけが変わる例','以前|1個100円|10個分','現在|1個150円|10個分']
    }[id]
    const exampleBoard={
      'S07-open':['exports'],
      'S03-stock':['release'],
      'S03-city':['density'],
      'S03-trade':['currency'],
      'S03-rail':['freight'],
      'S08-tax':['burden'],
      'S05-village':['mounds'],
      'S06-samurai':['timeline','頼朝の地位と地方支配','1185年|守護・地頭|置く権利を得る','1192年|将軍|任命される'],
      'S08-war':['compare','子どもの日記の二つの場面','配給の列|必要な食べ物|どう分ける？','地方へ移る|空襲の危険|どう避ける？']
    }[id]
    function add(name,text,phase,question){
      const speech=say(text)
      let drawing=art
      if(phase>=4&&phase<=7&&exampleBoard)drawing=exampleBoard
      if(phase===5&&questionBoard)drawing=questionBoard
      const s={title:name,text,art:phase===-1?['opening',id,...board.split('|')]:[...drawing,phase]}
      if(speech!==text)s.speech=speech
      if(question)s.question=question
      scenes.push(s)
    }
    add('今日の問い',story,-1)
    add('場面をつかむ',orient,0)
    steps.forEach(([label,body],j)=>add(label,body,j+1))
    add('例題',example,4)
    add('どこに注目する？',clue,5,ask)
    add('根拠をつなぐ',reason,6)
    add('解答を確かめる',solution,7)
    add('別の場面では',finish,8)
    lessons.push({id,title,goal,scenes,example,problems,cards})
  }
  // Physical geography
  entry('S02-wind','季節風と山の両側','日本海から太平洋まで空気を追い、冬の降水の違いを説明する。',['wind'],
    [['海を渡る風','冬、大陸から吹く北西の季節風は冷たく乾いている。日本海はその空気より暖かい。海面から水が蒸発し、風が水蒸気を運ぶ。'],
     ['風上の斜面','湿った空気が山に沿って上ると、気圧が低くなって空気がふくらみ、冷える。水蒸気の一部が水滴や氷の粒になり、雪や雨が降りやすい。'],
     ['風下の斜面','山を越えた空気は水分を減らし、下るときに温まる。雲が消えて、太平洋側では乾いた晴れの日が多くなる。']],0,
    '降水のもとは水蒸気だ。気温が低くても、水蒸気が少ない場所では雪は増えない。日本海を渡った風が山のどちら側を上るのか、図の矢印をたどろう。',
    ['冬の雨や雪が多い場所を探すには、まずどこを見る？','水蒸気を受け取った風が上る斜面','冬の気温が最も低い地点だけ','風が山を下りきる地点だけ','風上に日本海があり、山で上昇する側が新潟。気象庁の1991〜2020年の平年値で、1月の降水量は新潟180.9mm、東京59.7mm。予想と合うね。'],
    '湿った風が逆から吹けば、雨の多い側も変わりうる。「日本海側ならいつでも多い」とは限らない。風の向きと地形をセットにしよう。',
    [first('北と南に海がある島で、夏に南風、冬に北風が吹く。季節ごとの多雨地域を予想するため、次に探す資料は？','山の高さと並び方の地図','各港の月ごとの満潮時刻','年平均気温だけの表','季節で風上が入れ替わるなら、空気を押し上げる地形が手掛かりになる。','風の通り道を描くには何が欠けている？'),
    tryIt('北西からの風が続く日、太平洋側では晴れた。「降水量0mmだから雲もなかった」と言える？','雲があっても地上に雨や雪が届かないことがある','雲は必ず地上に雨を降らせる','太平洋側では冬に雲はできない','雲の粒が成長せず、雨や雪として地上に届かなければ降水量には表れない。','観測しているのは地上に届いた水の量だ。'),
    write('冬の山越えの風が乾きやすいわけを、海からの道筋に沿って述べよう。','海で水蒸気を得た風が、山を上るときに冷えて雪や雨で水分を失い、山を下るときに温まるから。','上りと下りを分ける。',['海で水蒸気を得る','風上で冷え、降水で水分を失う','風下で温まる'],'同じ量の水蒸気でも、空気が温まると湿度は下がる。水分の変化と温度の変化を区別する。')],
    [['雪は降水量にどう含める？','とけて水になったときの深さに直す。積雪の深さとは異なる。'],['風上・風下を決める手掛かりは？','その時の風向。先に風がぶつかる側が風上。']])
  // Numbered sources supply just the original example, not the lecture script.
  function lesson(id,source,title,art,hook,mechanism,focus,ask,transfer,items,cards) {
    const steps=mechanism.map((s,i)=>{
      const at=s.indexOf('|')
      if(at>=0)return [s.slice(0,at),s.slice(at+1)]
      return [['しくみ','関係をたどる','くらべてみる'][i],s]
    })
    entry(id,title,hook,art,steps,source,focus,ask,transfer,items,cards)
  }
  const api={lesson,first,write,tryIt}
  land(api)
  past(api)
  publicLife(api)
  for(const [id,q,a,why,h1,h2,h3,rubric] of writing){
    lessons.find(l=>l.id===id).problems.push([q,a,why,h1,'記述',rubric,h2,h3])
  }
  return lessons.sort((a,b)=>a.id.slice(0,3).localeCompare(b.id.slice(0,3)))
}
