
// Four-corner projective mapping from the website's local coordinate system to
// the photographed display. Browsers invert this same transform for hit testing.
function lid(w){
 const z=w/1536
 return 'matrix3d('+[.896127244*z,.127020445*z,0,.0002772240771444,
 .065182538*z,.901096953*z,0,.0000061677781215,
 0,0,1,0,33.2*z,23.3*z,0,1].join(',')+')'
}
function interactive(root,cards,signal,onPanel){
 let selected,held=false,width=0,tracking=false
 const shell=root.querySelector('.outer')
 const screen=root.querySelector('.inside')
 function fit(){
   if(!shell||!screen||root.dataset.device!=='laptop')return
   const w=shell.clientWidth
   if(w===width||!w)return
   width=w
   root.dataset.compact=String(w<780)
   screen.style.setProperty('--projection',lid(w))
 }
 const ro=shell&&window.ResizeObserver?new ResizeObserver(fit):null
 ro?.observe(shell)
 window.addEventListener('resize',fit,{signal})
 signal.addEventListener('abort',()=>ro?.disconnect(),{once:true})
 function show(card,name){
   if(!card)return
   for(const panel of card.querySelectorAll('[data-mini-page]'))panel.hidden=panel.dataset.miniPage!==name
   for(const b of card.querySelectorAll('.mini-navigation [data-mini]'))b.setAttribute('aria-pressed',String(b.dataset.mini===name))
   held=name!=='home'
   root.dataset.panel=name
   onPanel?.(name)
 }
 function set(card){
   tracking=false;held=false;selected=card
   show(card,'home');fit()
 }
 root.addEventListener('click',event=>{
   if(event.defaultPrevented)return
   const btn=event.target.closest?.('[data-mini]')
   if(btn&&selected?.contains(btn)){show(selected,btn.dataset.mini);return}
   const link=event.target.closest?.('[data-workflow]')
   if(link&&selected?.contains(link)&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey){
      event.preventDefault()
      const section=document.getElementById('workflow')
      if(!section)return
      const n=Number(link.dataset.workflow)
      section.querySelectorAll('.wf-options button')[n]?.click()
      section.scrollIntoView({block:'start'})
      section.querySelector('.wf-run')?.focus({preventScroll:true})
   }
 },{signal})
 root.addEventListener('keydown',event=>{
   if(event.key!=='Escape'||!held)return
   event.preventDefault()
   show(selected,'home');selected?.querySelector('.mini-logo')?.focus({preventScroll:true})
 },{signal})
 root.addEventListener('pointermove',e=>{
   tracking=e.pointerType==='mouse'&&!!e.target.closest?.('.mini-header')
 },{signal})
 root.addEventListener('pointerleave',()=>{tracking=false},{signal})
 // Phone cards are themselves links. A laptop's focus target is inside the card.
 function locked(){
   return held||tracking||!!selected?.matches?.(':focus-visible')||!!selected?.querySelector(':focus-visible')||
     !!root.querySelector('.screen-actions')?.querySelector?.(':focus-visible')
 }
 return {set,fit,inPanel:()=>held,locked,get width(){return width}}
}
export {interactive,lid}

