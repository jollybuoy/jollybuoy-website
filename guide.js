import {drawCinema,bg,layers} from './cinema.js'
import {advise, starter, context, designBrief, swatches} from './advisor.js'
import themes from './industries.json'
export {guide, destination}

function pathBase(inline, current){
  const levels=current==='home'?0:current.split('/').filter(Boolean).length
  return inline?'#/':levels?'../'.repeat(levels):'./'
}
function destination(opt,inline,current,preset){
    const page=pathBase(inline,current)+(inline?opt.page:opt.page+'/index.html')
    const info=new URLSearchParams((preset||'').split('?')[1]||'')
    const fields=['industry','business','headline','accent','wish']
    if(opt.sample){
      const args=new URLSearchParams()
      for(const k of fields){
        if(opt[k]!=null){
          if(opt[k]||k==='business')args.set(k,opt[k])
        }else if(info.has(k)&&(!opt.industry||opt.industry===info.get('industry')))args.set(k,info.get(k))
      }
      return page+'#sample'+(args.toString()?'?'+args:'')
    }
    if(opt.games)return page+'#games'
    if(opt.workflow)return page+'#workflow'
    if(!opt.kind)return page
    const args=new URLSearchParams({project:opt.kind,service:opt.service})
    for(const k of fields)if(info.get(k))args.set(k,info.get(k))
    return page+'#enquiry?'+args
}
function localPhoto(file,type){
  if(!window.JollyInline)return pathBase(false,type)+'assets/'+file
  const bank=document.getElementById('images')?.content
  return window.JollyAssets?.[file]||bank?.querySelector('[data-file="'+file+'"]')?.getAttribute('src')||
    document.querySelector('[data-image="'+file+'"]')?.getAttribute('src')
}
function demoSettings(url,kind){
  const p=new URLSearchParams((url||'').split('?')[1]||'')
  if(!Object.prototype.hasOwnProperty.call(themes,p.get('industry')))return null
  const values={kind,industry:p.get('industry')}
  for(const k of ['business','headline','accent','wish'])values[k]=p.get(k)||''
  return values
}
function targetPage(kind){return kind==='app'?'mobile-apps':'websites'}
// Fragment-only navigation does not restart an already-open file. Reuse the
// builder controls so the design and the URL both update on the same page.
export function applyHere(href){
  const root=document.querySelector('.builder')
  if(!root)return
  const params=new URLSearchParams(href.split('?')[1]||'')
  if(!Object.prototype.hasOwnProperty.call(themes,params.get('industry')))return
  const update=(selector,key,event)=>{
     const el=root.querySelector(selector)
     if(!el)return
     el.value=params.get(key)||''
     el.dispatchEvent(new Event(event,{bubbles:true}))
  }
  update('[name=industry]','industry','change')
  update('[name=brand]','business','input')
  update('[name=headline]','headline','input')
  update('[name=wish]','wish','input')
  const hue=swatches.find(([v])=>v===params.get('accent'))?.[0]||'auto'
  root.querySelector('[data-hue="'+hue+'"]')?.click()
  const item=params.get('item')
  if(item==='0'||item==='1')root.querySelector('[data-go="'+item+'"]')?.click()
  const focusDemo=(item==='0'||item==='1')&&window.matchMedia?.('(max-width:810px)').matches
  const dest=focusDemo?root.querySelector('.device-zone')||root:root
  dest.scrollIntoView({block:'start'})
}

