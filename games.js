import {demoPlayer} from './motion.js'

function mountOpening(hero,signal){
 const player=demoPlayer(hero.querySelector('.portal'),signal)
 const watch=window.IntersectionObserver?new IntersectionObserver(([e])=>{
   hero.classList.toggle('off-stage',!e.isIntersecting)
 }):null
 watch?.observe(hero)
 signal.addEventListener('abort',()=>{watch?.disconnect();player.dispose()},{once:true})
}

export function mountGames(hero,signal){
 if(hero)mountOpening(hero,signal)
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
     if(!fine.matches||reduce.matches)return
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
