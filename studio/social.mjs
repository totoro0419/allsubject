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
const say = s => s.replace(/日本海/g,'にほんかい').replace(/月別/g,'つきべつ').replace(/石高/g,'こくだか')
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
  function entry(id,title,goal,art,intro,steps,source,clue,ask,finish,problems,cards){
    const unit=id.split('-')[0], base=units.find(u=>u.id===unit)
    const [example,solution]=Array.isArray(source)?source:source===0?[base.example,base.solution]:guides.filter(g=>g[0]===unit)[source-1].slice(3)
    const scenes=[]
    function add(name,text,phase,question){
      const speech=say(text)
      const s={title:name,text,art:[...art,phase]}
      if(speech!==text)s.speech=speech
      if(question)s.question=question
      scenes.push(s)
    }
    add('今日の問い',intro,0)
    steps.forEach(([label,body],j)=>add(label,body,j+1))
    add('例題',example,4)
    add('どこに注目する？',clue,5,ask)
    add('根拠をつなぐ',ask[4],6)
    add('解答を確かめる',solution,7)
    add('別の場面では',finish,8)
    lessons.push({id,title,goal,scenes,example,problems,cards})
  }
  // Physical geography
  entry('S02-wind','季節風と山の両側','日本海から太平洋まで空気を追い、冬の降水の違いを説明する。',['wind'],
    '新潟と東京。冬に同じ方角から風が吹き始めても、雪のたくさん降る地域と、よく晴れる地域ができる。風の道をたどろう。',
    [['海を渡る風','冬、大陸から吹く北西の季節風は冷たく乾いている。日本海はその空気より暖かい。海面から水が蒸発し、風が水蒸気を運ぶ。'],
     ['風上の斜面','湿った空気が山に沿って上ると、気圧が低くなって空気がふくらみ、冷える。水蒸気の一部が水滴や氷の粒になり、雪や雨が降りやすい。'],
     ['風下の斜面','山を越えた空気は水分を減らし、下るときに温まる。雲が消えて、太平洋側では乾いた晴れの日が多くなる。']],0,
    '降水のもとは水蒸気だ。気温が低くても、水蒸気が少ない場所では雪は増えない。海と山を図に描き入れよう。',
    ['冬の雪の多さを説明するには、まずどこを見る？','水蒸気を受け取った風が上る斜面','冬の気温が最も低い地点だけ','風が山を下りきる地点だけ','風上に日本海があり、山で上昇する側が新潟。気象庁の1991〜2020年の平年値で、1月の降水量は新潟180.9mm、東京59.7mm。予想と合うね。'],
    '湿った風が逆から吹けば、雨の多い側も変わりうる。「日本海側ならいつでも多い」とは限らない。風の向きと地形をセットにしよう。',
    [first('北と南に海がある島で、夏に南風、冬に北風が吹く。季節ごとの多雨地域を予想するため、次に探す資料は？','山の高さと並び方の地図','各港の月ごとの満潮時刻','年平均気温だけの表','季節で風上が入れ替わるなら、空気を押し上げる地形が手掛かりになる。','風の通り道を描くには何が欠けている？'),
    tryIt('北西からの風が続く日、太平洋側では晴れた。「降水量0mmだから雲もなかった」と言える？','雲があっても地上に雨や雪が届かないことがある','雲は必ず地上に雨を降らせる','太平洋側では冬に雲はできない','雲の粒が成長せず、雨や雪として地上に届かなければ降水量には表れない。','観測しているのは地上に届いた水の量だ。'),
    write('冬の山越えの風が乾きやすいわけを、海からの道筋に沿って述べよう。','海で水蒸気を得た風が、山を上るときに冷えて雪や雨で水分を失い、山を下るときに温まるから。','上りと下りを分ける。',['海で水蒸気を得る','風上で冷え、降水で水分を失う','風下で温まる'],'同じ量の水蒸気でも、空気が温まると湿度は下がる。水分の変化と温度の変化を区別する。')],
    [['雪は降水量にどう含める？','とけて水になったときの深さに直す。積雪の深さとは異なる。'],['風上・風下を決める手掛かりは？','その時の風向。先に風がぶつかる側が風上。']])
  // A numbered source identifies the original example. Two-part lessons
  // retain a foundational paragraph and build a distinct worked argument.
  function lesson(id,source,title,art,hook,mechanism,focus,ask,transfer,items,cards) {
    const uid=id.split('-')[0]
    const old=guides.filter(g=>g[0]===uid)[source-1]
    const step=Array.isArray(mechanism)?mechanism:[old[2],mechanism]
    const steps=step.map((s,i)=>{
      const at=s.indexOf('|')
      if(at>=0)return [s.slice(0,at),s.slice(at+1)]
      return [['しくみ','関係をたどる','くらべてみる'][i],s]
    })
    const goal=transfer.split('。')[0]+'。'
    entry(id,title,goal,art,hook,steps,source,focus,ask,transfer,items,cards)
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