function guide(root,signal){
  const get=k=>root.querySelector(k),launch=get('.summon'),panel=get('#jb-chat'),log=get('.guide-history'),flow=get('.guide-scroll'),options=get('.suggestions'),compose=get('form'),field=get('#jb-prompt'),close=get('.guide-close'),reset=get('.guide-reset'),sub=get('.guide-top small')
  const type=document.body.dataset.page
  const activeDemo=()=>document.querySelector('.demo-quote')?.getAttribute('href')
  let refreshArt=()=>{},stopArt=()=>{},state={},history=[],mode='offline',checked=false,turn=0,active=true,pending=null,latest=null
  function make(tag,cls,label){
    const node=document.createElement(tag);node.className=cls
    if(label)node.textContent=label
    return node
  }
  function scroll(){flow.scrollTop=flow.scrollHeight}
  function appendMessage(node){
    log.appendChild(node)
    while(log.children.length>22)log.firstChild.remove()
    scroll()
  }
  function say(text,user=false,code){
    const bubble=make('div',user?'speech mine':'speech theirs')
    if(text)bubble.appendChild(make('div','',text))
    if(code){
     const pre=make('pre','',code);pre.tabIndex=0
     const copy=make('button','copy-example','Copy code')
     copy.type='button'
     copy.addEventListener('click',async()=>{
       try{await navigator.clipboard.writeText(code);copy.textContent='Copied'}
       catch{const selection=window.getSelection();const range=document.createRange();range.selectNodeContents(pre);selection.removeAllRanges();selection.addRange(range);copy.textContent='Selected for copying'}
     })
     bubble.appendChild(pre);bubble.appendChild(copy)
    }
    appendMessage(bubble)
    return bubble
  }
  function follow(a,page){
    a.addEventListener('click',e=>{
      if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
      toggle(false)
      if(!window.JollyInline&&type===(typeof page==='function'?page():page)&&a.href.includes('#sample?'))applyHere(a.href)
    })
  }
  function offer(item){
    options.replaceChildren()
    const sample=state.previewUrl||activeDemo()
    for(const opt of item.links||[]){
      const a=make('a','next-link',opt.label+' ↗')
      a.href=destination(opt,!!window.JollyInline,type,sample)
      follow(a,opt.page)
      options.appendChild(a)
    }
    for(const label of item.chips||[]){
     const button=make('button','reply-chip',label);button.type='button'
     button.addEventListener('click',()=>send(label));options.appendChild(button)
    }
    scroll()
  }
  function cardAnimation(canvas,key){
    if(!canvas.getContext||typeof Image==='undefined')return
    const context=canvas.getContext('2d')
    if(!context)return
    const photos={},items=[bg[key],...(layers[key]||[])]
    let running=true,raf,now=0,t=key==='pizza'?0:2.7
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
    function update(){
      if(raf)cancelAnimationFrame(raf)
      raf=0;now=0
      if(running&&active&&!panel.hidden&&!document.hidden)raf=requestAnimationFrame(tick)
    }
    for(const item of items){
      const pic=photos[item]=new Image()
      pic.onload=update
      pic.src=localPhoto(item+'.webp',type)
    }
    function tick(clock){
      raf=0
      if(!running||!active||panel.hidden||document.hidden||!canvas.clientWidth)return
      if(items.some(k=>!photos[k].naturalWidth||!photos[k].complete))return
      if(!reduced?.matches)raf=requestAnimationFrame(tick)
      if(now&&clock-now<30)return
      const w=Math.round(canvas.clientWidth*1.65),h=Math.round(canvas.clientHeight*1.65)
      const resize=canvas.width!==w||canvas.height!==h
      if(resize){canvas.width=w;canvas.height=h}
      if(reduced?.matches&&!resize&&now)return
      const dt=now?Math.min(.09,(clock-now)/1000):0;now=clock
      t=reduced?.matches?(key==='travel'?5.04:4.32):(t+dt)%(key==='travel'?7.18:8.6)
      drawCinema(context,photos,key,t,w,h)
    }
    const resize=window.ResizeObserver?new ResizeObserver(update):null
    resize?.observe(canvas)
    reduced?.addEventListener?.('change',update)
    document.addEventListener('visibilitychange',update)
    refreshArt=update
    update()
    stopArt=()=>{
      running=false;cancelAnimationFrame(raf);resize?.disconnect()
      reduced?.removeEventListener?.('change',update)
      document.removeEventListener('visibilitychange',update)
      for(const pic of Object.values(photos))pic.onload=null
      refreshArt=()=>{}
    }
  }
  function conceptCard(design){
    const card=make('div','jb-design')
    if(latest)latest.dataset.past='true'
    latest=card
    card.setAttribute('role','group')
    card.setAttribute('aria-label','Interactive design concept')
    function add(parent,tag,cls,text){
      const n=make(tag,cls,text);parent.appendChild(n)
      if(tag==='button')n.type='button'
      return n
    }
    const controls=add(card,'div','jb-formats')
    const website=add(controls,'button','','Website'),mobile=add(controls,'button','','App')
    const industry=add(controls,'select','jb-industry')
    industry.setAttribute('aria-label','Preview industry')
    for(const [key,theme] of Object.entries(themes))add(industry,'option','',theme[0]).value=key
    industry.value=design.industry

    const open=add(card,'a','jb-sample')
    const frame=add(open,'span','jb-view'),glass=add(frame,'span','jb-screen')
    const photo=add(glass,'img','jb-photo');photo.alt=''
    const art=add(glass,'canvas','jb-photo');art.setAttribute('aria-hidden','true')
    const bar=add(glass,'span','jb-mast'),mark=add(bar,'span','jb-mark'),name=add(bar,'span','jb-brand')
    name.dir='auto'
    const panel=add(glass,'span','jb-copy')
    const tag=add(panel,'span','jb-kicker'),intro=add(panel,'span','jb-intro'),action=add(panel,'span','jb-cta')
    intro.dir='auto'
    add(open,'span','jb-expand','Open full preview ↗')
    const actions=add(card,'div','jb-actions')
    const edit=add(actions,'button','','Edit design')
    const quote=add(actions,'a','','Request a quote')
    const tools=add(card,'div','jb-editor')
    tools.hidden=true
    edit.setAttribute('aria-expanded','false')
    function input(label,prop,limit){
      const wrap=add(tools,'label','',label)
      const el=add(wrap,'input','')
      el.type='text';el.dir='auto';el.autocomplete='off';el.maxLength=limit
      el.value=design[prop]
      el.addEventListener('input',()=>{design[prop]=el.value.trim().slice(0,limit);paint()})
      return el
    }
    const brand=input('Business name','business',42),headline=input('Headline','headline',48)
    const palette=add(tools,'div','jb-colours')
    palette.setAttribute('role','group');palette.setAttribute('aria-label','Accent colour')
    const hues=swatches.map(([hex,label])=>{
      const b=add(palette,'button','')
      b.title=label;b.setAttribute('aria-label',label)
      b.addEventListener('click',()=>{design.accent=hex;paint()})
      return b
    })
    function paint(){
      const model=themes[design.industry],app=design.kind==='app'
      const label=design.business||model[1],copy=design.headline||model[3]
      card.dataset.kind=design.kind
      card.dataset.long=copy.length>29?'true':'false'
      card.style.setProperty('--ink',design.accent||model[11])
      website.setAttribute('aria-pressed',String(!app));mobile.setAttribute('aria-pressed',String(app))
      if(photo.dataset.asset!==design.industry){
        photo.dataset.asset=design.industry
        const src=localPhoto('demo-'+design.industry+'.webp',type)
        if(src)photo.src=src
        stopArt();cardAnimation(art,design.industry)
      }
      name.textContent=label
      mark.textContent=Array.from(label.trim())[0]?.toUpperCase()||''
      tag.textContent=model[2];intro.textContent=copy;action.textContent=model[4]
      brand.placeholder=model[1];headline.placeholder=model[3]
      hues.forEach((b,i)=>{
        b.style.setProperty('--hue',swatches[i][0]||model[11])
        b.setAttribute('aria-pressed',String(design.accent===swatches[i][0]))
      })
      const page=targetPage(design.kind)
      const sample=destination({...design,page,sample:true},!!window.JollyInline,type)
      open.href=sample
      open.setAttribute('aria-label','Open full '+(app?'app':'website')+' preview for '+label+'. '+copy)
      quote.href=destination({page:'contact',kind:design.kind,service:(app?'an app':'a website')+' for '+model[0].toLowerCase()+' with the “'+model[4]+'” action'},!!window.JollyInline,type,sample)
      state.design={...design}
      state.previewUrl=sample
      state.topic='design';state.kind=design.kind;state.industry=design.industry
      delete state.level
    }
    website.addEventListener('click',()=>{design.kind='website';paint();scroll()})
    mobile.addEventListener('click',()=>{design.kind='app';paint();scroll()})
    industry.addEventListener('change',()=>{
      design.industry=industry.value
      design.headline='';headline.value='';design.wish=''
      paint()
    })
    edit.addEventListener('click',()=>{
      tools.hidden=!tools.hidden
      edit.setAttribute('aria-expanded',String(!tools.hidden))
      edit.textContent=tools.hidden?'Edit design':'Done'
      scroll()
      if(!tools.hidden)brand.focus({preventScroll:true})
    })
    follow(open,()=>targetPage(design.kind));follow(quote,'contact')
    paint();appendMessage(card)
  }

  function lock(on){
   field.readOnly=on
   get('.compose button').disabled=on
   panel.setAttribute('aria-busy',String(on))
  }
  function start(){
    stopArt();++turn;pending?.abort();history=[];state={};latest=null;lock(false);field.value=''
    log.replaceChildren()
    say('What would you like to build? Try “A mint website for Luna Café” to see a design here, or ask for a price.')
    offer({chips:starter})
  }
  function setMode(next){
    if(!active)return
    mode=next
    sub.textContent=next==='browser'?'On-device AI + project guide':next==='cloud'?'AI online · OpenAI processes chat':'Instant answers · local guide'
  }
  async function check(){
    if(checked)return
    checked=true;setMode('offline')
    try{
      if(window.LanguageModel?.availability&&await window.LanguageModel.availability()==='available'){setMode('browser');return}
    }catch{}
    if(!window.JollyInline&&location.protocol==='https:')try{
      const r=await fetch('/api/assistant',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(2800)})
      if(r.ok&&(await r.json()).enabled===true)setMode('cloud')
    }catch{}
  }
  async function answer(question,controller){
    if(mode==='browser'){
      let local
      try{
       local=await window.LanguageModel.create({initialPrompts:[{role:'system',content:context}],signal:controller.signal})
       const prompt=history.slice(-4).map(t=>t.role+' — '+t.content.slice(0,500)).concat('user — '+question).join('\n')
       return await local.prompt(prompt,{signal:controller.signal})
      }finally{local?.destroy()}
    }
    if(mode==='cloud'){
     const res=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history:history.slice(-4)}),signal:controller.signal})
     if(!res.ok)throw Error()
     return (await res.json()).answer
    }
  }
  async function send(raw){
    const question=raw.trim().slice(0,600)
    if(!question||field.readOnly)return
    const id=++turn
    field.value='';options.replaceChildren()
    say(question,true)
    const privateData=/@|\d[\s()+-]*(?:\d[\s()+-]*){7,}|password|api[ -]?key|secret/i.test(question)
    const prior=state.design||demoSettings(activeDemo(),type==='mobile-apps'?'app':'website')||
      (state.industry?{industry:state.industry,kind:state.kind}:null)
    const design=!privateData&&designBrief(question,state.topic==='plan'&&!/preview|sample|demo|show|visuali[sz]e/i.test(question)?null:prior)
    if(design){
      conceptCard(design)
      return
    }
    let item=advise(question,state)
    if(item.open&&mode!=='offline'&&!privateData){
      const waiting=say('Thinking…');lock(true)
      const controller=pending=new AbortController(),timer=setTimeout(()=>controller.abort(),21800)
      try{
        const reply=await answer(question,controller)
        if(typeof reply==='string'&&reply.trim()){
         const emails=reply.match(/[\w.%+-]+@[\w.-]+\.[a-z]{2,}/gi)||[]
         const body=emails.some(value=>value!=='sales@jollybuoy.com')
           ?'Our only contact email is sales@jollybuoy.com.'
           :reply.trim().slice(0,3400)
         const snippet=/\x60{3}[a-z0-9#+-]*\s*\n([\s\S]*?)\x60{3}/i.exec(body)
         item={text:snippet?body.replace(snippet[0],'').trim():body,code:snippet?.[1],chips:['Get a quote','Try a sample']}
        }
      }catch{}finally{clearTimeout(timer);waiting.remove();if(id===turn)lock(false)}
    }
    if(!active||id!==turn)return
    say(item.text,false,item.code);offer(item)
    if(!privateData)history=history.concat({role:'user',content:question},{role:'assistant',content:(item.text||item.code||'').slice(0,650)}).slice(-4)
  }
  function toggle(open){
    panel.hidden=!open;launch.hidden=open;launch.setAttribute('aria-expanded',String(open))
    refreshArt()
    if(open){if(!log.children.length)start();check();scroll();field.focus({preventScroll:true})}
    else launch.focus({preventScroll:true})
  }
  launch.addEventListener('click',()=>toggle(true))
  close.addEventListener('click',()=>toggle(false))
  reset.addEventListener('click',()=>{start();field.focus()})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();toggle(false)}},{signal})
  compose.addEventListener('submit',e=>{e.preventDefault();send(field.value)})
  return ()=>{stopArt();active=false;turn++;pending?.abort()}
}

