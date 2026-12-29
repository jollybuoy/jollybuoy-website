const exhibit=require('./exhibit.cjs')
const fs=require('node:fs')
const iconPaths={
 chat:'<path d="M20 11.4a8 8 0 0 1-8.3 8A9 9 0 0 1 8 18.7l-5 1.4 1.5-4.4A8 8 0 0 1 3.4 11a8.3 8.3 0 0 1 16.6.4Z"/><path d="M8.5 9.5h6.8M8.5 13h4.4"/>',
 menu:'<path d="M3 7h18M3 16h18"/>',x:'<path d="m5 5 14 14M19 5 5 19"/>',
 squares:'<rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/>',
 phone:'<rect x="5.6" y="2" width="12.8" height="20" rx="3.2"/><path d="M10.5 18.3h3"/>',
 coffee:'<path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 10h2a3 3 0 0 1 0 6h-2M6.5 3v3m4-3v3m4-3v3"/>',
 bag:'<path d="M4 7.5h16l1 12.2a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.7ZM8 10V6a4 4 0 0 1 8 0v4"/>',
 gym:'<g transform="rotate(-36 12 12)"><path d="M7 12h10M1 12h2m18 0h2"/><rect x="3" y="6" width="4" height="12" rx="1.2"/><rect x="17" y="6" width="4" height="12" rx="1.2"/></g>',
 pause:'<path stroke-width="3.5" d="M8 5v14M16 5v14"/>',play:'<path fill="currentColor" d="M6 4 20 12 6 20Z"/>',
 check:'<path stroke-width="2.5" d="m4 12 5.3 5.4L20 6"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 4v-.2C15 3 14 2 13 2H5C4 2 3 3 3 4v9c0 1 1 2 2 2"/>',
 mail:'<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 clock:'<circle cx="12" cy="12" r="9.4"/><path d="M12 6v6l4 2"/>',
 ramchess:'<path d="M4 20h16M6 17c1-4 6-5 6-8l-6 3-2-3 5-5V1l4 2q7 1 6 14H6ZM9.5 6.5h.3"/>',
 ticxnova:'<path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4ZM8 12l2.5 2.5L16 9"/>',
 cedar:'<path d="M12 2 5 10h4l-6 7h18l-6-7h4zM12 17v5"/>',
 bizsuite:'<path d="m12 2 10 5.5v9L12 22 2 16.5v-9Zm0 20V12L2 7m10 5 10-5M7 5l10 5v5"/>',
 globe:'<circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4.5" ry="9.4"/><path d="M3 12h18"/>'
}
const icon=n=>`<svg class="icon i-${n}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[n]}</svg>`
const escape=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
const logo=`<a class="logo" href="@/index.html" aria-label="JollyBuoy home"><img width="48" height="48" src="@/assets/orbit.svg" alt=""><span>Jolly<strong>Buoy</strong></span></a>`
const location='32 Forest Manor Road, North York, ON M2J 0H2, Canada'
const company='JollyBuoy Technology Services Inc.'
const email='sales@jollybuoy.com'
const mail=`<a href="mailto:${email}">${email}</a>`
const url=k=>'@/'+(k?k+'/':'')+'index.html'
const link=(k,text,cls='',extra='')=>`<a href="${url(k)}${extra}" class="${cls}">${text}</a>`
const start=(plan='app',text='Get a free quote')=>link('contact',text,'btn primary','?project='+plan)
const navs=[['mobile-apps','Mobile Apps'],['websites','Websites'],['services','Software & IT'],['about','Studio']]
const games=require('./games.cjs')
const gamesLink=k=>`<a href="${k?url(''):''}#games">Games</a>`
const header=k=>`<a class="skip" href="#main">Skip to content</a><header><div class="wrap bar">${logo}<nav id="menu" aria-label="Main">${navs.map(([path,label])=>`${path==='services'?gamesLink(k):''}<a ${k.split('/')[0]===path?'aria-current="page"':''} href="${url(path)}">${label}</a>`).join('')}${link('','Plans','','#plans')}${link('contact','Get a quote','on-small')}</nav><button class="menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="menu">${icon('menu')}${icon('x')}</button></div></header>`
const linkedin=`<a href="https://www.linkedin.com/company/jollybuoy-tech" target="_blank" rel="noopener">LinkedIn</a>`
const footer=main=>`<footer><div class="wrap"><div class="foot-trace" aria-hidden="true"></div><div class="foot-main"><div>${logo}</div><div><b>Explore</b>${navs.slice(0,3).map(([k,l])=>link(k,l)).join('')}${gamesLink(main)}${link('products','Selected work')}</div><div><b>Company</b>${link('about','Studio')}${link('careers','Careers')}${link('contact','Contact')}${linkedin}</div><div><b>Enquiries</b>${main.includes(mail)?link('','Compare plans','','#plans'):mail}</div></div><div class="foot-last"><span>© ${new Date().getFullYear()} ${company}</span>${link('privacy','Privacy')}${link('terms','Terms')}</div></div></footer>`
const docs=[]
function page(key,title,desc,main,art='roast'){
 const prefix=key?'../'.repeat(key.split('/').length):'./'
 const output=`<!DOCTYPE html>
<html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${escape(title)} | JollyBuoy</title>
<meta name="description" content="${escape(desc)}"><meta name="theme-color" content="#03060f"><meta property="og:title" content="${escape(title)} | JollyBuoy"><meta property="og:description" content="${escape(desc)}"><meta property="og:image" content="@/assets/${art}.webp">
<link rel="icon" type="image/svg+xml" href="@/assets/orbit.svg"><link rel="apple-touch-icon" href="@/assets/orbit.png">
<link rel="stylesheet" href="@/style.css"><script defer src="@/app.js"></script></head>
<body data-page="${key||'home'}">${header(key)}<main id="main">${main}</main>${footer(main)}${require('./assistant.cjs')}</body></html>`.replaceAll('@/',prefix)
 const dir='dist/'+(key?key+'/':'')
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(dir+'index.html',output)
 docs.push({key,output,prefix,title})
}
const eyebrow=text=>`<div class="eyebrow">${text}</div>`
const art=(name,alt,lazy=true)=>`<img src="@/assets/${name}.${name==='monogram'?'svg':'webp'}" alt="${alt}" ${lazy?'loading="lazy"':'fetchpriority="high"'} decoding="async">`
const products=[
 {key:'ramchess',title:'RAMS Chess',type:'Mobile & web app',desc:'Players can practise puzzles, play live games and review their moves on a phone or in a browser.',headline:'A chess club in your pocket.',alt:'Illuminated glass chess pieces on a blue and gold chessboard',features:[['Play a match','Challenge a friend, face a bot or join an online tournament.'],['Train between games','Solve chess puzzles and practise patterns at your own pace.'],['Review the board','Go back through a game to see where a different move could have changed the result.']],links:[['Play online','https://ramschess.com/'],['App Store','https://apps.apple.com/ca/app/rams-chess/id6798049029'],['Google Play','https://play.google.com/store/apps/details?id=com.ramschess.app']]},
 {key:'ticxnova',title:'Ticxnova',type:'Customer support',desc:'Support teams bring conversations into one queue, assign tickets and track each reply.',headline:'One place for every request.',alt:'A help desk workspace with illuminated ticket queues',features:[['One inbox','Bring customer messages from different channels together as tickets.'],['AI triage','Sort incoming requests by priority and send them to the right team.'],['Clear ownership','Follow a ticket from the first response to resolution.']],links:[['Visit Ticxnova','https://ticxnova.com/']]},
 {key:'cedar',title:'Cedar Trade',type:'Finance platform',desc:'A Canadian portfolio workspace for tracking investments and practising trades with virtual funds.',headline:'A clearer view of your portfolio.',alt:'A Canadian trading workspace with market charts',features:[['Watch the market','Follow Canadian Depositary Receipts and the securities you care about.'],['Understand positions','See holdings, changes and performance in a single portfolio view.'],['Practise trading','Try ideas in a paper trading account with virtual funds.']],links:[['Open Cedar Trade','https://trade-cedar.com/']]},
 {key:'bizsuite',title:'JollyBuoy BizSuite',type:'Business software · In development',desc:'We’re building a shared workspace for customer records, follow-ups and day-to-day operations.',headline:'From first contact to follow-up.',alt:'Connected modules for a customer management platform',features:[['Customer records','Keep business details and customer history together.'],['Follow-ups','See which conversations need a response and who is responsible.'],['Daily operations','Connect customer work with the tasks your team needs to complete.']],links:[]}
]
const rows=items=>`<div class="rows">${items.map(([h,p])=>`<div class="row"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>`
const block=(label,title,content)=>`<section class="wrap block"><div>${eyebrow(label)}<h2>${title}</h2></div>${content}</section>`
const split=(label,title,copy,buttons,img,alt,lazy=false,reverse=false,cls='')=>`<section class="wrap split ${reverse?'reverse':''} ${cls}"><div>${eyebrow(label)}<${lazy?'h2':'h1'}>${title}</${lazy?'h2':'h1'}><p class="lead">${copy}</p>${buttons}</div><div class="art ${img}">${art(img,alt,lazy)}</div></section>`
const faqs=questions=>block('Questions','Before we start.',`<div class="faqs">${questions.map(([h,p])=>`<details><summary>${h}<i></i></summary><p>${p}</p></details>`).join('')}</div>`)
const cards=ps=>`<div class="gallery">${ps.map(p=>link('products/'+p.key,`<div class="cover">${art(p.key,p.alt)}</div><div class="caption"><h3>${p.title}</h3><span>${p.type}</span></div>`,'project')).join('')}</div>`

Object.assign(iconPaths,{
 house:'<path d="M2 11 12 3l10 8m-17-1v11h5v-7h4v7h5V10"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7Z"/>',
 cloud:'<path d="M6 19h12a4.6 4.6 0 0 0 .8-9.1A7 7 0 0 0 5.3 9 5.1 5.1 0 0 0 6 19Z"/><path d="m9 12 2 2 4-4"/>',
 replay:'<path d="M4 9a8.6 8.6 0 1 1 .1 6M4 4v5h5"/>',
 rotate:'<path d="M8 5a8 8 0 0 1 8 0M8 19a8 8 0 0 0 8 0M17 9c3 1 5 2 5 3 0 2-4 3-10 3S2 14 2 12c0-1 2-2 5-3"/><circle cx="12" cy="11" r="2"/>',
 browser:'<rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="M2 9h20M6 6.5h.1m3 0h.1"/>'
})
const scopes=(items,title)=>`<section class="wrap scope">${eyebrow('Capabilities')}<h2>${title}</h2><div class="scope-grid">${items.map(([ic,h,p])=>`<article>${icon(ic)}<h3>${h}</h3><p>${p}</p></article>`).join('')}</div></section>`
const finalCTA=(heading,plan='app')=>`<section class="finale"><div class="wrap"><h2>${heading}</h2>${start(plan)}</div></section>`

const arrow='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const industries=require('./industries.json')
const showing=(frames,label)=>`<figure class="cinema ${frames[0]}" role="img" aria-label="${label}"><canvas hidden></canvas>${frames.map((k,n)=>`<img data-frame="${k}" alt="" ${n?'hidden':'fetchpriority="high"'} src="@/assets/${k}.webp">`).join('')}</figure>`

const orbit=(key='')=>`<div class="model-frame" tabindex="0" role="group" aria-label="${key?'Animated city and café delivery':'3D preview'}. Drag or use the arrow keys to rotate."><canvas hidden></canvas><div class="sheet" hidden></div>${(key?[key]:Object.keys(industries).slice(0,9)).map(k=>`<img alt="" hidden data-baked="${k}" src="@/assets/object-${k}.webp">`).join('')}</div>`
const workshop=`<section class="miniature wrap"><div>${eyebrow('From order to delivery')}<h2>Follow a <em>coffee order.</em></h2><p class="lead">A customer orders on their phone. The café gets the request, makes the drink and sends it out for delivery.</p>${link('mobile-apps','Try the café app '+arrow,'under','#sample?industry=food')}</div><div class="theatre">${orbit('city')}</div></section>`
const customize=`<details class="design"><summary>Customize the design<i></i></summary><label>Headline<input maxlength="48" name="headline" placeholder="Write your own headline" dir="auto"></label><fieldset><legend>Accent colour</legend><div class="swatches">${[['auto','Original'],['#7ee5ff','Ice blue'],['#f3c7ff','Lilac'],['#ffe0ad','Champagne'],['#aaf7c2','Mint'],['#ffafac','Coral']].map(([hex,name],i)=>`<button type="button" data-hue="${hex}" style="--chip:${i?hex:'linear-gradient(135deg,#27d6ff,#f89bfb,#fbc771)'}" aria-label="${name}" title="${name}" aria-pressed="${!i}"></button>`).join('')}</div></fieldset><label>What else would you change?<textarea name="wish" rows="2" maxlength="260" placeholder="Add a rewards screen, change the layout…"></textarea></label><button type="button" class="under reset-theme">Restore design</button></details>`
const studioIntro=`<section class="wrap studio-head"><div class="studio-orbit" aria-hidden="true"><div></div><div></div><div></div><img alt="" src="@/assets/orbit.svg"></div><div>${eyebrow('The studio')}<h1>Meet <em>JollyBuoy.</em></h1><p class="lead">We build apps, websites and software for businesses. Our game developers also bring sports and racing to life on screen.</p><div class="actions">${start('other')}${link('services','Explore services','btn secondary')}</div></div></section>`
const studioStory=`<section class="wrap process">${eyebrow('How we work')}<h2>From idea to <em>launch.</em></h2><div class="steps">${[['01','Discover','Choose the customer action that matters most.','demo-consult'],['02','Prototype','Try the screens, change the design and test the flow.','demo-estate'],['03','Launch & support','We test, release and help keep things running.','opsview']].map(([num,h,copy,img])=>`<article><div>${art(img,'')}<span>${num}</span></div><h3>${h}</h3><p>${copy}</p></article>`).join('')}</div></section>`


const plans=require('./plans.json')
function tiers(type){
 return `<div class="tiers" data-tier="${type}">${plans[type].map(([title,price,desc,...features])=>`<article><h3>${title}</h3><p>${desc}</p><div class="sum"><small>From</small> $${price}</div><ul>${features.map(i=>`<li>${icon('check')}${i}</li>`).join('')}</ul>${link('contact','Get a quote '+arrow,'under',`?project=${type}&amp;service=${encodeURIComponent(title+' '+(type==='app'?'web app':'website')+' from C$'+price)}`)}</article>`).join('')}</div>`
}
function prices(defaultPlan=''){
 return `<section class="wrap prices" id="plans"><div class="headline"><div>${eyebrow('One-time build fees · CAD')}<h2>${defaultPlan==='website'?'Website':defaultPlan?'Web app':'Compare'} <em>plans.</em></h2></div>${defaultPlan?'':'<div class="switch"><button data-plan="app" aria-pressed="true">Web apps</button><button data-plan="website" aria-pressed="false">Websites</button></div>'}</div>${defaultPlan?tiers(defaultPlan):tiers('app')+tiers('website').replace('data-tier','hidden data-tier')}<p>No setup fee. You supply text and images. We confirm the scope and quote before work begins. Hosting, domains, paid integrations and ongoing support are separate.${defaultPlan==='website'?'':' Native apps and app store publishing are quoted separately.'}</p></section>`
}
const discover=require('./discover.cjs')
page('','Apps, Websites, Games & Managed IT','Explore Cricket Clash 2027 and Bike Kick, try our interactive app and website demos, and explore software and managed IT services.',
 games.opening(exhibit,discover.hero)+games.gallery()+
 discover.tools(require('./operations.cjs'))+workshop+discover.trust+prices(),'games/studio')
function leadPage(key,label,title,copy,action,alt){
 return `<section class="wrap product-lead ${key}-lead"><div>${eyebrow(label)}<h1>${title}</h1><p class="lead">${copy}</p><a class="btn primary" href="#${key==='it'?'workflow':'sample'}">${action} ${arrow}</a></div>${exhibit.deviceLead(key)}</section>`
}
function builder(type){
 const app=type==='app', other=app?'websites':'mobile-apps'
 return `<section class="builder ${type}" id="sample" data-mode="${type}"><div class="wrap tryout">
 <div class="customize">${eyebrow('Interactive sample')}<h2>Preview your <em>${app?'app':'website'}.</em></h2>
 <p>Name your business, choose an industry and try the ${app?'app':'site'}.</p>
 <label>Business name<input type="text" autocomplete="organization" name="brand" maxlength="42" placeholder="Your business name" dir="auto"></label>
 <label>Industry<select name="industry">${Object.entries(industries).map(([slug,info])=>`<option value="${slug}" ${slug===(app?'estate':'food')?'selected':''}>${escape(info[0])}</option>`).join('')}</select></label>
 ${customize}<div class="demo-links">${link('contact','Request my version '+arrow,'btn primary demo-quote')}${link(other,app?'See it as a website':'See it as an app','under demo-cross','#sample')}</div></div>
 <div class="device-zone"><div class="demo-tools"><button class="enlarge" type="button" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg><span>Expand preview</span></button></div><div class="device ${app?'handset':'monitor'}"><div class="glass">
 ${app?'<div class="signal" aria-hidden="true">9:41<i></i><svg width="55" height="14" viewBox="0 0 55 14" fill="currentColor"><path d="M0 12V9h3v3m1 0V7h3v5m1 0V5h3v7m1 0V2h3v10M19 5Q26-2 33 5l-2 2q-5-5-10 0zm3 3q4-4 8 0l-2 2q-2-2-4 0zm2.5 3q1.5-2 3 0L26 13z"/><rect x="36" y="3" width="17" height="9" rx="2" stroke="currentColor" fill="none"/><rect x="38" y="5" width="13" height="5" rx="1"/><path d="M54 6h1v3h-1z"/></svg></div>':'<div class="address" aria-hidden="true"><i></i><span></span></div>'}
 <div class="mockhead"><span class="initials"></span><b dir="auto" data-brand></b><button type="button" data-go="saved" aria-label="Save this sample" aria-pressed="false"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M12 21 3.5 12C-2 5 7-1 12 6c5-7 14-1 8.5 6Z"/></svg></button></div>
 <div class="mockbody" data-preview="film" data-step="home">${orbit()}<button type="button" class="change-view" data-view="film">Rotate model</button>
 <div class="front"><div class="banner">${exhibit.live()}${Object.keys(industries).map(k=>`<img alt="" data-industry="${k}" src="@/assets/demo-${k}.webp" hidden>`).join('')}<div class="pitchtext"><small></small><h3></h3><button class="go" type="button" data-go="open"></button></div></div>
 <div class="reservations"><h4></h4><div class="samples">${[0,1].map(n=>`<button type="button" data-go="${n}"><b></b><span></span>${arrow}</button>`).join('')}</div></div></div>
 <div class="selection" hidden><canvas class="detail-canvas" width="840" height="496" aria-label="Your selection"></canvas><button class="back" data-go="home">← Back</button><div class="simcontent"><h3 tabindex="-1"></h3><p></p><div class="picks"></div><button class="go confirm" data-go="confirm"></button></div></div>
 </div>${app?'<div class="homebar"></div>':''}</div></div>
 <p class="demo-note" role="status">Move over the scene to look around. Bookings and orders are simulated.</p></div>
 </div></section>`
}
page('mobile-apps','Mobile Apps for Business','Try a sample business app with your own name. Explore ordering, bookings and more.',
 leadPage('coast','Mobile apps','Your business <em>in their pocket.</em>','Give customers a shortcut to book, order or come back for more.','Try your app','An illuminated café opens on an angled phone.')+builder('app')+
 scopes([['phone','Install from a link','Customers add a web app to their home screen without visiting an app store.'],['squares','Run your business','Manage listings, schedule appointments or track orders in a dashboard.'],['bolt','Go native','For deeper device features, ask about a custom iOS or Android build.']],'From web apps to app stores.')+prices('app'),'falls')
page('websites','Web Design & Development','See a working sample for your industry. Explore websites, booking pages and online stores.',
 leadPage('desktop','Websites','From a visit <em>to a booking.</em>','Show what you offer and let people take the next step on any screen.','Try your website','A real estate website on a laptop.')+builder('website')+
 scopes([['browser','Landing pages','Give visitors from an ad one clear way to reach you.'],['house','Property listings','Let buyers explore homes and request a private tour.'],['bag','Online stores','Show products, take payments and offer pickup or delivery.']],'Built for your customers.')+prices('website'),'demo-estate')
page('services','Software, Automation & Managed IT','Custom tools, workflow automation, cloud support and Microsoft 365 management.',
 leadPage('it','Software & managed IT','Fewer <em>manual steps.</em>','Connect your tools, automate repeat tasks and get support for the systems you use every day.','Try a workflow','Server racks, a software workspace and a systems monitoring desk.')+
 require('./workflow.cjs')+
 scopes([['squares','Software & products','Custom CRM systems, client portals, dashboards and new digital products.'],['bolt','Automation','Connect your inbox, order system and calendar. Route requests and schedule follow-ups.'],['cloud','Managed IT','Microsoft 365, Azure, access management, backups, patching and remote support.']],'Software and ongoing support.')+
 `<p id="digital-marketing" class="wrap optional">Digital marketing, search optimization and ads are also available. ${link('contact','Ask us','under','?project=other&amp;service=Digital%20marketing')}</p>`+
 finalCTA('What could we automate?','software'),'opsview')


page('about','The Studio','Meet the team behind our apps, websites, games and business tools.',studioIntro+studioStory+finalCTA('Tell us what you need.','other'),'roast')
page('products','Selected work','A few products from the studio.',`<section class="wrap portfolio">${eyebrow('Studio')}<h1>Selected work.</h1>${cards(products)}</section>`+games.gallery()+finalCTA('Have an idea?','other'),'roast')
products.forEach((p,i)=>{
 const cta=p.links.length?`<div class="actions">${p.links.map(([name,u],n)=>`<a class="btn ${n?'secondary':'primary'}" href="${u}" target="_blank" rel="noopener">${name}</a>`).join('')}</div>`:start('other','Ask about BizSuite')

 page('products/'+p.key,p.title,p.desc,split(p.type,p.title,p.desc,cta,p.key,p.alt)+block(p.links.length?'Features':'Planned features',p.headline,rows(p.features))+`<section class="wrap next">${link('products','All selected work','under')}${start('other','Get a free quote')}</section>`,p.key)
})
const choices=[['app','Mobile app'],['website','Website'],['both','App & website'],['software','Software'],['it','Managed IT'],['game','Game development'],['other','Other']]
const field=(label,name,placeholder,type='text',required=true)=>`<label>${label}<input name="${name}" type="${type}" maxlength="110" ${required?'required':''} placeholder="${placeholder}"></label>`
const note=(label,txt,required=true)=>`<label>${label}<textarea name="details" rows="3" maxlength="700" placeholder="${txt}" ${required?'required':''}></textarea></label>`
const enableQuote=require('./quote.cjs')
const review=(job=false)=>`<div class="review" hidden><h2 tabindex="-1">Your ${job?'application':'project'} draft</h2><p>${job?'Attach your résumé before sending. ':''}Open your email app to send this draft or copy it into a message.</p><textarea readonly rows="9" aria-label="Email draft"></textarea><div class="actions"><a class="btn primary draft-link">${icon('mail')} Open email app</a><button class="btn secondary copy" type="button">${icon('copy')} Copy</button></div><button type="button" class="edit under">Edit details</button><p role="status"></p></div>`
page('contact','Request a Quote','Plan an app, website or game with JollyBuoy in North York, Toronto. Contact sales@jollybuoy.com.',
 enableQuote(`<section id="enquiry" class="wrap contact"><div>${eyebrow('Contact')}<h1>Get a <em>free quote.</em></h1><p class="lead">Tell us what you need. We’ll send you a proposal by email or phone.</p><div class="contacts"><div>${icon('mail')}<span>${mail}</span></div><div>${icon('pin')}<span>32 Forest Manor Road<br>North York, ON M2J 0H2, Canada</span></div><div>${icon('clock')}<span>24/7 remote support</span></div></div></div>
 <div class="brief"><form id="project-form"><fieldset><legend>What do you need?</legend><div class="choices">${choices.map(([key,label],i)=>`<label><input type="radio" name="kind" value="${key}" ${!i?'checked':''}><span>${label}</span></label>`).join('')}</div></fieldset>
 ${field('Business name','business','Your business')}${field('Email or phone','reply','How can we reach you?')}${note('What should it do?','For example, let customers order ahead for pickup.')}
 <button class="btn primary" type="submit">Prepare enquiry</button><p class="form-note">Review your message before sending it by email.</p></form>${review()}</div></section>`),'roast')
page('careers','Careers','Introduce yourself to JollyBuoy Technology Services Inc. Send a résumé and portfolio to sales@jollybuoy.com.',
 `<section class="wrap contact"><div>${eyebrow('Careers')}<h1>Work <em>with us.</em></h1><p class="lead">Interested in building apps, games, websites or cloud systems? Tell us what you do and send a project you’re proud of.</p><p class="lead">${mail}</p></div>
 <div class="brief"><form id="career-form">${field('Full name','fullname','First and last name')}${field('Email','reply','Your email address','email')}${field('Role of interest','role','Which role interests you?')}${field('Portfolio or LinkedIn (optional)','links','https://','url',false)}${note('Cover note (optional)','Tell us about your work.',false)}
 <button class="btn primary" type="submit">Prepare application</button><p class="form-note">Attach your résumé in your email app.</p></form>${review(true)}</div></section>`,'roast')
for(const [k,parts] of Object.entries(require('./policies.json'))){
 const name=k==='privacy'?'Privacy Policy':'Terms of Service'
 page(k,name,name+' for '+company,`<article class="wrap legal">${eyebrow('JollyBuoy')}<h1>${name}</h1><p>Last updated ${k==='privacy'?'September':'October'} 2026</p>`+parts.map(([h,txt],i)=>`<section><h2>${i+1}. ${h}</h2><p>${txt.replace(email,mail).replace('Privacy Policy',link('privacy','Privacy Policy'))}${h==='Contact'?'<br>'+company+'<br>'+location:''}</p></section>`).join('')+'</article>','roast')
}
console.log('Built '+docs.length+' pages.')

