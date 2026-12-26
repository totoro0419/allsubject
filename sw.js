// Changing any app asset also changes version.js during the Pages build.
importScripts('./movies/version.js')
const id='allsubject-films-'+self.lessonRelease
const shell='./ index.html app.webmanifest icon.svg style.css studio.css alpine.svg art.js scope.js math.js japanese.js kanji.js reading.js science.js society.js map.js math-guide.js rs-guide.js jp-guide.js challenge.js rs-notes.md lab.js movies/index.js movies/bank.js school.js cinema.js app.js'.split(' ')
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const c=await caches.open(id)
  await c.addAll(shell.map(u=>new Request(u,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==id&&k.startsWith('allsubject-'))await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
   const c=await caches.open(id)
   const hit=await c.match(req,{ignoreSearch:true})
   if(hit)return hit
   const res=await fetch(req,{cache:'reload'})
   if(res.ok&&/\/movies\/[A-Za-z0-9_-]+\.(json|mjs)$/.test(new URL(req.url).pathname)){
     try{await c.put(req,res.clone())}catch{/* A full cache must not block a lesson. */}
   }
   return res
 })())
})
