"""Check every routed player, rewind, narration lifecycle and sample rendering speed.
Uses a synthetic speech service to exercise the browser API even in headless builds.
"""
import http.server, os, threading, time, json
from playwright.sync_api import sync_playwright
http.server.SimpleHTTPRequestHandler.log_message=lambda *args:None
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=s.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(s.server_port)+'/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1100,'height':770})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("""
 const mock = Object.assign(new EventTarget(), {
   spoken:[],cancels:0,speaking:false,pending:false,
   getVoices:()=>[{lang:'ja-JP',name:'Test voice',localService:true}],
   speak(u){this.last=u;this.spoken.push([u.text,u.rate]);this.speaking=true},
   cancel(){this.cancels++;this.speaking=false;this.last?.onerror?.({error:'canceled'})}
 });
 Object.defineProperty(window,'speechSynthesis',{value:mock});
 Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}});
 """)
 page.goto(url)
 page.wait_for_selector('.featured')
 page.wait_for_function('navigator.serviceWorker.controller!==null')
 ev=page.evaluate
 def button(action):page.locator('[data-player="'+action+'"]').first.click()
 def route(id):
  ev('id=>jump("watch/"+id)',id)
  page.wait_for_function('id=>state.lastFilm===id&&document.querySelector(".board:not(:empty)")',arg=id)
 route('M10-meet')
 button('play')
 page.wait_for_timeout(150)
 ev("window.firstNarration=speechSynthesis.last")
 button('ahead')
 page.select_option('#rate','1.5')
 assert ev("speechSynthesis.last.rate===1.5&&speechSynthesis.cancels>=2&&speechSynthesis.speaking")
 ev("firstNarration.onerror()")
 assert ev("state.narrate!==false")
 route('R10-moon')
 assert ev("!speechSynthesis.speaking")
 button('play')
 ev("speechSynthesis.last.onerror()")
 assert ev("!state.narrate&&!document.querySelector('.captions').hidden")
 button('play')
 assert ev("Cinema.yomikata('1/2×30cm²')==='2ぶんの1かける30平方センチメートル'")
 print('Mock voice selection, stale callbacks, seek, rate, error fallback, navigation OK')
 route('M10-meet')
 button('next')
 page.wait_for_timeout(400)
 page.select_option('#rate','1')
 button('play')
 timings=ev("""()=>new Promise(resolve=>{let start=performance.now(),times=[]
 function record(t){times.push(t);if(t-start<2100)requestAnimationFrame(record)
 else resolve([Math.round(1000*(times.length-1)/(t-times[0])),Math.round(Math.max(...times.slice(1).map((x,i)=>x-times[i])))])}
 requestAnimationFrame(record)})""")
 button('play')
 print('2.1s headless rAF sample fps, longest interval ms',timings)
 result=ev("""async()=>{
   const failures=[],ids=Object.keys(films)
   for(const id of ids){
    jump('watch/'+id)
    const started=performance.now()
    while((state.lastFilm!==id||!document.querySelector('.board'))&&performance.now()-started<2000)
      await new Promise(r=>setTimeout(r,8))
    const svg=document.querySelector('.board'),seek=document.getElementById('seek')
    if(!svg||!seek){failures.push(id+' load');continue}
    const set=p=>{seek.value=seek.max*p;seek.dispatchEvent(new Event('input'));return [svg.innerHTML,document.querySelector('.captions').textContent]}
    const a=set(.33),b=set(.87),c=set(.33)
    if(!a[0]||!b[0]||!a[1]||!b[1]||a[0]!==c[0]||a[1]!==c[1])failures.push(id+' seek')
   }
   return {players:ids.length,failures}
 }""")
 print(result)
 assert not result['failures']
 assert not errors,errors[:10]
 if os.environ.get('SINGLE_FILE'):
  page.context.set_offline(True)
  page.goto('file://'+os.environ['SINGLE_FILE'])
  page.wait_for_selector('.featured')
  for name in ['M10-meet','S02-wind','J07-textbook0','R10-moon']:
   route(name);button('play');page.wait_for_timeout(200);button('play')
   assert ev('''() => {
     const box=document.querySelector(".board").getBBox()
     return box.width>10&&box.height>10&&document.querySelector(".captions").textContent.trim().length>0
   }''')
  print("Portable HTML offline, four subjects OK")
 b.close()
s.shutdown()
