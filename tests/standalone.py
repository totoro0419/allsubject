"""Build a portable HTML edition. Run from project root with Python 3."""
from pathlib import Path
import re,base64,sys,html
def read(f):
    return Path(f).read_text('utf-8')
def data(f):
    return 'data:image/svg+xml;base64,'+base64.b64encode(Path(f).read_bytes()).decode()
def inline(m):
    source=read(m.group(1))
    if m.group(1)=='cinema.js':
        import json
        lectures={f.stem:json.loads(f.read_text('utf-8')) for f in Path('movies').glob('???.json')}
        artists=[]
        for f in sorted(Path('movies').glob('*-art.mjs')):
            js=read(f).replace('export default function draw','function draw')
            artists.append(json.dumps(f.stem[:-4])+':(()=>{'+js+'\nreturn draw})()')
        start=source.index('const getArt')
        end=source.index('const key',start)
        source=source[:start]+'const lectures='+json.dumps(lectures,ensure_ascii=False)+',artists={'+','.join(artists)+'}; async function getFilm(id){const u=films[id].unit;return [lectures[u].find(d=>d.id===id),artists[subjectArt[u[0]]]]}\n'+source[end:]
    if m.group(1)=='app.js':
        source=source.replace('href="./rs-notes.md" target="_blank"','href="#credits"')
        source=source.replace('const pages = {','const pages = {credits:()=>titleRow("資料の出典","unit/S12")+box(document.querySelector("#credits").innerHTML,"lesson"),')
        source=source.replace("btn('refresh', '教材の更新を確認', 'outline')", "''")
    return '<script>'+source.replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="([^"]+)"></script>',inline,read('index.html'))
h=h.replace('<link rel="manifest" href="./app.webmanifest">','')
h=h.replace('<link rel="stylesheet" href="./style.css">','<style>'+read('style.css').replace('alpine.svg',data('alpine.svg'))+'</style>')
h=h.replace('<link rel="stylesheet" href="./studio.css">','<style>'+read('studio.css')+'</style>')
h=h.replace('href="./icon.svg"','href="'+data('icon.svg')+'"').replace('src="icon.svg"','src="'+data('icon.svg')+'"')
h=h.replace('<main class="wrap">','<template id="credits">'+html.escape(read('rs-notes.md'))+'</template><main class="wrap">')
Path(sys.argv[1] if len(sys.argv)>1 else 'Allsubject.html').write_text(h,'utf-8')

