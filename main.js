import {mountGames} from './games.js'
import {mountDemos} from './discover.js'
import {bindQuote} from './quote.js'
import {guide,applyHere} from './guide.js'
import {mountViewer} from './viewer.js'
import {cinema,prepareSample} from './motion.js'
import {setupDemo} from './tryout.js'
import {workflow} from './workflow.js'
// Some embedded file viewers do not expose the History API.
const localEdits=new Map()
export function boot(viaHistory){
'use strict'
const scopeEvents=new AbortController()
const one=(sel,scope=document)=>scope.querySelector(sel)
const all=(sel,scope=document)=>Array.from(scope.querySelectorAll(sel))
const menu=one('.menu-toggle'), header=one('header')
function changeMenu(open){
 header.classList.toggle('expanded',open)
 menu.setAttribute('aria-label',open?'Close menu':'Open menu')
 menu.setAttribute('aria-expanded',String(open))
}
menu.addEventListener('click',()=>changeMenu(!header.classList.contains('expanded')))
document.addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('a'))changeMenu(false)},{signal:scopeEvents.signal})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){changeMenu(false);menu.focus()}},{signal:scopeEvents.signal})


const widget=one('.guide')
const clearGuide=widget?guide(widget,scopeEvents.signal):null
const stage=one('.portal, .cinema'),builder=one('.builder'),wf=one('.workflow')
const hero=one('.studio-opening')
const teardown=stage&&!hero?cinema(stage,scopeEvents.signal):null
mountGames(hero,scopeEvents.signal)
const demos=mountDemos(scopeEvents.signal)
const cleanup=wf?workflow(wf):null
const q=new URLSearchParams(location.hash.split('?')[1]||location.search||'')
const host=one('.model-frame')
const viewer=host?mountViewer(host,scopeEvents.signal):null
const live=builder?prepareSample(builder,scopeEvents.signal):null
const sample=builder?setupDemo(builder,q,viewer,live):null
if(!builder&&viewer)viewer.select('city')
function restoreSample(back){
 const href=location.href
 let entry
 try{entry=window.history?.state?.jbDemo}catch{}
 return sample.restore(entry&&entry.href===href?entry.design:back?localEdits.get(href):null)
}
if(sample){
 const remember=()=>{
   const href=location.href,design=sample.snapshot()
   try{window.history.replaceState({...window.history.state,jbDemo:{href,design}},'')}
   catch{
     localEdits.set(href,design)
     if(localEdits.size>30)localEdits.delete(localEdits.keys().next().value)
   }
 }
 restoreSample(viaHistory)
 document.addEventListener('click',e=>{
   if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.target.closest?.('a[href]'))remember()
 },{capture:true,signal:scopeEvents.signal})
 if(!window.JollyInline)window.addEventListener('pagehide',remember,{signal:scopeEvents.signal})
}
if(!window.JollyInline&&builder){
 if(location.hash.startsWith('#sample?')){
   const focusDemo=/^[01]$/.test(q.get('item')||'')&&matchMedia('(max-width:810px)').matches
   ;(focusDemo?one('.device-zone',builder)||builder:builder).scrollIntoView({block:'start'})
 }
 document.addEventListener('click',e=>{
   const link=e.target.closest?.('.portal a[href*="#sample?"]')
   if(link&&!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&link.href===location.href){
     e.preventDefault();applyHere(link.href)
   }
 },{signal:scopeEvents.signal})
 window.addEventListener('hashchange',()=>{
   if(!restoreSample(true)&&location.hash.startsWith('#sample?'))applyHere(location.hash)
 },{signal:scopeEvents.signal})
}
const tabs=all('[data-plan]')
tabs.forEach(tab=>tab.addEventListener('click',()=>{
 for(const button of tabs)button.setAttribute('aria-pressed',String(button===tab))
 for(const section of all('[data-tier]'))section.hidden=section.dataset.tier!==tab.dataset.plan
}))

