from pathlib import Path
import subprocess as sp,time,json
import sys,tempfile
if len(sys.argv)<2: sys.exit('python3 tools/tsurukame/export.py OUTPUT [--html-only]')
output=Path(sys.argv[1])
output.mkdir(exist_ok=True,parents=True)
tempdir=tempfile.TemporaryDirectory()
root=Path(tempdir.name)
if any((output / ('Allsubject-Tsurukame.'+ext)).exists() for ext in ('mp4','html')): sys.exit('Use a fresh output folder.')
folder=Path('math/tsurukame')
s=(folder/'index.html').read_text()
s=s.replace('<link rel="stylesheet" href="board.css">','<style>\n'+(folder/'board.css').read_text()+'\n</style>')
for script in ['chalk.js','lesson.js','player.js']:
  s=s.replace('<script src="'+script+'"></script>','<script>\n'+(folder/script).read_text()+'\n</script>')
assert not 'src="' in s
(output/'Allsubject-Tsurukame.html').write_text(s)
if '--html-only' in sys.argv: sys.exit()
sp.run(['node','tools/tsurukame/frames.cjs',str(root)],check=True)
data=json.loads((root/'timeline.json').read_text())
chapters={s['i']:s['part']+('｜'+s['name'] if s['part'] not in ('まとめ','はじめに') else '') for i,s in enumerate(data) if i==0 or s['part']!=data[i-1]['part']}
def run(args):
 sp.run(['ffmpeg','-nostdin','-loglevel','error','-y']+args,check=True)
meta=';FFMETADATA1\ntitle=つるかめ算｜動く黒板\nartist=Allsubject\n'
merged=''
duration=0
for i,chapter in enumerate(chapters):
 nxt=list(chapters)[i+1] if i<len(chapters)-1 else len(data)
 start=duration
 items=[]
 for scene in data[chapter:nxt]:
  for j,step in enumerate(scene['steps']):
   end=scene['steps'][j+1] if j<len(scene['steps'])-1 else scene['n']
   items.append((root/f"{scene['i']}-{step}.jpg",end-step))
   duration+=end-step
 f=root/f'part{i}.txt'
 f.write_text('ffconcat version 1.0\n'+''.join(f"file {p.name}\noption framerate 20\nduration {d/20:.2f}\n" for p,d in items)+f"file {items[-1][0].name}\noption framerate 20\n")
 out=root/f'chunk{i}.mp4'
 merged+=f"file {out.name}\n"
 meta+=f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={start*50}\nEND={duration*50}\ntitle={chapters[chapter]}\n"
 print(i,chapter,'now encoding',len(items),time.ctime(),flush=True)
 tmp=root/f'enc{i}.mp4'
 run(['-threads','1','-f','concat','-safe','0','-i',str(f),'-frames:v',str(duration-start),'-vf','fps=20,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-threads','2','-g','80','-an',str(tmp)])
 tmp.rename(out)
 print(i,'finished',out.stat().st_size,time.ctime(),flush=True)
(root/'meta.txt').write_text(meta)
(root/'merge.txt').write_text(merged)
run(['-f','concat','-safe','0','-i',str(root/'merge.txt'),'-i',str(root/'meta.txt'),'-map','0:v','-map_metadata','1','-map_chapters','1','-c','copy','-movflags','+faststart',str(output/'Allsubject-Tsurukame.mp4')])
