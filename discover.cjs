
const exhibit=require('./exhibit.cjs')
const themes=require('./industries.json')
const icon=path=>`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`
const expand=icon('<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M5 5l4 4m10-4-4 4M5 19l4-4m10 4-4-4"/>')
const close=icon('<path d="m6 6 12 12M6 18 18 6"/>')
const pointer=icon('<path d="M8.3 8.3 20 12.9l-4.6 2.3-2.3 4.9zM7 2v2.4M2 7h2.4M3.2 3.2 5 5M12 3l-1.4 1.7M3 12l1.8-1.5"/>')
const arrow=icon('<path d="M5.5 18.5 18 6M6 6h12v12"/>')
const escape=s=>s.replaceAll('&','&amp;')
module.exports.hero=`<div class="hero-copy"><h1>We build <br>apps, websites <br><em>&amp; games.</em></h1><div class="hero-actions"><a href="@/contact/index.html" class="btn primary">Get a free quote ${arrow}</a><a href="#games" class="touch-demo explore-games">Explore games ${require('./games.cjs').down}</a><button class="touch-demo" type="button" data-touch hidden>${pointer}<span>Try the app</span></button></div></div>`
function card(kind){
 const phone=kind==='phone',name=phone?'Mobile apps':'Websites',path=phone?'mobile-apps':'websites'
 const data=phone?[['retail','Shop','Choose a shoe size'],['food','Café','Order a coffee'],['fitness','Fitness','Reserve a class']]:[['estate','Homes','Browse listings'],['auto','Cars','Compare services'],['pizza','Pizza','Open the menu']]
 const keys=data.map(([k])=>k)
 const figure=exhibit.feature(keys,kind)
 const actions=data.map(([k,,hint],i)=>`<div class="demobar" data-offer="${k}" ${i?'hidden':''}><button type="button" class="demotry" data-action-label="${hint}">${pointer}<span>${hint}</span></button><a href="@/${path}/index.html#sample?industry=${k}" aria-label="Customize ${escape(themes[k][1])}">Customize ${arrow}</a></div>`).join('')
 const shortcuts=phone?'':keys.map(k=>`<div class="tool-choices" data-choices="${k}" hidden>${[0,1].map(i=>`<a href="@/websites/index.html#sample?industry=${k}&amp;item=${i}">${escape(themes[k][6+i][0])}${arrow}</a>`).join('')}</div>`).join('')
 const switches=data.map(([k,label],i)=>`<button type="button" data-pick="${i}" aria-pressed="${i===0}">${label}</button>`).join('')
 return `<article class="tool-card ${kind}-card" data-unit="${kind}">
  <div class="tool-head"><h3><a href="@/${path}/index.html">${name}${arrow}</a></h3><button class="tool-zoom" type="button" aria-label="Enlarge ${name.toLowerCase()} demo" title="Enlarge demo">${expand}</button></div>
  <div class="tool-home"><div class="tool-stage">
   <div class="tool-view">${figure}</div>${shortcuts}
   <div class="tool-picks" role="group" aria-label="${name} examples">${switches}</div>
   ${actions}
  </div></div>
  <dialog class="zoom-studio" aria-label="${name} demo"><div class="zoom-title"><strong>${name}</strong><button type="button" class="tool-close" aria-label="Close enlarged demo">${close}</button></div></dialog>
 </article>`
}
module.exports.tools=ops=>`<section class="wrap discovery" id="services" aria-labelledby="tools-title">
<div class="eyebrow">What we build</div>
<h2 id="tools-title">Digital tools for <em>your business.</em></h2>
<div class="device-pair">${card('phone')}${card('laptop')}</div>
<article class="ops-shelf">
<div class="ops-intro"><h3>Software &amp; managed IT</h3>
<p>See how an automated check can get a slow booking system back up to speed.</p>
<a class="under" href="@/services/index.html#workflow">Try more workflows ${arrow}</a></div>
${ops}
</article></section>`
const perks=[
 ['<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M10 19h4m-5-9 2 2 4-4"/>','Try it with your name','Choose your industry and see your business in the demo.','mobile-apps/index.html#sample','Personalize an app'],
 ['<path d="m12 2 3 2 3-2v20l-3-2-3 2-3-2-3 2V2l3 2zM9 9h6m-6 4h4"/>','Know the cost upfront','Agree on the features and price before we start.','index.html#plans','Compare plans'],
 ['<path d="M3 14v-2a9 9 0 0 1 18 0v4a4 4 0 0 1-4 4h-4M3 12h4v6H5a2 2 0 0 1-2-2zM21 12h-4v5h3"/><circle cx="12" cy="20" r="1"/>','Get help after launch','Choose ongoing support for updates, backups and everyday fixes.','services/index.html','Explore support']
]
module.exports.trust=`<section class="wrap why" aria-labelledby="why-title"><h2 id="why-title">Why <em>JollyBuoy?</em></h2><div class="why-row">${perks.map(([pic,h,p,url,verb])=>`<article>${icon(pic)}<h3>${h}</h3><p>${p}</p><a href="@/${url}">${verb} ${arrow}</a></article>`).join('')}</div></section>`

