// Layout is in map units. Pan and zoom affect one transform, never the DOM order.
const W = 238, H = 88, DX = 300, DY = 116
function layout(units, columns) {
  const positions = new Map(), paths = []
  const put = (id,x,y) => positions.set(id, {x,y})
  if (columns) {
    units.forEach((u,i) => put(u.id, i%columns*DX, Math.floor(i/columns)*DY))
  } else {
    // Place each connected component in its own horizontal band. Prerequisites
    // outside the chapter are navigable from the inspector.
    const ids = new Set(units.map(u => u.id))
    const edges = units.flatMap(u => u.deps.filter(id => ids.has(id)).map(id => [id,u.id]))
    let top = 0
    for (const u of units) {
      if (positions.has(u.id)) continue
      const group = new Set([u.id])
      for (const id of group) for (const [a,b] of edges) {
        if (a===id || b===id) group.add(a===id?b:a)
      }
      const depth = new Map(), layers = []
      for (const v of units.filter(v => group.has(v.id))) {
        const d = Math.max(0,...v.deps.filter(id => group.has(id)).map(id => depth.get(id)+1))
        depth.set(v.id,d)
        ;(layers[d] ||= []).push(v)
      }
      const rows = Math.max(...layers.map(l => l.length))
      layers.forEach((layer,x) => layer.forEach((v,i) =>
        put(v.id, x*DX, top+((rows-layer.length)/2+i)*DY)))
      for (const [a,b] of edges.filter(([a]) => group.has(a))) {
        const src = positions.get(a), dst = positions.get(b)
        const x = src.x+W, y = src.y+H/2, X = dst.x, Y = dst.y+H/2
        let path = 'M'+x+' '+y
        if (X-x > DX) {
          path += 'H'+(x+18)+'V'+(top-14)+'H'+(X-18)+'V'+Y
        } else if (y!==Y) {
          // Fan out from separate trunks so two unrelated parents do not share a line.
          const parents=layers[depth.get(a)]
          const lane=(parents.indexOf(a)+.5)/parents.length
          const mid=x+12+lane*(X-x-24), r=Math.sign(Y-y)*8
          path += 'H'+(mid-8)+'Q'+mid+' '+y+' '+mid+' '+(y+r)+'V'+(Y-r)+'Q'+mid+' '+Y+' '+(mid+8)+' '+Y
        }
        paths.push({a,b,path:path+'H'+X})
      }
      top += rows*DY + 12
    }
  }
  const points = [...positions.values()]
  return {positions,paths,width:Math.max(...points.map(p=>p.x))+W,height:Math.max(...points.map(p=>p.y))+H}
}

function createMap(field, plane, save) {
  let graph, view, key
  const pointers = new Map()
  const width = () => field.clientWidth, height = () => field.clientHeight
  const limit = (n,min,max) => Math.max(min,Math.min(max,n))
  const fit = () => Math.min(1.14,(width()-36)/graph.width,(height()-30)/graph.height)
  const place = () => {
    const {z} = view
    view.x = limit(view.x,Math.min(width()/2,64)-graph.width*z,width()-Math.min(width()/2,64))
    view.y = limit(view.y,Math.min(height()/2,48)-graph.height*z,height()-Math.min(height()/2,48))
    plane.style.transform = 'translate('+view.x+'px,'+view.y+'px) scale('+z+')'
    document.getElementById('fit').textContent = Math.round(z*100)+'%'
    save(key,{...view,w:width(),h:height()})
  }
  function center(id,z=view.z) {
    const p=graph.positions.get(id)
    view = {z,x:(width()-z*(p?2*p.x+W:graph.width))/2,y:(height()-z*(p?2*p.y+H:graph.height))/2}
    place()
  }
  function zoom(factor, x=width()/2, y=height()/2, dx=0,dy=0) {
    const z=limit(view.z*factor,Math.min(.4,fit()),2.25)
    view.x=x-(x-dx-view.x)*z/view.z
    view.y=y-(y-dy-view.y)*z/view.z
    view.z=z
    place()
  }
  function load(id,data,stored,selected) {
    key=id
    graph=data
    pointers.clear()
    if (stored && stored.w===width() && stored.h===height()) {
      view={...stored}
      place()
    } else {
      const z=fit()
      if (z<.65) {
        // Keep the parent and its three branches in view even on short screens.
        const scale=Math.min(.86,Math.max(.54,(width()-16)/(W+DX)),Math.max(.54,(height()-10)/(H+2*DY)))
        center(selected,scale)
        const roomX=width()-graph.width*scale, roomY=height()-graph.height*scale
        view.x=roomX>=0?roomX/2:limit(view.x,roomX-12,12)
        view.y=roomY>=0?roomY/2:limit(view.y,roomY-12,12)
        place()
      }
      else center(null,z)
    }
  }
  const focus = id => {
    const p=graph.positions.get(id)
    if (!p) return
    const x=view.x+view.z*p.x, y=view.y+view.z*p.y
    if (x<0 || y<0 || x+W*view.z>width() || y+H*view.z>height()) center(id)
  }
  document.getElementById('more').onclick=()=>zoom(1.2)
  document.getElementById('less').onclick=()=>zoom(1/1.2)
  document.getElementById('fit').onclick=()=>center(null,fit())
  field.onwheel=e=>{
    e.preventDefault()
    const box=field.getBoundingClientRect()
    zoom(Math.exp(-limit(e.deltaY*(e.deltaMode?16:1),-140,140)*.002),e.clientX-box.left,e.clientY-box.top)
  }
  let moved=false
  function gesture() {
    const [a,b=a]=pointers.values()
    const box=field.getBoundingClientRect()
    return {x:(a.x+b.x)/2-box.left,y:(a.y+b.y)/2-box.top,dist:Math.hypot(a.x-b.x,a.y-b.y)}
  }
  field.onpointerdown=e=>{
    if (e.button!==0) return
    moved=!!pointers.size
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    e.target.setPointerCapture(e.pointerId)
  }
  field.onpointermove=e=>{
    const p=pointers.get(e.pointerId)
    if (!p || (!moved && Math.hypot(p.x-e.clientX,p.y-e.clientY)<6)) return
    field.classList.add('moving')
    moved=true
    const old=gesture()
    p.x=e.clientX
    p.y=e.clientY
    const now=gesture()
    zoom(old.dist && now.dist?now.dist/old.dist:1,now.x,now.y,now.x-old.x,now.y-old.y)
  }
  field.onpointerup=field.onpointercancel=field.onlostpointercapture=e=>{
    pointers.delete(e.pointerId)
    if (!pointers.size) field.classList.remove('moving')
  }
  field.addEventListener('click',e=>{
    if (moved && e.detail) { e.stopImmediatePropagation(); e.preventDefault() }
  },true)
  field.onkeydown=e=>{
    const dirs={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}
    if (dirs[e.key]) { e.preventDefault(); zoom(1,0,0,...dirs[e.key]) }
    if (e.key==='+' || e.key==='-') zoom(e.key==='+'?1.2:1/1.2)
  }
  field.onfocusin=e=>{
    if (e.target.matches('button:focus-visible')) focus(e.target.dataset.unit)
  }
  return {load,center,focus}
}
