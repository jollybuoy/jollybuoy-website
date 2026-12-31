// Static CALLOWAN preview only. No account, billing, or remote runtime.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const input=path.resolve('dist'),read=f=>fs.readFileSync(f,'utf8')
const requireThat=(ok,reason)=>{if(!ok)throw Error(reason)}
const page=path.join(input,'index.html')
const existing=fs.readdirSync(input,{recursive:true}).filter(p=>p.endsWith('.html')&&!p.startsWith('callowan/')).map(p=>path.join(input,p))
const preview=read('callowan/index.html')
requireThat(preview.includes('CALLOWAN')&&!/(?:<iframe|<form|<script[^>]+src=|checkout\.stripe|supabase\.co|\bfetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|websocket)/i.test(preview),'Unexpected preview behavior')
const brandIcon="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 96 96\" role=\"img\" aria-label=\"CALLOWAN\"><defs> <linearGradient id=\"cwArc\" x1=\"70\" y1=\"10\" x2=\"29\" y2=\"85\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#96faff\"/><stop offset=\".27\" stop-color=\"#42c8ff\"/><stop offset=\".62\" stop-color=\"#3574ff\"/><stop offset=\"1\" stop-color=\"#7542ef\"/></linearGradient> <linearGradient id=\"cwEcho\" x1=\"62\" y1=\"21\" x2=\"61\" y2=\"69\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#b6faff\"/><stop offset=\".48\" stop-color=\"#46d5ff\"/><stop offset=\"1\" stop-color=\"#4976ff\"/></linearGradient> <linearGradient id=\"cwTip\" x1=\"23\" y1=\"66\" x2=\"70\" y2=\"89\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#5939d9\"/><stop offset=\"1\" stop-color=\"#b593ff\"/></linearGradient></defs><path fill=\"#1b328e\" d=\"M73 18C46-6 5 12 5 51c0 14 6 25 17 33l-2 10 19-5c14 3 26-1 35-9l-9-11c-27 20-59-17-35-40 10-9 24-10 34-1z\"/><path fill=\"url(#cwArc)\" d=\"M75 14C48-9 5 9 5 47c0 14 6 25 17 33l-2 11 19-6c14 3 27-1 36-9l-10-11c-25 20-59-13-36-38 9-9 25-10 36-2z\"/><path fill=\"none\" stroke=\"#bfe6ff\" opacity=\".66\" stroke-width=\"1.6\" d=\"M7 47C7 13 46-8 74 15\"/><path fill=\"url(#cwTip)\" d=\"m20 91 2-11c16 10 36 7 53-4A40 40 0 0 1 39 85Z\"/><path fill=\"none\" stroke=\"#152b83\" stroke-width=\"8\" stroke-linecap=\"round\" d=\"M34 47v5m13-15v25m13-32v39m13-29v18m13-12v6\"/><path fill=\"none\" stroke=\"url(#cwEcho)\" stroke-width=\"8\" stroke-linecap=\"round\" d=\"M34 44v5m13-15v25m13-32v39m13-29v18m13-12v6\"/></svg>"
const css=`
/* CALLOWAN product introduction */
header #menu .jb-cw-link{color:#93ddff;font-weight:625}
@media(min-width:931px){
 header #menu{gap:clamp(16px,2.05vw,37px)}
 header #menu a{white-space:nowrap}
}
@media(min-width:931px) and (max-width:1100px){
 header #menu{gap:clamp(13px,1.55vw,18px)}
 header #menu a{font-size:15px}
}
@media(max-width:930px){
 header #menu{max-height:calc(100dvh - var(--bar) - 15px);overflow-y:auto;overscroll-behavior:contain}
}
.jb-cw{position:relative;isolation:isolate;margin-block:clamp(35px,5vw,92px) clamp(34px,4vw,70px);border-radius:clamp(23px,2.5vw,44px);border:1px solid #6daeff49;overflow:hidden;display:grid;grid-template-columns:1.1fr 1fr;align-items:center;gap:2%;padding:clamp(32px,4.2vw,80px) clamp(34px,5vw,94px);background:radial-gradient(ellipse at 84% 47%,#234b9b70,transparent 43%),radial-gradient(ellipse at 6% 96%,#4521a136,transparent 50%),linear-gradient(115deg,#0f1832,#080d1e 62%,#120f30);box-shadow:inset 0 1px #c1edff1f,0 20px 75px -44px #2945e640}
.jb-cw>*{min-width:0}
.jb-cw h2{font-size:clamp(39px,4.75vw,82px);letter-spacing:-.058em;line-height:1.03;font-weight:620;color:#f9fbff}
.jb-cw h2 span{background:linear-gradient(108deg,#6b96ff 0%,#7ddbff 51%,#c29dff);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.06em}
.jb-cw .eyebrow{margin-bottom:19px;color:#a1d9ff;font-size:clamp(12px,1.02vw,16px)}
.jb-cw .lead{margin-block:22px 30px;max-width:32em;font-size:clamp(17px,1.33vw,23px);color:#c4cee6}
.jb-cw .btn{font-size:clamp(15px,1.13vw,19px)}
.jb-cw-stage{position:relative;width:100%;max-width:590px;aspect-ratio:1.34;justify-self:center;perspective:1000px;pointer-events:none}
.jb-cw-stage::after{content:'';position:absolute;inset:auto 8% 3%;height:15%;background:radial-gradient(ellipse,#5266ff7a,transparent 68%);filter:blur(12px);transform:rotate(-6deg);z-index:-1}
.jb-cw-plane{position:absolute;inset:0;display:grid;place-items:center;transform-style:preserve-3d}
.jb-cw-orbit{position:absolute;inset:13% 2%;border-radius:50%;border:1.5px solid #a29bff99;transform:rotateZ(-24deg) rotateX(57deg);box-shadow:0 0 26px #4978ff38,inset 0 0 36px #506aff29}
.jb-cw-orbit:before,.jb-cw-orbit:after{content:'';position:absolute;border:1px solid #74cfff55;inset:-7%;border-radius:50%}
.jb-cw-orbit:after{inset:-15%;border-color:#689aff24}
.jb-cw-tile{position:relative;display:grid;place-items:center;width:48%;aspect-ratio:1;border-radius:26%;background:radial-gradient(ellipse at 44% 6%,#2e5eb8,#122357 65%,#23225b);border:1.5px solid #8cdfffad;box-shadow:inset 1px 2px 6px #dbfbff82,inset -2px -2px 6px #8493ff6e,inset 0 0 36px #476efd7a,-2px 2px 0 #314fa7,-4px 4px 0 #26398f,-6px 6px 0 #212c78,-8px 8px 0 #1a296b,-9px 9px 1px #5662c9,-18px 26px 50px #020617cf;transform:rotateX(10deg) rotateY(23deg) rotateZ(-11deg) translateZ(18px)}
.jb-cw-tile svg{display:block;width:79%;height:auto;filter:drop-shadow(-2px 4px 0 #102277) drop-shadow(0 0 20px #77a8ff60)}
.jb-cw-chip{position:absolute;display:inline-flex;align-items:center;gap:.65em;background:linear-gradient(100deg,#26375aeb,#1a244ce6);border:1px solid #8eabed73;padding:.7em 1em;border-radius:1.1em;box-shadow:inset 0 1px 2px #fff2,0 12px 25px #02052166;backdrop-filter:blur(9px);font-size:clamp(13px,1.15vw,20px);font-weight:550;white-space:nowrap;letter-spacing:-.015em;color:white}
.jb-cw-chip svg{width:1.65em;height:1.65em}
.jb-cw-ring{left:2%;top:8%;transform:rotate(-6deg) translateZ(32px)}
.jb-cw-slot{right:1%;bottom:7%;transform:rotate(5deg) translateZ(42px);background:linear-gradient(115deg,#d5f6ff,#b9d2ff);color:#0a1b44}
@media(min-width:761px) and (max-width:970px){
 .jb-cw{padding:32px 28px}
 .jb-cw h2{font-size:clamp(35px,4.2vw,44px)}
}
@media(max-width:760px){
 .jb-cw{grid-template-columns:minmax(0,1fr);gap:16px;padding:26px 24px 20px}
 .jb-cw h2{font-size:clamp(32px,8.8vw,55px)}
 .jb-cw .lead{font-size:16px;margin-block:14px 21px}
 .jb-cw-stage{max-width:390px;margin:0 auto}
 .jb-cw .eyebrow{margin-bottom:13px;letter-spacing:.12em}
 .jb-cw-chip{font-size:clamp(11px,2.95vw,14px);padding:.55em .8em}
}
@media(max-width:370px){.jb-cw{padding:23px 17px 17px}.jb-cw .btn{padding-inline:18px}.jb-cw h2{font-size:30px}}
@media(prefers-reduced-motion:no-preference) and (hover:hover){
 .jb-cw-tile{transition:transform .5s ease-out}
 .jb-cw:hover .jb-cw-tile{transform:rotateX(6deg) rotateY(10deg) rotateZ(-6deg) translateZ(22px)}
}
`
const icon=(paths,color)=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths+'"/></svg>'
const block=`<section class="wrap jb-cw" aria-labelledby="jb-cw-title">
 <div><div class="eyebrow">CALLOWAN · Interactive preview</div>
  <h2 id="jb-cw-title">Meet your <span>AI receptionist.</span></h2>
  <p class="lead">Try a sample conversation, pick a time and see the appointment appear in the business calendar.</p>
  <a href="./callowan/" class="btn primary">Try the free preview</a>
 </div>
 <div class="jb-cw-stage" aria-hidden="true"><div class="jb-cw-plane">
   <div class="jb-cw-orbit"></div><div class="jb-cw-tile">${brandIcon}</div>
   <div class="jb-cw-chip jb-cw-ring">${icon('M3 10v4m4-8v12m5-16v20m5-15v10m4-8v6','#92f9fa')} Sample inquiry</div>
   <div class="jb-cw-chip jb-cw-slot">${icon('M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5','#20449c')} 3 pm preview</div>
 </div></div>
</section>`
const replacements=new Map()
for(const file of existing.filter(p=>p.endsWith('.html'))){
 const old=read(file)
 if(!old.includes('<nav id="menu"'))continue
 requireThat(!old.includes('jb-cw-link'),'Staging requires an original JollyBuoy source.')
 const rel=path.relative(path.dirname(file),path.join(input,'callowan')).split(path.sep).join('/')
 const target=(rel.startsWith('.')?'':'./')+rel+'/'
 requireThat(path.resolve(path.dirname(file),target)===path.join(input,'callowan'),'Invalid menu destination.')
 let html=old.replace(/(<nav id="menu"[^>]*>[\s\S]*?)(<a\b[^>]*>Studio<\/a>)/,(_,before,studio)=>before+'<a class="jb-cw-link" href="'+target+'">CALLOWAN</a>'+studio)
 requireThat(html!==old,'Check JollyBuoy main menu structure in '+file)
 if(file===page){
   const anchor='<section class="wrap studio-games"'
   requireThat(html.includes(anchor)&&html.indexOf('class="hero-copy"')>=0,'Check hero and games sections in the input homepage.')
   html=html.replace(anchor,()=>block+anchor)
 }
 requireThat(JSON.stringify(html.match(/<form\b[\s\S]*?<\/form>/gi))===JSON.stringify(old.match(/<form\b[\s\S]*?<\/form>/gi)),'Form integrity mismatch')
 replacements.set(file,html)
}
requireThat(replacements.has(page),'JollyBuoy main menu was not found.')

for (const [file,html] of replacements)fs.writeFileSync(file,html)
fs.appendFileSync('dist/style.css',css)
fs.mkdirSync('dist/callowan',{recursive:true})
fs.writeFileSync('dist/callowan/index.html',preview)
const codes=[...preview.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/gi)]
const hashes=codes.map(([,body])=>"'sha256-"+crypto.createHash('sha256').update(body).digest('base64')+"'").join(' ')
requireThat(hashes,'No demonstration script')
const policy="default-src 'none'; script-src "+hashes+"; connect-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'"
fs.appendFileSync('dist/_headers',"\n/callowan/*\n  Content-Security-Policy: "+policy+"\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n  Cache-Control: public, max-age=0, must-revalidate\n")
