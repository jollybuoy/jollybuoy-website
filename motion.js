import {drawPhone,feature,intro} from './phone.js'
import {interactive} from './frame.js'
import {bg,drawCinema,duration,layers as scenes} from './cinema.js'
import {makeProjector} from './relief.js'
const color={food:'22,107,255',travel:'37,232,217',auto:'255,102,36',estate:'116,167,255',pizza:'246,124,34',fitness:'64,239,250',retail:'175,102,255',winter:'154,190,255',concert:'235,74,221',beauty:'245,168,160',services:'240,185,95',consult:'113,174,247'}
const still={travel:5.04,pizza:4.55,auto:5.47}
function player(root,signal,preview=false,onScene,onPanel){
 const tool=root.dataset.tool==='demo'
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false})
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const frames=Object.fromEntries(Array.from(root.querySelectorAll('[data-layer]'),o=>[o.dataset.layer,o]))
 const posters=root.querySelector('.first')
 // Artwork sits outside the device frame, so its DOM position differs from playback order.
 const byKey=new Map(Array.from(root.querySelectorAll('[data-card]'),el=>[el.dataset.card,el]))
 const keys=preview?[]:root.dataset.reel.split(' '),home=root.classList.contains('carousel')
 const cards=keys.map(key=>byKey.get(key))
 // Two successive 30% duration cuts keep the full homepage animations at 49% of the original runtime.
 const playbackRate=home?1/0.49:1
 const dots=preview?[]:[...(home?document:root).querySelectorAll('[data-jump]')]
 const device=n=>dots[n].dataset.shell
 const step=(dir=1)=>(index+dir+keys.length)%keys.length
 const gaming=()=>home&&key==='games'
 const gpu=makeProjector(),view={gpu,x:0,y:0}
 let swiped=0,x=0,y=0,active=!preview,seen=true,id=0,dead=false,down,clock=home?.46:tool?2.38:.55,last=0,index=0,key=keys[0]
 let needed=[],loaded=false,waiting=0,failed=false,posterKey=''
 const listen=(el,n,fn)=>el?.addEventListener(n,fn,{signal})
 const ready=k=>frames[k]?.complete&&frames[k].naturalWidth
 const phone=()=>!preview&&root.dataset.device==='phone'
 const quick=()=>home&&key==='food'
 const durationFor=()=>gaming()?7:quick()?7.8:key==='travel'?7.18:duration+(phone()&&feature[key]?intro:0)
 // Keep the poster in the layout until the opaque canvas has painted a frame.
 // An incomplete or broken layer is never passed to drawImage.
 function poster(){
   canvas.style.visibility='hidden'
   if(home)root.style.opacity='1'
   if(!posters)return
   const main=phone()?feature[key]||'plate':bg[key]
   const alternatives=phone()?['plate',bg[key]]:key==='estate'?['lounge','portraitHome']:
     key==='pizza'?['feast']:key==='auto'?['speedster']:['cloudspace','opsview','engineering']
   const source=ready(main)?main:alternatives.find(ready)||main
   posters.style.objectFit=source==='speedster'?'contain':'cover'
   if(posterKey!==source){
     const next=frames[source]
     const src=next?.currentSrc||next?.src
     if(src&&posters.src!==src)posters.src=src
     posterKey=source
   }
   posters.hidden=!frames[source]||!!frames[source].complete&&!ready(source)
   // Keep the live menu legible even if a remote image was unavailable.
   if(posters.parentElement)posters.parentElement.style.background=posters.hidden?
     'radial-gradient(ellipse at 70% 12%,rgba(var(--light),.38),#041029 62%,#030611)':''
 }
 function prepare(){
   failed=false;waiting=0
   if(gaming()){
     needed=[]
     loaded=true
     return
   }
   needed=[bg[key],...(scenes[key]||[])]
   if(phone()){
     needed.push('plate')
     if(feature[key])needed.push(feature[key])
   }
   loaded=needed.every(ready)
   if(!loaded||!c)poster()
 }
 const board=preview?null:interactive(root,cards,signal,name=>{
   onPanel?.(name,key)
 })
 function togglePanel(){
    const chosen=cards[index]
    if(phone()){chosen.click();return}
    const dest=board.inPanel()?'.mini-logo':'[data-mini="list"]'
    const next=chosen.querySelector(dest)
    next?.click()
 }
 function sync(n){
   index=n;key=keys[n]
   root.dataset.active=key
   if(home){
     root.dataset.device=device(n)
     document.body.dataset.scene=key
     document.body.style.setProperty('--light',color[key]||'72,148,255')
   }
   prepare()
   cards.forEach(el=>el.hidden=el.dataset.card!==key)
   board?.set(cards[n]);onScene?.(n,key)
   dots.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)))
 }
 function visible(){return !dead&&active&&seen&&!document.hidden&&c&&key}
 function draw(now){
   id=0
   if(!visible())return
   if(last&&!media.matches&&now-last<(tool?30:1000/86)){id=requestAnimationFrame(draw);return}
   const dt=last?Math.min(.10,(now-last)/1000):0
   last=now
   if(!loaded)waiting+=dt
   // A stalled image must not halt the entire reel. User-selected cards stay put.
   if(!media.matches&&(loaded||failed||waiting>=3))clock+=dt*playbackRate
   let length=durationFor()
   const locked=!!down||board?.locked()
   if(clock>=length){
     clock%=length
     if(!tool&&!preview&&!locked)sync(step())
     length=durationFor()
   }
   if(gaming()){
     const fade=locked||media.matches?1:Math.min(1,clock/.31,(length-clock)/.31)
     root.style.opacity=String(fade)
     dots[index].style.setProperty('--elapsed',media.matches?'1':String(clock/length))
     if(!media.matches)id=requestAnimationFrame(draw)
     return
   }
   const asPhone=phone(),notebook=!asPhone&&!preview
   if(notebook)board.fit()
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(w>1&&h>1&&loaded&&!failed){
     // The angled display occupies only part of the shell. Render at the
     // visible scale plus headroom for the nearest edge and Retina displays.
     const quality=notebook?Math.max(.28,Math.min(1,(board.width||1536)/1536)):1
     const ratio=Math.min(tool?1.72:2.5,Math.max(1.65,window.devicePixelRatio||1)*quality,asPhone?1920/w:3000/w,2400/h,Math.sqrt(3900000/(w*h)))
     const W=Math.round(w*ratio),H=Math.round(h*ratio)
     if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
     const t=media.matches?(still[key]||4.28):clock
     const f=1-Math.exp(-dt*7)
     view.x+=(x-view.x)*f;view.y+=(y-view.y)*f
     // Fit the full café animation into its shorter scene.
     const phase=quick()&&!media.matches?t*1.44:t
     try{(asPhone?drawPhone:drawCinema)(c,frames,key,phase,W,H,view)}
     catch(err){
       // Reset the complete canvas state, including nested transforms and clips.
       failed=true;canvas.width=W;poster()
       if(!view.reported){view.reported=true;console.warn('Static fallback for '+key,err)}
     }
     if(!failed){
       if(canvas.style.visibility==='hidden'){
         canvas.style.visibility='visible'
         if(posters?.parentElement)posters.parentElement.style.background=''
       }
       const fade=locked||tool||preview&&(key==='pizza'||key==='auto')?0:Math.max(0,1-t/.47,1-(length-t)/.46)
       const opacity=String(asPhone?1-fade*.41:1-fade*.97)
       if(canvas.style.opacity!==opacity)canvas.style.opacity=opacity
       if(posters&&!posters.hidden)posters.hidden=true
       if(home){
         const toDevice=device
         const out=toDevice(index)!==toDevice(step())?(length-t)/.31:1
         const enter=toDevice(index)!==toDevice(step(-1))?t/.31:1
         const alpha=String(locked?1:Math.min(1,out,enter))
         if(root.style.opacity!==alpha)root.style.opacity=alpha
       }
       if(dots[index])dots[index].style.setProperty('--elapsed',media.matches?'1':String(clock/length))
     }
   }
   if(!media.matches&&((loaded&&!failed)||(!tool&&!preview)))id=requestAnimationFrame(draw)
 }
 function start(){
   if(id)cancelAnimationFrame(id)
   id=last=0
   if(visible())id=requestAnimationFrame(draw)
 }
 function go(n){
   if(!keys.length)return
   sync((n+keys.length)%keys.length)
   clock=media.matches?3:(key==='pizza'?.23:tool&&phone()?2.04:1.19)
   start()
 }
 canvas.style.visibility='hidden'
 if(!preview)sync(0)
 canvas.hidden=false
 dots.forEach((el,i)=>listen(el,'click',()=>go(i)))
 listen(root,'pointermove',e=>{
   if(media.matches||gaming())return
   const bounds=canvas.getBoundingClientRect()
   x=Math.min(1,Math.max(-1,2*(e.clientX-bounds.left)/bounds.width-1))
   y=Math.min(1,Math.max(-1,2*(e.clientY-bounds.top)/bounds.height-1))
 })
 listen(root,'pointerleave',()=>{x=y=0;down=null})
 if(!preview){
   // Only swallow the compatibility click from the swipe itself. A second
   // pointerdown, keyboard activation or a linked menu's click() is deliberate.
   root.addEventListener('click',e=>{
     if(!swiped||!e.detail||Date.now()-swiped>420)return
     swiped=0;e.preventDefault();e.stopImmediatePropagation()
   },{capture:true,signal})
   listen(root,'pointerdown',e=>{
     swiped=0;down=null
     if(e.isPrimary===false||e.button>0)return
     down={x:e.clientX,y:e.clientY,id:e.pointerId,swipe:!e.target.closest?.('button')}
   })
   listen(root,'pointercancel',()=>down=null)
   listen(root,'pointerup',e=>{
     const start=down;down=null
     if(!start?.swipe||start.id!==e.pointerId)return
     const dx=e.clientX-start.x,dy=e.clientY-start.y
     if(Math.abs(dx)>Math.max(47,Math.abs(dy)*1.35)){swiped=Date.now();go(step(dx<0?1:-1))}
   })
 }
 for(const [name,el] of Object.entries(frames))if(!el.complete){
   const settled=()=>{
     if(dead||!needed.includes(name))return
     loaded=needed.every(ready)
     if(!loaded||!c)poster()
     start()
   }
   listen(el,'load',settled);listen(el,'error',settled)
 }
 listen(window,'resize',start);listen(document,'visibilitychange',start);listen(media,'change',start)
 const io=window.IntersectionObserver?new IntersectionObserver(([e])=>{seen=e.isIntersecting;start()}):null
 const ro=window.ResizeObserver?new ResizeObserver(start):null
 // The canvas is hidden on the illustrated slide. Keep timing the visible stage.
 io?.observe(home?root:canvas);ro?.observe(canvas)
 start()
 return {
  go,togglePanel,
  select(next,on=true){if(key!==next){key=next;clock=next==='pizza'?.1:1.44;prepare()}active=on;start()},
  dispose(){dead=true;start();io?.disconnect();ro?.disconnect();gpu.dispose()
    if(home){delete document.body.dataset.scene;document.body.style.removeProperty('--light')}}
 }
}
export function demoPlayer(stage,signal,onScene,onPanel){return player(stage,signal,false,onScene,onPanel)}
export function cinema(stage,signal){return player(stage,signal).dispose}
export function prepareSample(builder,signal){
 const zone=builder.querySelector('.device-zone'),btn=zone.querySelector('.enlarge')
 const detailCanvas=zone.querySelector('.detail-canvas')
 const pictures=Object.fromEntries([...zone.querySelectorAll('[data-layer]')].map(e=>[e.dataset.layer,e]))
 function detail(key,pick){
   if(!detailCanvas)return
   const ctx=detailCanvas.getContext('2d')
   if(!ctx||detailCanvas.dataset.thumb===key+pick)return
   const images=[bg[key],...(scenes[key]||[])].map(k=>pictures[k])
   const request=detailCanvas.dataset.thumb=key+pick
   const cover=zone.querySelector('[data-industry="'+key+'"]')
   const ready=img=>img?.complete&&img.naturalWidth
   function paint(){
     if(signal.aborted||detailCanvas.dataset.thumb!==request)return
     if(!images.every(ready)){
       // Never leave a previous industry's thumbnail under the new booking.
       const img=[cover,images[0]].find(ready)
       ctx.clearRect(0,0,840,496)
       if(img){
         const scale=Math.max(840/img.naturalWidth,496/img.naturalHeight)
         const w=img.naturalWidth*scale,h=img.naturalHeight*scale
         ctx.drawImage(img,(840-w)/2,(496-h)/2,w,h)
       }
       return
     }
     drawCinema(ctx,{...pictures,selection:pick},key,key==='pizza'?4.24:key==='travel'?5:key==='auto'?4.25:key==='estate'&&pick%2?6.8:2.38,840,496,{})
   }
   for(const img of [...images,cover])if(img&&!img.complete)img.addEventListener('load',paint,{once:true,signal})
   paint()
 }
 const live=player(zone.querySelector('.live-scene'),signal,true)
 const resize=expanded=>{
   zone.classList.toggle('full',expanded)
   btn.setAttribute('aria-pressed',String(expanded))
   btn.querySelector('span').textContent=expanded?'Close preview':'Expand preview'
   document.body.classList.toggle('wide-demo',expanded)
   if(expanded)zone.scrollTop=0
   btn.focus({preventScroll:true})
 }
 btn.addEventListener('click',()=>resize(!zone.classList.contains('full')),{signal})
 document.addEventListener('keydown',e=>{
   if(!zone.classList.contains('full'))return
   if(e.key==='Escape')resize(false)
   if(e.key==='Tab'){
     const links=[...zone.querySelectorAll('button,[href], [tabindex="0"]')].filter(t=>t.getClientRects().length)
     if(e.shiftKey&&document.activeElement===links[0]){e.preventDefault();links.at(-1)?.focus()}
     else if(!e.shiftKey&&document.activeElement===links.at(-1)){e.preventDefault();links[0].focus()}
   }
 },{signal})
 return {select:live.select,detail,dispose(){document.body.classList.remove('wide-demo');live.dispose()}}
}