const obs=window.IntersectionObserver?new IntersectionObserver(items=>items.forEach(entry=>{
 if(entry.isIntersecting){entry.target.classList.add('entered');obs.unobserve(entry.target)}
}),{threshold:.12}):null
if(obs&&!matchMedia('(prefers-reduced-motion: reduce)').matches)all('.scope-grid article,.discovery,.split .art,.contacts,.gallery .cover,.brief,.block .row,.finale h2').forEach(o=>{o.classList.add('ready');obs.observe(o)})
const form=one('.brief form')
if(form){
 const review=one('.review'),body=one('textarea',review),status=one('[role=status]',review),job=form.id==='career-form'

 if(!job){
   const {business,kind,details}=form.elements
   let autoName='',autoNotes=''
   function prefill(args){
     const project=args.get('project')
     if(args.get('business')&&(!business.value.trim()||business.value===autoName)){
       autoName=business.value=args.get('business').slice(0,110)
       business.setCustomValidity('')
     }
     if(['app','both','website','software','it','game','other'].includes(project))kind.value=project
     if(!args.has('service'))return
     const options=['I’m interested in '+args.get('service').slice(0,140)+'.']
     if(args.has('headline'))options.push('Headline — '+args.get('headline').slice(0,48))
     if(/^#[0-9a-f]{6}$/i.test(args.get('accent')||''))options.push('Accent colour — '+args.get('accent'))
     if(args.has('wish'))options.push('Requested changes — '+args.get('wish').slice(0,260))
     // Only replace the text we supplied. Never truncate the visitor’s own notes.
     const manual=details.value.startsWith(autoNotes)?details.value.slice(autoNotes.length).trim():details.value
     const added=options.join('\n')
     autoNotes=added.length+manual.length+2<=700?added:''
     details.value=[autoNotes,manual].filter(Boolean).join('\n\n')
     details.setCustomValidity('')
   }
   prefill(q)
   // On Contact, a quote from the assistant targets this very form.
   // Handle it before the inline router replaces the page and its inputs.
   widget?.addEventListener('click',e=>{
     const link=e.target.closest?.('a[href*="#enquiry?"]')
     if(!link||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
     const edit=one('.edit',review)
     if(edit.hidden)return
     e.preventDefault()
     if(edit.disabled)return
     if(!review.hidden)edit.click()
     prefill(new URLSearchParams(link.getAttribute('href').split('#enquiry?')[1]))
     form.scrollIntoView({block:'center'})
     const field=[business,form.elements.reply].find(el=>!el.value.trim())||details
     field.focus({preventScroll:true})
   },{signal:scopeEvents.signal})
 }
 const validate=field=>{
   let v=field.value.trim(),reason=field.required&&!v?'Please complete this field.':''
   if(!job&&field.name==='reply'&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)&&!(/^\+?[\d\s().-]+$/.test(v)&&v.replace(/\D/g,'').length>=7&&v.replace(/\D/g,'').length<=15))reason='Enter a valid email or phone number.'
   field.setCustomValidity(reason)
 }
 all('input:not([type=radio]),textarea',form).forEach(el=>el.addEventListener('input',()=>el.setCustomValidity('')))
 form.addEventListener('submit',e=>{
   e.preventDefault();all('input:not([type=radio]),textarea',form).forEach(validate);if(!form.reportValidity())return
   const val=n=>form.elements[n].value.trim()
   const type=job?'':one(':checked',form).nextElementSibling.textContent
   const subject=job?val('role')+' — '+val('fullname'):type+' enquiry from '+val('business')
   body.value=(job?['Hello JollyBuoy,','I’m interested in a role in '+val('role')+'.',val('details'),val('links'),val('fullname')+'\n'+val('reply')]:['Hello JollyBuoy,','I’d like to discuss a project for '+val('business')+'.',type+'\n'+val('details'),'You can reach me at '+val('reply')+'.']).filter(Boolean).join('\n\n')
   one('.draft-link').href='mailto:sales@jollybuoy.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body.value)
   form.hidden=true;review.hidden=false;status.textContent='';one('h2',review).focus()
 })
 one('.copy').addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(body.value);status.textContent='Draft copied.'}
   catch{body.focus();body.select();status.textContent=document.execCommand('copy')?'Draft copied.':'Select Copy to save this text.'}
 })
 one('.edit').addEventListener('click',()=>{form.hidden=false;review.hidden=true;one('input:not([type=radio])',form).focus()})
 if(!job)bindQuote(form,review,scopeEvents.signal)
}
return ()=>{obs?.disconnect();scopeEvents.abort();demos?.();clearGuide?.();viewer?.dispose();live?.dispose();if(teardown)teardown();if(cleanup)cleanup()}
}
if(!window.JollyInline)window.JollyStop=boot()
