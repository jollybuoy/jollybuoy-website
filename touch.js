
// Mirror the tiny laptop controls at finger size. Use the existing actions.

export function mountTouchMenu(root,signal){
 const bar=document.createElement('div')
 bar.className='screen-actions'
 bar.setAttribute('role','group')
 bar.setAttribute('aria-label','Laptop website controls')
 const entries=Array.from({length:3},()=>{
   const b=document.createElement('button')
   b.type='button'
   const entry={b,target:null}
   b.addEventListener('click',()=>entry.target?.click(),{signal})
   bar.appendChild(b)
   return entry
 })
 const set=(pos,source,label)=>{
   const entry=entries[pos],b=entry.b
   entry.target=source
   b.hidden=!source
   b.textContent=source?(label||source.textContent.replace(/\s*↗\s*$/,'').trim()):''
 }
 function update(){
   const current=root.dataset.device==='laptop'&&root.querySelector('.mini-site:not([hidden])')
   bar.hidden=!current
   if(!current)return
   const el=s=>current.querySelector(s),panel=root.dataset.panel
   const home=el('.mini-logo'),list=el('[data-mini="list"]')
   set(0,panel==='home'?list:home,panel==='home'?'':'Back')
   if(panel==='list'){
     const links=current.querySelectorAll('.mini-list a')
     for(let i=0;i<2;i++)set(i+1,links[i],links[i]?.querySelector('strong')?.textContent)
   }else{
     set(1,panel==='home'?el('[data-mini="about"]'):list)
     set(2,el(panel==='about'?'[data-mini-page="about"] .mini-button':'.mini-cover .mini-button'))
   }
 }
 root.appendChild(bar)
 const observer=new MutationObserver(update)
 observer.observe(root,{attributes:true,attributeFilter:['data-panel','data-active','data-device']})
 update()
 return ()=>{observer.disconnect();bar.remove()}
}

