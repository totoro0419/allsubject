"""Browser regression across the last non-video release.

Local only. Requires full Git history, Python 3.12+, Playwright, Chromium and Node.
From the checkout root: CHROME=/path/to/chromium python tests/upgrade.py
The server switches between two isolated copies at one origin. No deployed
files, existing profiles, checkout files or cached build outputs are modified.
"""
import http.server
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import tarfile
import tempfile
import threading
from playwright.sync_api import sync_playwright

BASE = '847dadc41e166294c78f1168e73afef8eaa365ed'
ROOT = Path(__file__).resolve().parents[1]


def snapshots(folder):
    previous = folder / 'old' / 'allsubject'
    current = folder / 'new' / 'allsubject'
    previous.mkdir(parents=True)
    archive = subprocess.check_output(['git', 'archive', BASE], cwd=ROOT)
    with tarfile.open(fileobj=io.BytesIO(archive)) as package:
        # The baseline contains regular assets only, with no links.
        package.extractall(previous, filter='data')
    shutil.copytree(ROOT, current, ignore=shutil.ignore_patterns('.git', 'movies', 'node_modules', '__pycache__'))
    subprocess.run(['node', 'studio/build.mjs'], cwd=current, check=True, stdout=subprocess.DEVNULL)
    return previous, current


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 64


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, request, client, server):
        super().__init__(request, client, server, directory=str(server.active.parent))

    def do_GET(self):
        # Also cut off worker requests on browsers where context offline only
        # affects page traffic. Browser HTTP caching cannot mask SW failures.
        if self.server.blocked:
            self.send_error(503)
        else:
            super().do_GET()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *_):
        pass


