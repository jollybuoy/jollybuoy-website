
const catalog={...require('./industries.json')}
const scenes={
 food:['roast','latte','croissant'],travel:['falls','jet'],auto:['passRoad','speedster'],estate:['courtyard','portraitHome','lounge'],
 pizza:['fire','pizza','toppings','feast'],fitness:['demo-fitness','weight'],retail:['violet','shoe'],winter:['winter'],
 concert:['concertHall'],beauty:['demo-beauty'],services:['demo-services'],consult:['demo-consult']
}
const sequence=['food','auto','estate','retail','pizza','winter','concert','fitness','beauty','services','consult','travel']
Object.assign(scenes,{intro:['plate','cafe','fitness','shop'],cloud:['cloudspace'],safety:['opsview'],tools:['engineering']})
Object.assign(catalog,{cloud:['Cloud','Cloud services','Microsoft 365 & Azure'],tools:['Software','Software automation','Connected workflows'],safety:['IT','Managed IT','Monitoring & support']})
const device=i=>(i+1)%4<2?'phone':'laptop'
const files=(k)=>[...new Set(k.flatMap(x=>scenes[x]))]
const pictures=k=>files(k).map(v=>'<img data-layer="'+v+'" alt="" hidden decoding="async" fetchpriority="'+(['plate','cafe','roast','croissant','latte','speedster','passRoad'].includes(v)?'auto':'low')+'" src="@/assets/'+v+'.webp">').join('')
const mini=require('./minisite.cjs')
const markup=(k,context,tool=false,artwork='')=>{
 const service=k[0]==='cloud'
 const home=context==='carousel',type=home?'phone':context
 const part=k.map((s,n)=>{
    const a=catalog[s],path=(home?device(n):type)==='laptop'?'websites':'mobile-apps'
    const hidden=n||home?'hidden':''
    if(service||path==='websites')return mini(s,hidden)
    return `<a class="peek-app" data-card="${s}" href="@/mobile-apps/index.html#sample?industry=${s}${tool?'&amp;item=0':''}" aria-label="Try ${a[1].replace('&','&amp;')} in the app preview" ${hidden}></a>`
 }).join('')
 return `<figure ${tool?'data-tool="demo"':''} class="portal ${context}" data-device="${home?'games':type}" data-reel="${home?'games ':''}${k.join(' ')}" aria-label="${home?'Explore our games, mobile apps and websites':service?'Software and IT demos':type==='phone'?'Interactive mobile app examples':'Interactive website examples'}">${artwork}<div class="outer">${type==='laptop'||home?'<img src="@/assets/atlas.webp" class="frame-metal" alt="">':''}<div class="inside"><img class="first" src="@/assets/${type==='phone'?(tool?'shop':'cafe'):scenes[k[0]][0]}.webp" alt="" fetchpriority="${tool?'low':'high'}"><canvas hidden aria-hidden="true"></canvas>${part}</div></div>${type==='phone'?pictures(['intro']):''}${pictures(k)}${home||tool?'':jumpRow(k)}</figure>`
}
function jumpRow(list){
 const dots=list.map((k,i)=>'<button type="button" data-jump="'+i+'" aria-pressed="'+(i===0)+'" title="'+catalog[k][0]+'" aria-label="Show '+catalog[k][0]+'"><i></i></button>').join('')
 return '<div class="filmstrip" role="group" aria-label="Select a scene">'+dots+'</div>'
}
function showcase(artwork){
 const dots=sequence.map((s,i)=>`<button type="button" data-jump="${i+1}" data-shell="${device(i)}" aria-pressed="false" title="${catalog[s][0]} · ${device(i)}" aria-label="Show ${catalog[s][0]} on a ${device(i)}"><i></i></button>`).join('')
 const games='<button type="button" data-jump="0" data-shell="games" aria-pressed="true" title="Game development" aria-label="Show game development"><i></i></button>'
 return markup(sequence,'carousel',false,artwork)+'<div class="filmstrip" role="group" aria-label="Select a scene">'+games+dots+'</div>'
}
function live(){
 return '<div class="live-scene"><canvas aria-label="Animated industry preview"></canvas>'+pictures(sequence)+'</div>'
}
module.exports={showcase,live,feature:(keys,type)=>markup(keys,type,true),deviceLead:key=>key==='it'?markup(['cloud','tools','safety'],'laptop'):key==='coast'?markup(['food','travel','retail','fitness','pizza','estate','auto','winter','concert','beauty','services','consult'],'phone'):markup(['estate','auto','winter','retail','food','travel','pizza','fitness','concert','beauty','services','consult'],'laptop')}

