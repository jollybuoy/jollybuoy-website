
 import themes from './industries.json'
 export {setupDemo}
 function setupDemo(root,params,viewer,live){
 const find=(s,el=root)=>el.querySelector(s),all=(s,el=root)=>Array.from(el.querySelectorAll(s))
 const category=find('select'),brand=find('input'),app=root.dataset.mode==='app'
 const quote=find('.demo-quote'),cross=find('.demo-cross'),baseQuote=quote.getAttribute('href'),baseCross=cross.getAttribute('href')
 const heart=find('[data-go="saved"]'),status=find('.demo-note'),notice=status.textContent
 const front=find('.front'),selection=find('.selection'),heading=find('.simcontent h3'),info=find('.simcontent p'),picks=find('.picks'),confirm=find('.confirm')
 const samples=all('.samples button'),images=all('[data-industry]')
 let model,choice=0,pick=0,phase='home',likes=new Set()
 let remembered={}
 try{remembered=JSON.parse(sessionStorage.getItem('jb-demo')||'{}')||{}}catch{}
 const initial=params.get('industry')||remembered.industry
 if(Object.prototype.hasOwnProperty.call(themes,initial))category.value=initial
 brand.value=String(params.get('business')??remembered.business??'').slice(0,42)

 const title=find('input[name="headline"]'),notes=find('textarea[name="wish"]'),palette=all('[data-hue]'),switcher=find('.change-view'),body=find('.mockbody')
 const param=(k)=>params.has(k)?params.get(k):params.has('industry')?'':String(remembered[k]||'')
 let accent=param('accent')||'auto',view='film'
 if(!palette.some(b=>b.dataset.hue===accent))accent='auto'
 if(title)title.value=param('headline').slice(0,48)
 if(notes)notes.value=param('wish').slice(0,260)
 function preview(mode){
   if(!body)return
   body.dataset.step=mode
   body.dataset.preview=view;switcher.dataset.view=view
   const extra=['concert','pizza','winter'].includes(category.value)
   switcher.textContent=view==='film'&&!extra?'Rotate model':view==='photo'?'Motion view':'View photo'
   if(live)live.select(category.value,view==='film'&&mode==='home')
   status.textContent=(view==='model'?'Drag to turn the model. ':view==='photo'?'':notice.split('Bookings')[0])+'Bookings and orders are simulated.'
   body.classList.toggle('simple',extra)
   if(live&&extra&&mode!=='home')live.detail(category.value,pick)
   body.scrollTop=0
   if(viewer&&!extra&&(view==='model'||mode!=='home'))viewer.select(category.value,choice)
 }
 function reset(){
   accent='auto';title.value='';notes.value=''
   personalize()
 }
 if(title){
   palette.forEach(button=>button.addEventListener('click',()=>{accent=button.dataset.hue;personalize()}))
   title.addEventListener('input',personalize)
   notes.addEventListener('input',personalize)
   find('.reset-theme').addEventListener('click',reset)
   switcher.addEventListener('click',()=>{view=view==='film'&&!['concert','pizza','winter'].includes(category.value)?'model':view==='photo'?'film':'photo';preview(phase)})
 }

 function personalize(){
   const business=brand.value.trim(),industry=category.value,name=business||model[1]
   const icon=Array.from(name.split(/\s+/).slice(0,2).map(t=>Array.from(t)[0]).join('').toUpperCase()).slice(0,2).join('')
   find('[data-brand]').textContent=name
   find('.initials').textContent=icon
   if(!app)find('.address span').textContent=(name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'').slice(0,26)||'preview')+'.example'
   const service=`a ${app?'mobile app':'website'} for my business (${model[0].toLowerCase()}). I like the “${model[4]}” sample`

   const headline=title?.value.trim()||'',wish=notes?.value.trim()||''
   const options={industry,business}
   if(accent!=='auto')options.accent=accent
   if(headline)options.headline=headline
   const params=new URLSearchParams(options)
   if(wish)params.set('wish',wish)
   if(title){
     root.style.setProperty('--sample',accent==='auto'?model[11]:accent)
     palette.forEach(button=>button.setAttribute('aria-pressed',String(accent===button.dataset.hue)))
     title.placeholder=model[3]
     const shown=find('.pitchtext h3')
     shown.textContent=headline||model[3]
     shown.dataset.length=shown.textContent.length>29?'long':'short'
     root.dataset.theme=industry
   }


   cross.setAttribute('href',baseCross+'?'+params)
   params.set('project',app?'app':'website');params.set('service',service)
   quote.setAttribute('href',baseQuote+'#enquiry?'+params)
   try{sessionStorage.setItem('jb-demo',JSON.stringify({...options,wish}))}catch{}
   const liked=likes.has(industry+'-'+name)
   heart.setAttribute('aria-pressed',String(liked))
   heart.setAttribute('aria-label',liked?'Remove from demo favourites':'Add to demo favourites')
   status.textContent=view==='film'?notice:'Bookings and orders are simulated.'
 }
 function home(focus=false){
   phase='home';choice=0;preview('home')
   front.hidden=false;selection.hidden=true
   if(focus)find('[data-go="open"]').focus({preventScroll:true})
 }
 function update(){
   model=themes[category.value]
   brand.placeholder='e.g. '+model[1]
   root.style.setProperty('--sample',model[11])
   images.forEach(pic=>pic.hidden=pic.dataset.industry!==category.value)
   find('.pitchtext small').textContent=model[2]
   find('.pitchtext h3').textContent=model[3]
   find('[data-go="open"]').textContent=model[4]
   find('.reservations h4').textContent=model[5]
   samples.forEach((btn,i)=>{
     find('b',btn).textContent=model[6+i][0]
     find('span',btn).textContent=model[6+i][1]
   })
   personalize();home()
 }
 function list(labels,prop,index){
   const box=document.createElement('div')
   box.className='pickrow'
   labels.forEach((s,i)=>{
    const button=document.createElement('button')
    button.type='button';button.textContent=s
    button.dataset.go=prop+i;button.setAttribute('aria-pressed',String(index===i))
    box.appendChild(button)
   })
   picks.appendChild(box)
 }
 function summary(){
   if(live&&body.classList.contains('simple'))live.detail(category.value,pick)
   info.textContent=model[6+choice].join('  ·  ')+'  ·  '+model[9][pick]
 }
 function pickScreen(n,slot=0){
   phase='select';choice=n;pick=slot
   front.hidden=true;selection.hidden=false;preview(phase)
   heading.textContent=model[4];summary()
   picks.replaceChildren()
   list([model[6][0],model[7][0]],'item',choice)
   const label=document.createElement('b');label.textContent=model[8];picks.appendChild(label)
   list(model[9],'slot',pick)
   confirm.textContent='Confirm demo'
   heading.focus({preventScroll:true})
 }
 function finish(){
   phase='done';preview(phase)
   picks.replaceChildren();heading.textContent=model[10]+' · Demo'
   confirm.textContent='Back to '+(app?'app':'website')
   info.textContent+=' — This is a sample only.'
   heading.focus({preventScroll:true})
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-go]')
   if(!b)return
   const cmd=b.dataset.go
   if(cmd==='saved'){
     const savedId=category.value+'-'+(brand.value.trim()||model[1])
     if(likes.has(savedId))likes.delete(savedId);else likes.add(savedId)
     personalize()
     status.textContent=(likes.has(savedId)?'Saved to':'Removed from')+' demo favourites for this preview.'
   }else if(cmd==='home'||(cmd==='confirm'&&phase==='done'))home(true)
   else if(cmd==='open'||cmd==='0'||cmd==='1')pickScreen(cmd==='1'?1:0)
   else if(cmd==='confirm'&&phase==='select')finish()
   else if(cmd.startsWith('item')||cmd.startsWith('slot')){
     if(cmd.startsWith('item'))choice=Number(cmd.slice(4));else pick=Number(cmd.slice(4))
     all('button',b.parentNode).forEach(button=>button.setAttribute('aria-pressed',String(button===b)))
     summary();if(!body.classList.contains('simple'))viewer?.select(category.value,choice)
   }
 })
 category.addEventListener('change',()=>{if(title)title.value='';view='film';update()})
 brand.addEventListener('input',personalize)
 update()
 if(/^[01]$/.test(params.get('item')||''))pickScreen(Number(params.get('item')))
 // A history entry represents one particular design, even if the visitor
 // has since opened another sample for the same business.
 const editor=find('.design')
 return {
   snapshot(){
     return {industry:category.value,business:brand.value,headline:title.value,wish:notes.value,
       accent,view,phase,choice,pick,editing:!!editor?.open,likes:[...likes]}
   },
   restore(s){
     if(!s||!Object.prototype.hasOwnProperty.call(themes,s.industry))return false
     category.value=s.industry
     brand.value=s.business;title.value=s.headline;notes.value=s.wish
     accent=palette.some(b=>b.dataset.hue===s.accent)?s.accent:'auto'
     view=s.view;likes=new Set(s.likes)
     if(editor)editor.open=s.editing
     update()
     if(s.phase==='select'||s.phase==='done'){
       pickScreen(s.choice===1?1:0,Number.isInteger(s.pick)&&model[9][s.pick]?s.pick:0)
       if(s.phase==='done')finish()
     }
     return true
   }
 }
 }
