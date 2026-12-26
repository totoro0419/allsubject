"""Try a real previous film, then refresh the worker on the same IndexedDB origin."""
import json, os, subprocess, tempfile, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
import upgrade

upgrade.BASE='933cb1749ad04744913c70648da3343e448c5c64'
with tempfile.TemporaryDirectory() as tmp:
    old,new=upgrade.snapshots(Path(tmp))
    subprocess.run(['node','studio/build.mjs'],cwd=old,check=True,stdout=subprocess.DEVNULL)
    with upgrade.Server(('127.0.0.1',0),upgrade.Handler) as server, sync_playwright() as api:
        server.active,server.blocked=old,False
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=api.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1024,'height':768})
        page.set_default_timeout(18000)
        ev=page.evaluate
        page.goto(f'http://127.0.0.1:{server.server_port}/allsubject/#watch/J07-text1')
        page.wait_for_selector('.board:not(:empty)')
        page.wait_for_function('navigator.serviceWorker.controller!=null')
        page.locator('[data-player=bookmark]').click()
        old_wrong=ev("""async()=>{
          const [l]=await Cinema.getFilm('J07-text1'), sc=Cinema.timeline(l).chapters.find(s=>s.question)
          const seek=document.querySelector('#seek')
          seek.value=sc.end-.12
          seek.dispatchEvent(new Event('input'));seek.dispatchEvent(new Event('change'))
          document.querySelector('[data-player=play]').click()
          return sc.question[2]
        }""")
        page.get_by_role('button',name=old_wrong,exact=True).click()
        first=ev('state.events.at(-1)')
        assert not first['ok'] and first['scene']==2
        ev("jump('today')")
        page.wait_for_selector('.featured')
        server.active=new
        ev("""async()=>{
          const sw=navigator.serviceWorker, old=sw.controller, reg=await sw.ready
          await reg.update()
          if(sw.controller===old)await new Promise(resolve=>sw.addEventListener('controllerchange',resolve,{once:true}))
        }""")
        page.wait_for_function('navigator.serviceWorker.controller.state==="activated"')
        version=json.loads((new/'movies/version.js').read_text().split('=',1)[1])
        assert ev('caches.keys()')==['allsubject-films-'+version]
        assert page.reload().from_service_worker
        page.wait_for_selector('.featured')
        ev("jump('review')")
        page.wait_for_selector('a[href="#watch/J07-text1/3"]')
        assert ev('state.events.at(-1)')==first
        ev("jump('watch/J07-text1')")
        page.wait_for_selector('.board:not(:empty)')
        assert ev('state.watch["J07-text1"].star&&state.watch["J07-text1"].revision===2')
        assert ev("document.querySelector('.board-title b').textContent==='04'")
        page.locator('[data-player=play]').click()
        page.locator('[data-option="1"]').click()
        assert ev('state.events.at(-1).ok')
        ev("jump('review')")
        page.wait_for_function("route==='review'&&!document.querySelector('.studio')")
        assert not page.locator('a[href="#watch/J07-text1/3"]').count()
        print('Film upgrade',version,'bookmark, time, revised prompt, review and correction OK')
        browser.close()
        server.shutdown()
