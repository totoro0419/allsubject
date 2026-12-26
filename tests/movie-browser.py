"""Run after node studio/build.mjs. Optional BASE_URL targets the deployed site."""
import os, http.server, threading, json, pathlib, time, sys, shutil, tempfile
from playwright.sync_api import sync_playwright
http.server.SimpleHTTPRequestHandler.log_message=lambda *args:None
root=pathlib.Path.cwd()
folder=tempfile.TemporaryDirectory()
local=pathlib.Path(folder.name)/'allsubject'
local.symlink_to(root,target_is_directory=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,**kw,directory=folder.name)
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
url=os.getenv('BASE_URL','http://127.0.0.1:'+str(s.server_port)+'/allsubject/')
errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'],proxy={'server':os.environ['HTTPS_PROXY']} if os.getenv('BASE_URL') and os.getenv('HTTPS_PROXY') else None)
 context=browser.new_context(viewport={'width':1024,'height':768},has_touch=True,ignore_https_errors=os.getenv('BASE_URL') is not None)
 page=context.new_page()
 page.on('pageerror',lambda e:(errors.append(str(e)),print('error',str(e))))
 page.on('response',lambda r:errors.append(str(r.status)+r.url) if r.status>=400 else None)
 page.set_default_timeout(35000 if os.getenv('BASE_URL') else 6500)
 ev=page.evaluate
 def act(a):page.locator('[data-act="'+a+'"]:visible').first.click()
 def ctl(a):page.locator('[data-player="'+a+'"]:visible').first.click()
 def go(h):
  ev('h=>jump(h)',h)
  page.wait_for_function('h=>route===h.split("/")[0]&&arg===h.split("/")[1]&&(route==="watch"||param===h.split("/")[2])',arg=h)
  if h.startswith('watch/'):page.wait_for_selector('.board:not(:empty)')
 def seek(t):ev('t=>{let e=document.querySelector("#seek");e.value=t;e.dispatchEvent(new Event("input"));e.dispatchEvent(new Event("change"))}',t)
 page.goto(url,wait_until='domcontentloaded',timeout=90000)
 page.wait_for_selector('.featured')
 print(url,'library',ev('Object.keys(films).length'),'lectures')
 page.wait_for_function('navigator.serviceWorker.controller!=null')
 if '--boards' in sys.argv:
  result=ev("""async()=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.setAttribute('viewBox','0 0 640 340');svg.setAttribute('width','640');svg.setAttribute('height','340')
   const expected=svg.cloneNode(false),write=Cinema.boardWriter(svg)
   document.body.append(svg)
   let bad=[],seen=new Set(),n=0,chapters=0,of=0,overlaps=[]
   for(const u of units){
    if(!Object.values(films).some(f=>f.unit===u.id))continue
    const ls=await(await fetch('./movies/'+u.id+'.json')).json()
    const draw=(await import('./movies/'+subjectArt[u.id[0]]+'-art.mjs')).default
    for(const l of ls){
     let {total,chapters:c}=Cinema.timeline(l)
     for(const sc of c){
      chapters++
      for(const t of [.05,.52,.94]){
       n++
       const markup=draw(sc.art,t,l,sc.i)
       expected.innerHTML=markup
       write(markup,t===.05)
       if(!svg.isEqualNode(expected))throw Error('board patch changed '+l.id+' '+sc.i+' '+t)
       const b=svg.getBoundingClientRect()
       let areas=[]
       for(const e of svg.querySelectorAll('text')){
        const r=e.getBoundingClientRect(),k=l.id+':'+e.textContent
        if((r.left<b.left-2||r.right>b.right+2||r.top<b.top-3||r.bottom>b.bottom+3)&&!seen.has(k)){
         bad.push([l.id,sc.i,t,e.textContent,Math.round(r.x-b.x),Math.round(r.y-b.y),Math.round(r.width)]);seen.add(k)
        }
        if(t>.9&&r.width>8&&r.height>8&&e.textContent.trim()&&e.closest('[opacity="0"]')===null){
         for(const [x,prev] of areas){
          const a=Math.min(x.right,r.right)-Math.max(x.left,r.left),h=Math.min(x.bottom,r.bottom)-Math.max(x.top,r.top)
          if(a>Math.min(x.width,r.width)*.35 && h>Math.min(x.height,r.height)*.62&&!seen.has(k+prev)){
            overlaps.push([l.id,sc.i,prev,e.textContent]);seen.add(k+prev)
          }
         }
         areas.push([r,e.textContent])
        }
       }
      }
     }
    }
   }
   svg.remove()
   return {bad,overlaps,n,chapters}
  }""")
  pathlib.Path(os.getenv('BOARDS','/tmp/allsubject-boards.json')).write_text(json.dumps(result,ensure_ascii=False))
  print('boards',result['n'],'overflow candidates',len(result['bad']),'overlap candidates',len(result['overlaps']))
  print(result['bad'][:8],result['overlaps'][:5])
  assert not result['bad'] and not result['overlaps']
 if '--only-boards' in sys.argv:
  browser.close();sys.exit()
 go('watch/M10-meet/0')
 ctl('play');page.wait_for_timeout(350);ctl('play')
 t=ev('state.watch["M10-meet"].at')
 assert t>.1,t
 ctl('next');ctl('prev');ctl('ahead');ctl('back');ctl('cc')
 assert ev('document.querySelector(".captions").hidden')
 ctl('cc');ctl('read');page.wait_for_selector('article.transcript section')
 ctl('read')
 page.select_option('#rate','2')
 seek(12.5)
 old=ev('[document.querySelector(".board").innerHTML,document.querySelector(".captions").textContent]')
 for v in [3,15,30,65,9,12.5]:seek(v)
 assert old==ev('[document.querySelector(".board").innerHTML,document.querySelector(".captions").textContent]')
 ctl('bookmark')
 page.reload()
 page.wait_for_selector('.board:not(:empty)')
 # Explicit start locations are consumed on first entry. The reloaded lesson resumes.
 seek(12.5);go('today');go('watch/M10-meet');page.reload();page.wait_for_selector('.board:not(:empty)')
 assert ev('Math.abs(+document.querySelector("#seek").value-12.5)<.05')
 assert ev('state.watch["M10-meet"].star&&state.speed===2')
 ctl('full');page.wait_for_function('document.fullscreenElement||document.querySelector(".maximized")')
 ctl('full')
 page.wait_for_function('!document.fullscreenElement&&!document.querySelector(".maximized")')
 prompt=ev("""async()=>{const [l]=await Cinema.getFilm('M10-meet'),s=Cinema.timeline(l).chapters.find(s=>s.question);return [s.end,s.question]}""")
 for i in [2,1]:
  seek(prompt[0]-.4);ctl('play')
  page.wait_for_selector('.studio.questioning .prompt:visible')
  page.get_by_role('button',name=prompt[1][i],exact=True).click()
  assert ev('state.events.at(-1).ok')==(i==1)
  ctl('carry');page.wait_for_timeout(160);ctl('play')
 ctl('replay');page.wait_for_timeout(170);ctl('play')
 go('review')
 assert page.locator('a[href="#watch/M10-meet"]').count()
 print('controls, seek equality, transcript, prompts, resume, full screen and progress OK')
 for w,h in [(360,800),(390,844),(768,1024),(1024,768),(1366,768),(800,360),(844,390),(1024,1366)]:
  page.set_viewport_size(dict(width=w,height=h))
  for id in ['J07-text1','M06-swap','R10-moon','S02-wind']:
   go('watch/'+id+'/2');seek(22)
   info=ev("""()=>{const [b,c,d]=['.viewport','.captions','.console'].map(s=>document.querySelector(s).getBoundingClientRect())
    return [document.documentElement.scrollWidth-innerWidth,Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top)>1&&Math.min(b.right,c.right)-Math.max(b.left,c.left)>1,d.top<Math.max(c.bottom,b.bottom)-1,Math.ceil(d.bottom-innerHeight)]}""")
   if any(info[:3]):errors.append([id,w,h,info])
   if info[3]>15:print('lower edge',w,h,id,info[3])
 print('responsive',errors[:6])
 page.set_viewport_size(dict(width=1024,height=768))
 go('unit/M10')
 idx=ev("films['M10-meet'].qi")
 go('quiz/M10/'+str(idx));act('hint');act('pick:1');act('judge');act('cause:着眼点')
 assert ev('!state.events.at(-1).ok&&state.events.at(-1).help')
 go('review');assert page.locator('a[href^="#watch/M10-meet/"]').count()
 go('quiz/M10/'+str(idx));act('retry');act('hint');act('pick:0');act('judge')
 assert ev('state.events.at(-1).ok&&state.events.at(-1).help')
 go('test/first');act('begin')
 assert ev('state.test.list.every(x=>testQuestion(x)[5].kind==="第一手")')
 act('examOpt:0');act('submit');act('confirm');act('wrong:0')
 assert ev('state.test.done&&state.events[state.test.list[0].idx].invalid')
 act('endTest')
 go('deck/M10/M10-meet');act('turn');act('grade:2')
 go('watch/J07-text1')
 page.locator('.after-film .primary').click();page.wait_for_selector('[data-act="pick:0"]')
 print('exercise, hints, causes, test filters, exclusion, linked cards OK')
 if not os.getenv('BASE_URL'):
  go('today');act('settings');page.wait_for_function('document.querySelector("#offline").textContent.includes("単元")')
  if page.locator('[data-act="downloadFilms"]').count():
   act('downloadFilms')
   page.wait_for_timeout(1500);print("offline state",ev('document.querySelector("#offline").textContent'),errors[:4])
   page.wait_for_function('document.querySelector("#offline").textContent.includes("57 / 57")',timeout=18000)
  context.set_offline(True)
  page.goto(url+'#watch/R10-moon');page.reload()
  page.wait_for_selector('.board:not(:empty)')
  for f in ['M10-meet','J07-text1','S02-wind']:go('watch/'+f)
  print('offline all subjects and reload OK')
 print('issues',errors[:10])
 assert not errors
 browser.close()
s.shutdown()
