
// Each website has a working home, catalogue, and about page on the laptop.
const C=require('./industries.json')
const copy={
 auto:['Services','Book','Our detailing studio restores paintwork, refreshes interiors and protects the finish on your car.'],
 estate:['Listings','Tour','Explore available homes and book a private viewing with one of our agents.'],
 food:['Menu','Order','Coffee roasted in small batches, pastries baked every morning and pickup when you’re ready.'],
 pizza:['Menu','Order','Our dough rests overnight before it goes into a wood-fired oven. Choose a crust and add your toppings.'],
 beauty:['Treatments','Book','Meet our stylists for a personal consultation, a fresh cut or a blowout.'],
 winter:['Chalets','Stay','Each mountain chalet has a fireplace, a private deck and a trail right outside the door.'],
 travel:['Suites','Stay','Choose a private villa by the lagoon or a suite tucked into the palms.'],
 concert:['Shows','Tickets','Discover live sets, check showtimes and choose your seats before the doors open.'],
 fitness:['Classes','Book','Join our coaches for small-group strength sessions and guided mobility classes.'],
 retail:['Shop','Shop','Lightweight trainers for morning runs, city walks and everything in between.'],
 consult:['Sessions','Book','Work with an advisor on your next strategic decision or review how your team operates.'],
 services:['Projects','Quote','We build custom storage and cabinetry for the rooms you use every day.'],
 cloud:['Demos','Try','Set up Microsoft 365 accounts, connect Azure services and manage team access.'],
 tools:['Demos','Try','Connect the tools you already use so a new enquiry creates a record and schedules a follow-up.'],
 safety:['Demos','Try','Manage device setup, account access and support requests as your team grows.']
}
const software={
 cloud:['Cloud services','A workspace for every hire.',1],
 tools:['Automation','From lead to follow-up.',0],
 safety:['Managed IT','Keep your team connected.',1]
}
const clean=x=>x.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
function mini(k,hidden){
 const it=software[k],a=C[k],label=clean(it?it[0]:a[1]),title=clean(it?it[1]:a[3])
 const [nav,action,about]=copy[k]
 const inAction=it?'Try a workflow':clean(a[4])
 const destination=n=>it?'#workflow':'@/websites/index.html#sample?industry='+k+'&amp;item='+n
 const target=n=>'href="'+destination(n)+'" '+(it?'data-workflow="'+n+'"':'data-sample-action="'+n+'"')
 const primary=target(it?it[2]:0)
 const choices=it?[['Follow-up','Lead routing'],['Onboarding','Team access'],['Inventory','Stock alerts']]:[a[6],a[7]]
 const option=choices.map(([item,info],i)=>`<a ${target(i)}><strong>${clean(item)}</strong><span>${clean(info)} &nbsp; ↗</span></a>`).join('')
 const tab=(page,text)=>`<button type="button" data-mini="${page}" aria-pressed="${page==='home'}">${text}</button>`
 return `<div class="mini-site" data-card="${k}" role="group" aria-label="${label} website" ${hidden}>
 <div class="mini-header">
 <button type="button" class="mini-logo" data-mini="home" aria-label="${label} home">${label}</button>
 <div class="mini-navigation">${tab('home','Home')}${tab('list',nav)}${tab('about','About')}</div>
 <a class="mini-quick" ${primary}>${action} &nbsp;↗</a></div>
 <div class="mini-cover" data-mini-page="home"><strong>${title}</strong><a class="mini-button" ${primary}>${inAction} &nbsp; ↗</a></div>
 <div class="mini-panel" data-mini-page="list" hidden><strong>${clean(it?'Try an automation':a[5])}</strong><div class="mini-list">${option}</div></div>
 <div class="mini-panel" data-mini-page="about" hidden><strong>${label}</strong><p>${clean(about)}</p><a class="mini-button" ${primary}>${inAction} &nbsp; ↗</a></div>
 </div>`
}
module.exports=mini

