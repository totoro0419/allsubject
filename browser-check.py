import http.server,threading,os,time,tempfile,shutil,json
from pathlib import Path
from playwright.sync_api import sync_playwright
http.server.SimpleHTTPRequestHandler.log_message=lambda *args:None
with tempfile.TemporaryDirectory() as folder,sync_playwright() as p:
 root=Path(folder)/'allsubject'
 root.mkdir()
 for f in Path('.').glob('*'):
  if f.is_file():shutil.copy(f,root)
 class Handler(http.server.SimpleHTTPRequestHandler):
  def __init__(self,*args,**kw):super().__init__(*args,directory=folder,**kw)
 s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
 threading.Thread(target=s.serve_forever,daemon=True).start()
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 page.set_default_timeout(4500)
 errors=[]
 page.on('pageerror',lambda e:(errors.append(str(e)),print('ERR',e)))
 page.on('response',lambda r:errors.append(str(r.status)+r.url) if r.status>=400 else None)
 url='http://127.0.0.1:'+str(s.server_port)+'/allsubject/'
 ev=page.evaluate
 def go(path):
  ev("x=>jump(x)",path)
  page.wait_for_function('x=>route===x.split("/")[0]&&arg===x.split("/")[1]&&param===x.split("/")[2]',arg=path)
 def act(x):page.locator('[data-act="'+x+'"]:visible').first.click()
 start=time.monotonic()
 page.goto(url)
 page.wait_for_selector('.hero')
 print('loaded',round((time.monotonic()-start)*1000),'ms',ev('units.length'))
 assert ev('units.length')==57
 page.wait_for_function('navigator.serviceWorker.controller!=null')
 act('start')
 page.wait_for_selector('[data-act=star]')
 act('star')
 go('quiz/M01/0')
 page.fill('#response','60')
 act('judge')
 assert ev('state.events.at(-1).ok')
 page.reload()
 page.wait_for_selector('[data-act=retry]')
 assert ev('state.stars.includes("M01")')
 act('retry');act('hint');act('skip')
 act('cause:計算')
 assert ev('rank("M01")')==-1
 go('review/K')
 go('deck/K1r')
 act('turn');act('grade:0');act('revert')
 assert ev('Object.keys(state.deck).length')==0
 act('grade:2')
 assert ev('Object.values(state.deck)[0].due===day()+1')
 go('test/M')
 act('begin')
 page.fill('#testValue','100')
 act('flag');act('move:1');act('submit');act('confirm')
 assert ev('state.test.done')
 act('endTest')
 go('drill/fraction')
 page.fill('#calc',ev('String(drillQ[1])'));act('calc')
 assert ev('state.events.at(-1).ok')
 go('family');act('goal')
 go('record')
 with page.expect_download() as d:act('backup')
 assert json.loads(d.value.path().read_text())['goal']==['M01']
 go('reading')
 page.wait_for_selector('#reader select')
 go('lab/map')
 page.locator('[data-mode="1"]').click()
 page.locator('[data-choice="0"]').click()
 go('lab/history')
 for i in range(4):page.locator('[data-i="'+str(i)+'"]').click()
 print('interactions ok')
 page.context.set_offline(True)
 page.reload()
 page.wait_for_selector('.lab')
 assert ev('state.events.length>4')
 print('offline reload ok')
 for w in [360,390,768,1024,1366]:
  page.set_viewport_size({'width':w,'height':845})
  result=ev("""()=>{let a=[],paths=['today','review','test','learn','learn/M','learn/J','learn/R','learn/E','learn/S','record','family','reading','drill',...Object.keys(labIds).map(x=>'lab/'+x),...units.map(u=>'unit/'+u.id)]; for(let path of paths){
   history.replaceState(null,'','#'+path);render();
   if(document.documentElement.scrollWidth>innerWidth+1)a.push(path)
   if(!main.innerText.trim()||main.innerText.includes('undefined'))a.push('empty:'+path)
  }return a}""")
  print('width',w,'overflow/empty',result)
  errors+=result
 assert not errors,errors[:10]
 print('OK')
 b.close();s.shutdown()