def exercise(context, server, current):
    page = context.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    url = 'http://127.0.0.1:' + str(server.server_port) + '/allsubject/'
    ev = page.evaluate

    def go(path):
        ev('x => jump(x)', path)
        page.wait_for_function("""x => {
            const [r,a,p] = x.split('/')
            return location.hash === '#' + x && route === r && arg === a && param === p
        }""", arg=path)

    def hit(action):
        page.locator('[data-act="' + action + '"]:visible').first.click()

    def offline(blocked):
        server.blocked = blocked
        context.set_offline(blocked)

    def from_idb():
        return ev("""() => new Promise((resolve, reject) => {
            const read = db.transaction('learn').objectStore('learn').get('profile')
            read.onsuccess = () => resolve(read.result)
            read.onerror = () => reject(read.error)
        })""")

    page.goto(url)
    page.wait_for_selector('.hero')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    assert ev('caches.keys()') == ['allsubject-v3']
    # Create records in the *old* interface, without writing any fixture state.
    hit('start')
    hit('star')
    go('quiz/M01/0')
    page.fill('#response', '60')
    hit('judge')
    go('quiz/M01/1')
    hit('hint')
    page.fill('#response', '25')
    hit('judge')
    hit('cause:計算')
    go('deck/K1r')
    hit('turn')
    hit('grade:2')
    go('reading')
    page.locator('#reader textarea').fill('根拠を探す')
    page.locator('#reader [data-action="reveal"]').click()
    go('unit/R10')
    hit('star')
    go('test/M')
    hit('begin')
    page.fill('#testValue', '123')
    hit('flag')
    go('record')
    with page.expect_download() as out:
        hit('backup')
    exported = json.loads(out.value.path().read_text())
    before = from_idb()
    fields = ['stars', 'events', 'drafts', 'deck', 'test', 'reader', 'seen', 'recent', 'last']
    baseline = {k: before[k] for k in fields}
    assert baseline == {k: exported[k] for k in fields}
    assert before['stars'] == ['M01', 'R10']
    assert before['drafts']['M010']['ok'] and not before['drafts']['M011']['ok']
    assert before['drafts']['M011']['cause'] == '計算'
    assert before['test']['list'][0]['flag'] and before['test']['list'][0]['value'] == '123'
    assert len(before['deck']) == 1
    assert before['reader']['0-0']['text'] == '根拠を探す'
    # Check the last version was itself usable offline.
    offline(True)
    assert page.reload().from_service_worker
    page.wait_for_selector('[data-act="backup"]')
    assert ev('rank("M01")') == -1
    print('baseline', BASE[:7], 'offline launch, exported and persisted records agree')
    offline(False)

    # Keep the page, URL and storage origin. The browser discovers the SW
    # update through its standard registration API, not by unregistering.
    server.active = current
    version = json.loads((current / 'movies/version.js').read_text().split('=', 1)[1].rstrip(';\n'))
    cache = 'allsubject-films-' + version
    ev("""async () => {
        const sw = navigator.serviceWorker
        const registration = await sw.ready
        const previous = sw.controller
        await registration.update()
        if (sw.controller === previous)
            await new Promise((resolve, reject) => {
                sw.addEventListener('controllerchange', resolve, {once:true})
                setTimeout(() => reject(Error('worker did not take over')), 20000)
            })
    }""")
    page.wait_for_function('navigator.serviceWorker.controller?.state === "activated"', timeout=20000)
    assert ev("caches.keys()") == [cache]
    assert page.reload().from_service_worker
    page.wait_for_selector('[data-act="backup"]')
    assert ev('typeof films !== "undefined" && !!films["M10-meet"]')
    for data in [from_idb(), ev('state')]:
        for k in fields:
            assert data[k] == before[k], ('state migration', k)
    assert ev('validRestore(state)')
    assert ev('rank("M01")') == -1
    assert ev('Object.entries(state.deck).every(([key]) => !!cards[key.replace(/^!/, "")])')
    assert ev('state.test.list.every(x => !!byId[x.id].qs[x.i])')
    assert ev('state.events.filter(e=>e.type==="演習").every(e=>byId[e.id].qs[e.i][0]===e.q)')
    print('upgraded', version, 'old SW cache removed, all tracked profile fields unchanged')
    go('unit/M01')
    assert '保存済み' in page.locator('[data-act=star]').inner_text()
    go('unit/R10')
    assert '保存済み' in page.locator('[data-act=star]').inner_text()
    go('quiz/M01/1')
    page.wait_for_selector('[data-act=retry]')
    assert '25' in page.locator('main').inner_text()
    go('test')
    assert page.locator('#testValue').input_value() == '123'
    assert '解除' in page.locator('[data-act=flag]').inner_text()
    # Fetch and bookmark exactly one film through the upgraded interface.
    go('watch/M10-meet')
    page.wait_for_selector('.board:not(:empty)')
    page.locator('[data-player="next"]:visible').first.click()
    page.locator('[data-player="bookmark"]:visible').first.click()
    position = from_idb()['watch']['M10-meet']
    assert position['star'] and position['at'] > 0
    files = ev('async name => (await (await caches.open(name)).keys()).map(r => r.url)', cache)
    assert all(url + name in files for name in ['movies/M10.json', 'movies/math-art.mjs', 'cinema.js'])
    assert url + 'movies/M17.json' not in files
    offline(True)
    assert page.reload().from_service_worker
    page.wait_for_selector('.board:not(:empty)')
    assert ev('state.watch["M10-meet"].star')
    assert abs(ev('Number(document.querySelector("#seek").value)') - position['at']) < .15
    go('review')
    page.wait_for_selector('a[href="#watch/M10-meet"]')
    final = from_idb()
    for k in ['stars', 'events', 'deck', 'test', 'reader']:
        assert final[k] == before[k], ('offline', k)
    print('new offline launch: film rendering, seek, saved film, earlier unit bookmarks and study data OK')

    # Import the actual download offline. This test uses disposable browser data.
    go('record')
    with page.expect_file_chooser() as upload:
        hit('restore')
    upload.value.set_files({
        'name': out.value.suggested_filename, 'mimeType': 'application/json',
        'buffer': out.value.path().read_bytes()
    })
    hit('confirmRestore')
    assert from_idb() == exported
    assert ev('state') == exported
    hit('undoRestore')
    assert from_idb() == final
    assert ev('state') == final
    assert not errors, errors
    print('legacy JSON import and undo offline: exact persisted profiles recovered')


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp:
        old, new = snapshots(Path(tmp))
        with Server(('127.0.0.1', 0), Handler) as server:
            server.active, server.blocked = old, False
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                with sync_playwright() as api:
                    browser = api.chromium.launch(executable_path=os.getenv('CHROME'), args=['--no-sandbox'])
                    exercise(browser.new_context(viewport={'width':1024, 'height':768}), server, new)
                    browser.close()
            finally:
                server.shutdown()
