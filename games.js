import {demoPlayer} from './motion.js'

// The original projective laptop and phone reel starts only on demand.
function mountOpening(hero,signal){
 const find=selector=>hero.querySelector(selector)
 const world=find('.world'), reel=find('.device-reel'), portal=find('.portal')
 const picks=[...hero.querySelectorAll('[data-mode-pick]')]
 const demos=[...reel.querySelectorAll('[data-jump]')]
 const freeze=find('[data-freeze]')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let player,paused=motion.matches
 const updateMotion=state=>{
   paused=state
   hero.dataset.paused=String(paused)
   freeze.title=paused?'Resume motion':'Pause motion'
   freeze.setAttribute('aria-label',freeze.title)
   player?.pause(paused)
 }
 const select=mode=>{
   const game=mode==='games'
   hero.dataset.mode=mode
   picks.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.modePick===mode)))
   world.hidden=!game
   reel.hidden=game
   find('[data-touch]').hidden=game
   find('.explore-games').hidden=!game
   if(game){
     player?.show(false)
     document.body.style.removeProperty('--light')
     delete document.body.dataset.scene
   }else{
     player??=demoPlayer(portal,signal)
     player.show(true)
     player.pause(paused)
     demos.forEach(b=>b.hidden=b.dataset.shell!==mode)
     const start=demos.findIndex(b=>!b.hidden)
     player.go(start)
   }
 }
 picks.forEach(b=>b.addEventListener('click',()=>select(b.dataset.modePick),{signal}))
 freeze.addEventListener('click',()=>updateMotion(!paused),{signal})
 updateMotion(paused)
 motion.addEventListener('change',()=>updateMotion(motion.matches),{signal})
 const watch='IntersectionObserver' in window?new IntersectionObserver(([e])=>{
   hero.classList.toggle('off-stage',!e.isIntersecting)
 }):null
 watch?.observe(hero)
 signal.addEventListener('abort',()=>{watch?.disconnect();player?.dispose()},{once:true})
}

export function mountGames(hero,signal){
 if(hero)mountOpening(hero,signal)
 const dialog=document.querySelector('.game-cinema')
 if(!dialog)return
 const video=dialog.querySelector('video'), error=dialog.querySelector('.film-error')
 const close=dialog.querySelector('button')
 let trigger
 function stop(){
   document.documentElement.classList.remove('watching-game')
   video.pause()
   video.removeAttribute('src')
   video.load()
   trigger?.focus({preventScroll:true})
 }
 close.addEventListener('click',()=>dialog.close(),{signal})
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return
   const rect=dialog.getBoundingClientRect()
   if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()
 },{signal})
 dialog.addEventListener('close',stop,{signal})
 video.addEventListener('error',()=>{if(dialog.open&&video.hasAttribute('src'))error.hidden=false},{signal})
 document.querySelectorAll('[data-watch]').forEach(button=>button.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||typeof dialog.showModal!=='function')return
   const game=document.getElementById(button.dataset.watch)
   if(!game)return
   e.preventDefault()
   trigger=button
   dialog.querySelector('h3').textContent=game.querySelector('h3').textContent
   dialog.querySelector('#film-description').textContent=game.querySelector('.clip-description').textContent
   error.hidden=true
   error.querySelector('a').href=button.href
   video.poster=game.querySelector('img').src
   video.src=button.href
   dialog.showModal()
   document.documentElement.classList.add('watching-game')
   video.play().catch(()=>{if(video.error)error.hidden=false})
 },{signal}))
 signal.addEventListener('abort',()=>{if(dialog.open){dialog.close();stop()}},{once:true})
 // Only update the hovered surface, at most once per animation frame.
 const fine=matchMedia('(hover:hover) and (pointer:fine)')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 for(const target of document.querySelectorAll('.game-project,.world')){
   let frame=0
   const reset=()=>{
     cancelAnimationFrame(frame)
     target.style.removeProperty('--px')
     target.style.removeProperty('--py')
   }
   target.addEventListener('pointermove',e=>{
     if(!fine.matches||reduce.matches||hero?.dataset.paused==='true')return
     cancelAnimationFrame(frame)
     frame=requestAnimationFrame(()=>{
       const r=target.getBoundingClientRect()
       if(!r.width||!r.height)return
       target.style.setProperty('--px',String((e.clientX-r.left)/r.width-.5))
       target.style.setProperty('--py',String((e.clientY-r.top)/r.height-.5))
     })
   },{signal})
   target.addEventListener('pointerleave',reset,{signal})
   signal.addEventListener('abort',reset,{once:true})
 }
}
