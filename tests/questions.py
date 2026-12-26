"""Exercise real auto-pauses, rotation and answer recovery in the routed player.
Set CHROME if needed. --every visits all question boundaries on a tablet viewport.
"""
import os, sys, threading, http.server
from playwright.sync_api import sync_playwright

http.server.SimpleHTTPRequestHandler.log_message=lambda *a:None
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=os.getenv('BASE_URL','http://127.0.0.1:'+str(server.server_port)+'/')
sizes=[(360,800),(390,844),(768,1024),(1024,768),(1366,768),(800,360),(844,390),(1024,1366),(640,360),(960,540),(568,320)]

# Controls and the lesson must be geometrically disjoint from the answer area.
# On small landscape phones the column can scroll, but the controls must remain reachable.
measure="""() => {
 const get=s=>document.querySelector(s)
 const rect=s=>get(s).getBoundingClientRect()
 const panel=rect('.prompt'),drawing=rect('.viewport'),controls=rect('.console')
 const overlaps=(a,b)=>Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1 &&
                           Math.min(a.right,b.right)-Math.max(a.left,b.left)>1
 const fails=[]
 if(!get('.questioning')||get('dialog[open]')||get('.playing'))fails.push('modal or still playing')
 if([drawing,controls,rect('.captions')].some(a=>overlaps(panel,a)))fails.push('panel covers lesson')
 if(overlaps(drawing,controls))fails.push('controls cover drawing')
 if(document.documentElement.scrollWidth>innerWidth+1 || get('.prompt').scrollWidth>get('.prompt').clientWidth+2)
   fails.push('horizontal overflow')
 if(drawing.width<216||drawing.height<100||panel.width<240)fails.push('empty column')
 if(panel.top>=innerHeight)fails.push('question below fold')
 const options=Array.from(document.querySelectorAll('[data-option]'))
 if(options.length!==3)fails.push('missing choices')
 for(const b of [...options,get('[data-player=carry]'),get('[data-player=replay-question]')]){
   const a=b.getBoundingClientRect()
   if(a.left<panel.left-1||a.right>panel.right+1||a.height<39||b.scrollWidth>b.clientWidth+2)fails.push('cropped button '+b.textContent)
 }
 if(!get('.board:not(:empty)')||!get('h2[tabindex="-1"]'))fails.push('missing context')
 return fails
}"""

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'],
        proxy={'server':os.environ['HTTPS_PROXY']} if os.getenv('BASE_URL') and os.getenv('HTTPS_PROXY') else None)
    page=browser.new_page(viewport={'width':1024,'height':768},has_touch=True)
    page.set_default_timeout(80000 if os.getenv('BASE_URL') else 7000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    ev=page.evaluate
    def action(name):
        page.locator('[data-player="'+name+'"]:visible').first.tap()
    def goto(id):
        ev("id=>jump('watch/'+id+'/0')",id)
        page.wait_for_function("id=>state.lastFilm===id&&document.querySelector('.board:not(:empty)')",arg=id)
        assert ev("""async id=>(await Cinema.getFilm(id))[0].scenes[0].text===document.querySelector('.captions').textContent""",id),id
    def prompt(i):
        ev("""async i=>{
            const [l]=await Cinema.getFilm(state.lastFilm),s=Cinema.timeline(l).chapters.filter(s=>s.question)[i]
            const e=document.querySelector('#seek');e.value=s.end-.07
            e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))
        }""",i)
        action('play')
        page.wait_for_selector('.questioning .prompt:visible')
    def rotate():
        for w,h in sizes:
            page.set_viewport_size({'width':w,'height':h})
            issues=ev(measure)
            if issues: errors.append([id,w,h,issues])
        page.set_viewport_size({'width':1024,'height':768})
    page.goto(base,wait_until='domcontentloaded',timeout=90000)
    page.wait_for_selector('.featured')
    page.wait_for_function('navigator.serviceWorker.controller!=null')
    for id,i in [('M10-meet',0),('J07-text1',0),('J07-textbook0',0),('R10-moon',1),('S02-wind',0)]:
        goto(id)
        prompt(i)
        if 'textbook' in id:
            page.locator('.prompt .passage summary').tap()
            assert page.locator('.prompt .passage p').count()==7
            assert not ev(measure),id
            page.locator('.prompt .passage summary').tap()
        rotate()
        action('full')
        page.wait_for_function("document.fullscreenElement||document.querySelector('.maximized')")
        assert not ev(measure),id
        action('full')
        page.wait_for_function("!document.fullscreenElement&&!document.querySelector('.maximized')")
        action('replay-question')
        assert ev('!!document.querySelector(".studio.playing")&&!document.querySelector(".has-panel")')
        action('play')
        prompt(i)
        page.locator('[data-option="2"]').tap()
        assert ev("!!document.querySelector('.wrong[aria-pressed=true]')&&!!document.querySelector('.correct')&&!state.events.at(-1).ok")
        rotate()
        snapshot='[state.events.length,document.querySelector(".answers").innerText,document.querySelector(".feedback").innerText]'
        data=ev(snapshot)
        page.reload()
        page.wait_for_selector('.questioning .wrong:visible')
        assert ev(snapshot)==data,'changed answer or duplicate log on reload '+id
        action('carry')
        assert ev("!!document.querySelector('.studio.playing')&&!state.watch[state.lastFilm].checkpoint")
        action('play')
        prompt(i)
        page.locator('[data-option="1"]').tap()
        assert ev("!!document.querySelector('.correct[aria-pressed=true]')&&state.events.at(-1).ok")
        print(id,'paused, reviewed, answered, restored, resumed')
    print('representative lessons, orientations',len(sizes),'issues',errors[:8])
    if '--every' in sys.argv:
        w,h=map(int,os.getenv("QUESTION_VIEW","1024x768").split("x"))
        page.set_viewport_size({'width':w,'height':h})
        print('checking every pause',w,h)
        result=ev("""async check=>{
          const wait=async (predicate,id)=>{
            const start=performance.now()
            while(!predicate()) {
              if(performance.now()-start>12000)throw Error('timeout '+id)
              await new Promise(requestAnimationFrame)
            }
          }
          let failures=[],n=0
          for(const id of Object.keys(films)){
            jump('watch/'+id+'/0')
            await wait(()=>state.lastFilm===id&&document.querySelector('.board:not(:empty)'),id)
            const [l]=await Cinema.getFilm(id),c=Cinema.timeline(l).chapters
            const ex=c.findIndex(s=>s.example||s.title.includes('例題')||s.text===l.example)
            const e=document.querySelector('#seek')
            for(const s of c.filter(x=>x.question)){
              n++
              e.value=s.end-.02
              e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))
              document.querySelector('[data-player=play]').click()
              await wait(()=>document.querySelector('.questioning .prompt'),id)
              const panel=document.querySelector('.prompt')
              let items=check()
              if(panel.querySelector('h2').textContent!==s.question[0])items.push('incorrect prompt')
              if(ex>=0&&s.i>=ex&&!panel.textContent.includes(l.example))items.push('no example')
              if(items.length)failures.push([id,s.i,...items])
              panel.querySelector('[data-option="3"]').click()
              if(!panel.querySelector('.correct')||!panel.querySelector('.wrong')||
                 !panel.querySelector('.feedback').textContent.includes(s.question[4])) failures.push([id,'feedback'])
              items=check()
              if(items.length)failures.push([id,s.i,'answered',...items])
            }
          }
          return {n,failures}
        }""".replace('async check=>{','async ()=>{ const check='+measure+';'))
        print('all pauses',result['n'],'failures',len(result['failures']),result['failures'][:10])
        assert not result['failures']
    assert not errors,errors[:10]
    browser.close()
