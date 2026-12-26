import http.server,threading,os,time,tempfile,shutil,json
from pathlib import Path
from playwright.sync_api import sync_playwright
http.server.SimpleHTTPRequestHandler.log_message=lambda *args:None
with tempfile.TemporaryDirectory() as folder,sync_playwright() as p:
 root=Path(folder)/'allsubject'
 root.mkdir()
 for f in Path('.').glob('*'):
  if f.is_file():shutil.copy(f,root)
 shutil.copytree('movies',root/'movies')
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
 page.wait_for_selector('.featured')
 print('loaded',round((time.monotonic()-start)*1000),'ms',ev('units.length'))
 assert ev('units.length')==57
 page.wait_for_function('navigator.serviceWorker.controller!=null')
 act('start')
 page.wait_for_selector('[data-act=star]')
 act('star')
 page.locator('#scratch summary').click()
 pad=page.locator('.pad')
 pad.scroll_into_view_if_needed()
 r=pad.bounding_box()
 page.mouse.move(r['x']+13,r['y']+25);page.mouse.down();page.mouse.move(r['x']+130,r['y']+90,steps=15);page.mouse.up()
 assert ev('state.strokes[location.hash].length')==1
 act('undoPen');assert ev('state.strokes[location.hash].length')==0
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
 page.locator('[data-act^="examOpt:"]').first.click() if page.locator('[data-act^="examOpt:"]').count() else page.fill('#testValue','100')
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
 go('set/0/0')
 page.fill('#multiValue','6')
 act('setJudge')
 assert ev('state.events.at(-1).ok')
 go('reading')
 page.locator('#reader textarea').fill('読解の記録')
 page.locator('#reader [data-action="reveal"]').click()
 page.locator('#reader [data-action="retry"]').count()
 assert ev('Object.values(state.reader).some(d=>d.text==="読解の記録")')
 go('record')
 assert ev('validRestore(JSON.parse(JSON.stringify(state)))')
 with page.expect_download() as d2:act('backup')
 go('quiz/M03/0')
 page.fill('#response','7')
 act('judge')
 go('record')
 with page.expect_file_chooser() as fc:act('restore')
 fc.value.set_files(d2.value.path())
 act('confirmRestore')
 act('undoRestore')
 assert ev("state.drafts.M030.ok")
 ev("state.deck['M01-0']={i:-1,due:day()-1,rate:0}")
 go('deck/due')
 act('turn')
 page.mouse.move(190,390);page.mouse.down();page.mouse.move(290,390,steps=4);page.mouse.up()
 assert ev("pile.count===1")
 assert ev('''()=>{let old=state.events;state.events=[{id:"M01",q:"試1",type:"演習",day:day()-1,i:0,ok:true},{id:"M01",q:"試2",type:"演習",day:day(),i:4,ok:true}];let r=rank("M01");state.events=old;return r===3}''')
 assert ev('''()=>{for(let kind of ["basic","inverse","fraction"])for(let i=0;i<200;i++){
 const [q,a]=generate(kind),n=q.match(/[0-9]+/g).map(Number);
 if(kind==="inverse"){if((a+n[0])*n[1]!==n[2])return false}
 else if(kind==="fraction"){let [top,bottom=1]=a.split('/').map(Number);if(top*n[1]*n[3]!==bottom*(n[0]*n[3]+n[2]*n[1]))return false}
 else if(a!==(q.includes("÷")?n[0]/n[1]+n[2]:q.includes("−")?n[0]*n[1]-n[2]:n[0]*n[1]+n[2]*n[3]))return false
 }return true}''')
 print('interactions, swipe, mastery, generators, backup ok')
 go('lab/lever')
 page.context.set_offline(True)
 page.reload()
 page.wait_for_selector('.lab')
 assert ev('state.events.length>4')
 print('offline reload ok')
 for w in [360,390,768,1024,1366]:
  page.set_viewport_size({'width':w,'height':845})
  result=ev("""()=>{let a=[],paths=['today','review','test','learn','learn/M','learn/J','learn/R','learn/E','learn/S','record','family','reading','drill','challenge','set/1/1',...Object.keys(labIds).map(x=>'lab/'+x),...units.map(u=>'unit/'+u.id)]; for(let path of paths){
   history.replaceState(null,'','#'+path);render();
   if(document.documentElement.scrollWidth>innerWidth+1)a.push(path)
   if(!main.innerText.trim()||main.innerText.includes('undefined'))a.push('empty:'+path)
  }return a}""")
  print('width',w,'overflow/empty',result)
  errors+=result
 assert not errors,errors[:10]
 print('OK')
 b.close();s.shutdown()
