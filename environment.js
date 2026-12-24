// All coordinates below are relative to each scene's full camera frame.
// Keep the pool, fire, rack indicators and monitor plots registered to it as the lens moves.
const {min,max,sin,cos,PI,exp,abs}=Math
const sat=x=>min(1,max(0,x)),fract=x=>x-Math.floor(x)
const smooth=(x,a,b)=>{let q=sat((x-a)/(b-a));return q*q*(3-2*q)}
const sequence=Float32Array.from({length:1200},(_,i)=>fract(sin(976.143*i+90.72)*85224.57))
const rand=i=>sequence[i%1200]

function camera(c,img,w,h,zoom,fx,fy){
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height
 const W=max(w,h*iw/ih)*zoom,H=W*ih/iw
 c.translate((w-W)*sat(fx),(h-H)*sat(fy))
 c.scale(W/1000,W/1000)
 const b=1000*ih/iw
 c.drawImage(img,0,0,1000,b)
 return b
}

function flare(c,x,y,w,h,col,a){
 if(a<.005)return
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=sat(a)
 c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,.01,0,0,1)
 g.addColorStop(0,col);g.addColorStop(.23,col+'79');g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}

// Specular highlights on the sloped edge of the pool. Recover the
// perspective depth of each point before sampling the surface normal.
function surface(c,t,b,tall,px){
 const from=tall?0:228
 const lights=tall?[375,526,828]:[428,677,874]
 c.save();c.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++){
  for(let i=0;i<38;i++){
   const k=4*(j*39+i),v=rand(k+1)
   const x=lights[j]+(rand(k+2)-.5)*(tall?85:49)*(v+.45)
   if(x<from)continue
   const edge=tall?.795-.183*x/1000:.836-.097*x/1000
   const depth=v/(1.8-.8*v)
   const rise=sin(x*.13+depth*16+1.9*t)+.51*sin(x*.071-depth*47+t*2.7)
   const y=(edge+.012+(.99-edge)*depth)*b+rise*(tall?2.5:.75)
   const dx=depth*2.1*sin(t*1.35+i)+.8*px
   const power=max(0,sin(t*1.9+rand(k)*26+rise*.85))**4
   c.globalAlpha=(.02+.52*power)*(.4+.6*rand(k+3))
   c.fillStyle=i%3?'#ffc471':'#ffe7ab'
   c.fillRect(x+dx,y,(1+depth*1.6)*(2+rand(k+3)*8),(.5+depth*.92)*(tall?1.7:1))
  }
 }
 c.restore()
}
// Small coherent flame fronts travel along the hearth, with lower frequency
// bounce light on the surrounding stone. No part of the photo is stretched.
function hearth(c,t){
 for(let j=0;j<28;j++){
  const x=5+j*5.68,y=379-.13*x
  const f=.5+.24*sin(8.6*t+.3*j)+.26*cos(5.5*t+1.13*j)
  flare(c,x+sin(t*4+j),y-6*f,4.7+2*f,9+f*16,'#ff952e',.08+.57*f)
 }
 flare(c,85,381,175,105,'#ff9a3d',.125+.025*sin(t*4.2)+.015*cos(t*6.3))
 flare(c,416,169,171,81,'#ffd195',.09)
}

export function property(c,frames,t,w,h,px=0,py=0){
 const tall=h>w*1.06&&frames.portraitHome?.naturalWidth
 const blend=frames.lounge?.naturalWidth?smooth(t,4.64,5.48):0
 const u=min(1,t/5.5),d=u*(.76+.24*u)
 if(blend<1){
  c.save()
  const pic=tall?frames.portraitHome:frames.courtyard
  const b=camera(c,pic,w,h,1.024+.152*d,tall?.34+.20*u+.046*px:.74-.106*u+.064*px,.76-.053*u+.045*py)
  surface(c,t,b,tall,px)
  if(tall){
   flare(c,499,931,152,130,'#ffc475',.08+.14*smooth(t,1,2))
   flare(c,578,722,260,246,'#ffca8b',.08+.11*smooth(t,1.5,3.2))
  }else{
   flare(c,681,345,114,86,'#ffbe62',.16*smooth(t,.7,2.5))
   flare(c,397,370,85,74,'#ffa143',.15*smooth(t,1.34,3.3))
   flare(c,866-78*u,102+24*u,100,95,'#ffe2b3',.1*sin(u*PI))
  }
  c.restore()
 }
 if(blend>0){
  c.save()
  const v=sat((t-4.64)/4)
  c.globalAlpha*=blend
  camera(c,frames.lounge,w,h,1.025+.086*v,tall?.105+.312*v+.03*px:.34+.15*v+.042*px,.57+.04*py)
  hearth(c,t)
  c.restore()
 }
}

function aisle(c,t){
 // Rows of rack lamps and their reflections, projected from the corridor axis.
 for(const side of [-1,1]){
  for(let j=0;j<16;j++){
   let q=1/(1+.32*j),x=500+side*401*q
   for(let i=0;i<6;i++){
    const v=.5+.5*sin(2.27*t+21*rand(7*j+i+(side>0?128:0)))
    if(v<.36)continue
    const y=301+q*(i*56-181)
    c.save();c.globalAlpha=(v-.36)*.9;c.fillStyle=i===1?'#cbffff':'#48bcff'
    c.fillRect(x,y,q*4.1,q*2.05);c.restore()
    if(v>.79)flare(c,x,y,q*13,q*11,'#0f95fb',(v-.79)*3.15)
   }
   const scan=exp(-((j-(t*.98-1.35)*2.7)**2)*.58)
   if(scan>.009){
    flare(c,x,271,68*q,284*q,'#2fafff',.48*scan)
    flare(c,500+side*258*q,301+242*q,80*q,15*q,'#2696ff',.42*scan)
   }
  }
 }
 flare(c,500,305,66,81,'#64caff',.24+.14*sin(.77*t))
}
function monitoring(c,t){
 // Keep the trace on the physical monitor instead of floating it over the desk.
 const p=fract(t*.21+.105),x=630+222*p,y=253-27*p+5*sin(14*p)+3*sin(56*p)
 flare(c,x,y,19,15,'#32afff',.55)
 flare(c,x,y,5,5,'#c3f9ff',.88)
 c.save()
 c.globalCompositeOperation='lighter';c.globalAlpha=.29;c.fillStyle='#56deff'
 for(let j=0;j<88;j++){
   const x=631+j*2.45,a=3+12*rand(j+76)*(.5+.5*cos(j*.69-t*3.4))
   c.fillRect(x,327+.037*(x-631)-a,1.35,a)
 }
 c.restore()
}
export function systems(c,plate,key,t,w,h,px=0,py=0){
 c.save()
 const v=t/8.6
 if(key==='cloud'){
  camera(c,plate,w,h,1.026/(1-.32*v),.5+.048*px,.53+.04*py)
  aisle(c,t)
 }else if(key==='safety'){
  camera(c,plate,w,h,1.015+.147*v,.45+.31*v+.043*px,.52+.041*py)
  monitoring(c,t)
 }else{
  camera(c,plate,w,h,1.182-.144*v,.32+.24*v+.04*px,.63-.23*v+.06*py)
  const p=fract(t*.22)
  flare(c,219+324*p,391-84*p,183,43,'#ffbc76',.15*sin(p*PI))
  flare(c,62,160,168,196,'#ffbd76',.115+.036*sin(t*.8))
  flare(c,666,75,173,102,'#34cbff',.16+.05*sin(t*1.56))
 }
 c.restore()
}

