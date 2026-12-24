import {mountTouchMenu} from "./touch.js"
import {demoPlayer} from './motion.js'
import {operations} from './operations.js'

function unit(card,signal){
 const own=(sel,root=card)=>root.querySelector(sel)
 const stage=own('.tool-stage'),host=own('.tool-home'),dialog=own('.zoom-studio')
 const demo=own('.portal'),expand=own('.tool-zoom'),close=own('.tool-close')
 const options=[...stage.querySelectorAll('[data-pick]')],footers=[...stage.querySelectorAll('[data-offer]')]
 const triggers=[...stage.querySelectorAll('[data-action-label]')]
 const listings=[...stage.querySelectorAll('[data-choices]')]
 const listen=(target,event,fn)=>target.addEventListener(event,fn,{signal})
 const player=demoPlayer(demo,signal,(n,key)=>{
  options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
  footers.forEach(f=>f.hidden=f.dataset.offer!==key)
  card.dataset.example=dialog.dataset.example=key
 },(name,key)=>{
  listings.forEach(list=>list.hidden=name!=='list'||list.dataset.choices!==key)
  triggers.forEach(b=>{
    b.querySelector('span').textContent=name==='home'?b.dataset.actionLabel:'Back to site'
    if(listings.length)b.setAttribute('aria-expanded',String(name!=='home'))
  })
 })
 triggers.forEach(b=>listen(b,'click',player.togglePanel))
 options.forEach((b,i)=>listen(b,'click',()=>player.go(i)))
 let savedScroll
 function restore(focus){
   if(stage.parentNode===host)return
   host.appendChild(stage)
   host.style.removeProperty('height')
   document.documentElement.classList.remove('demo-is-open')
   if(focus&&expand.isConnected){
     expand.focus({preventScroll:true})
     if(savedScroll!==undefined&&Math.abs(window.scrollY-savedScroll)>2)window.scrollTo({top:savedScroll,behavior:'instant'})
   }
 }
 listen(expand,'click',()=>{
   if(dialog.open)return
   savedScroll=window.scrollY
   host.style.height=host.getBoundingClientRect().height+'px'
   dialog.appendChild(stage)
   document.documentElement.classList.add('demo-is-open')
   try{dialog.showModal();close.focus({preventScroll:true})}catch{restore(false)}
 })
 listen(close,'click',()=>dialog.close())
 listen(dialog,'click',e=>{
   if(e.target!==dialog)return
   const box=dialog.getBoundingClientRect()
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
 })
 listen(dialog,'close',()=>restore(true))
 return ()=>{player.dispose();if(dialog.open)dialog.close();restore(false)}
}

export function mountDemos(signal){
 const cleanup=[...document.querySelectorAll('.discovery [data-unit]')].map(el=>unit(el,signal))
 for(const root of document.querySelectorAll(".portal.carousel,.product-lead .portal.laptop"))cleanup.push(mountTouchMenu(root,signal))
 const ops=document.querySelector('.ops-demo')
 const dispose=ops?operations(ops,signal):null
 return ()=>{cleanup.forEach(fn=>fn());if(typeof dispose==='function')dispose()}
}

