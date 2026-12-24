import {drawCinema} from './cinema.js'
const {PI,sin,cos,min,max}=Math,TAU=PI*2
const clamp=x=>min(1,max(0,x))
function ease(a,b,x){let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
export const feature={food:'cafe',retail:'shop',fitness:'fitness'}
export const intro=4.85
const hue={cafe:'#1481ff',shop:'#b055ff',fitness:'#12ffce'}
// Native display contours in the original handset's camera space.
function display(c){
 c.beginPath()
 c.moveTo(536,307);c.lineTo(872,307)
 c.bezierCurveTo(930,307,963,330,927,384)
 c.lineTo(630,789);c.bezierCurveTo(601,830,552,839,487,825)
 c.lineTo(122,748);c.bezierCurveTo(50,735,53,705,91,670)
 c.lineTo(463,338);c.bezierCurveTo(486,316,507,307,536,307)
 c.closePath()
}
export function drawPhone(c,frames,industry,t,W,H,view={}){
 const key=feature[industry],photo=key&&frames[key],color=hue[key]||'#158dff'
 const n=key?intro:0,p=t-n
 const blend=key?ease(.15,1.61,t)*(1-ease(n-.37,n+.65,t)):0
 const show=key?ease(-.3,.8,p):1
 c.save()
 c.setTransform(W/1000,0,0,H/1000,0,0)
 c.drawImage(frames.plate,0,0,1000,1000)
 function shape(points){
   c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath()
 }
 function path(points,stroke,width=1.5,a=1){
   if(a<=0)return
   c.save();c.globalAlpha*=clamp(a);c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...points[0])
   for(let i=1;i<points.length;i++)c.lineTo(...points[i])
   c.stroke();c.restore()
 }
 function glow(x,y,r,col,alpha=.8){
   if(r<.1||alpha<=.002)return
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(alpha)
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'white');g.addColorStop(.095,col);g.addColorStop(.36,col+'63');g.addColorStop(1,col+'00')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 }
 function trace(points,u,col=color,thick=2,a=1,trail=.21){
   if(u<0||u>1+trail)return
   const pt=f=>{
     const r=1-f
     return [0,1].map(i=>r**3*points[0][i]+3*f*r*r*points[1][i]+3*f*f*r*points[2][i]+f**3*points[3][i])
   }
   const lo=clamp(u-trail),hi=clamp(u),p0=pt(lo),p1=pt(hi),pts=[]
   if(hi-lo<=.0001)return
   const fade=clamp((1+trail-u)/trail)
   const g=c.createLinearGradient(...p0,...p1)
   g.addColorStop(0,col+'00');g.addColorStop(.76,col);g.addColorStop(1,'#ffffff')
   for(let j=0;j<=28;j++)pts.push(pt(lo+(hi-lo)*j/28))
   path(pts,g,thick*3,a*.17*fade);path(pts,g,thick,a*fade);glow(...p1,thick*7.1,col,a*fade)
 }
 function ring(x,y,r,ry,u,angle=0,col=color,alpha=.69){
   if(u<=0||u>=1)return
   c.save();c.lineWidth=1.7;c.globalAlpha*=alpha*sin(u*PI);c.strokeStyle=col
   c.beginPath();c.ellipse(x,y,r*u,ry*u,angle,0,TAU);c.stroke();c.restore()
 }
 function water(points,firstY,lastY){
  c.save();shape(points);c.clip();c.globalCompositeOperation='lighter'
  const d=points.map(v=>v[0]),min=Math.min(...d),max=Math.max(...d)
  for(let i=0;i<17;i++){
   const y=firstY+(lastY-firstY)*(i+.4)/17,pts=[]
   for(let x=min;x<max+2;x+=4)pts.push([x,y+2*sin(x*.076+i+t*2.4)+sin(x*.16-t*3.3+i)])
   path(pts,'#8ffffe',1.6,.15+.104*sin(t*3.23+i*2))
  }
  c.restore()
 }

 if(show>.001){
  c.save();display(c);c.clip()
  drawCinema(c,frames,industry,Math.max(.01,p),W*.894,H*.536,{...view,frameX:W*.055,frameY:H*.301})
  const g=c.createLinearGradient(175,530,616,793)
  g.addColorStop(0,'#a7dfff19');g.addColorStop(.17,'#e1faff03');g.addColorStop(.72,'#2481ff05');g.addColorStop(1,'#134be449')
  c.fillStyle=g;c.fillRect(0,300,1000,545)
  c.restore()
  display(c);c.strokeStyle='#649fff93';c.lineWidth=2;c.stroke()
  c.save();c.translate(694,324);c.transform(1,0,-.94,.61,0,0);c.beginPath()
  c.roundRect(-53,-11,106,22,11);c.fillStyle='#020408';c.fill()
  glow(40,-1,6,'#347bff',.57)
  c.restore()
  path([[219,741],[355,769]],'#ffffff',4.4,.81)
  if(show<1){c.save();c.globalAlpha*=1-show;c.drawImage(frames.plate,0,0,1000,1000);c.restore()}
 }
 if(photo&&blend>0){
  c.save();c.globalAlpha*=blend;c.drawImage(photo,0,0,1000,1000)
  glow(724,32,9+8*max(0,cos(t*6.6))**16,'#ff3131',.78)
  for(let i=0;i<38;i++){
   const x=[254,327,426,466,444,553,622,653,799,835][i%10]
   const y=[316,296,188,194,177,244,181,212,279,359][i%10]+Math.floor(i/10)*12
   if(key==='shop'&&y>201)continue
   glow(x,y,6,color,max(0,sin(t*2.65+i*13.53))*.63)
  }
   if(key==='cafe'){
    const a=.5+.5*sin(t*3.44)
    glow(478,382,54,'#ffb24a',.12+.18*a)
    for(let j=0;j<4;j++){
     const f=(t*.61+j*.25)%1,points=[]
     for(let i=0;i<20;i++){
      const h=f*46+i*1.4
      points.push([477+j*4+4*sin(.195*h+t*2.35),368-h])
     }
     path(points,'#fff1ca',1.75,.43*sin(f*PI))
    }
    for(let i=0;i<16;i++)glow(225+i*27,516+Math.max(0,i-10)*3,9,'#ffbc57',.54+.38*cos(t*3-i*.7))
    trace([[487,467],[679,400],[781,685],[525,805]],(t-4.63)/1.9,'#ffd584',3,.81,.20)
    ring(501,784,156,41,(t-6.23)*.87,.15,'#fff2ab')
   }
   if(key==='fitness'){
    water([[211,655],[542,643],[732,644],[514,729],[312,704]],635,721)
    let pts=[]
    for(let i=0;i<=60;i++){
     const x=i/60
     pts.push([291+398*x,541+24*x-69*sin(x*31)*Math.exp(-((x-.51)**2)*222)])
    }
    const cycle=(t*.58)%1
    const segment=pts.slice(Math.floor(Math.max(0,cycle-.27)*60),Math.ceil(cycle*60)+1)
    if(segment.length>1){path(segment,'#a3fff9',2.91,.9);glow(...segment[segment.length-1],11,'#36fff5',.95)}
   }
   if(key==='shop'){
    const sweepX=170+((t*.57)%1)*770
    c.save();shape([[230,306],[264,265],[391,277],[502,198],[542,196],[563,253],[603,238],[636,217],[658,243],[677,419],[491,381],[336,395],[267,370]]);c.clip()
    c.globalCompositeOperation='lighter'
    const grad=c.createLinearGradient(sweepX-96,200,sweepX+60,275)
    grad.addColorStop(0,'#b696ff00');grad.addColorStop(.5,'#cebaff6e');grad.addColorStop(1,'#f5eaff00')
    c.fillStyle=grad;c.fillRect(200,180,530,300);c.restore()
    trace([[236,445],[342,415],[418,386],[562,408]],(t*.74)%1.56,'#d695ff',3)
   }
   for(let i=1;i<=34;i++){
    const f=(t*.185+i*.784)%1,x=(i%2?123:840)+cos(i*17+.61*t)*62+39*f,y=(i%2?671:361)-f*218
    glow(x,y,(i%5)+1.3,color,.68*sin(f*PI))
   }

  c.restore()
 }
 // Light reflects across the chamfer and travels along the metal frame.
 trace([[558,301],[1007,20],[1016,215],[865,302]],(t*.6+.21)%1.84,color,3,.91,.26)
 trace([[49,789],[4,733],[35,631],[100,566]],(t*.7)%1.68,color,2.6)
 trace([[103,809],[180,904],[423,972],[563,899]],(t*.65+.05)%1.57,color,3.4)
 trace([[77,747],[253,773],[414,823],[555,836]],(t*.8)%2.15,color,2.6,.83,.36)
 if(key){
   const a=sin(PI*ease(.18,1.55,t)),b=sin(PI*ease(n-.51,n+.89,t))
   const v=1-ease(.11,1.72,t)
   for(let i=0;i<43&&v>0;i++){
     const x=230+i*13.4,z=sin(i*5.64)*.18+.72
     const y=677-(1-v)*633*z
     path([[x,y],[x+1,661]],color,1+.5*sin(i),a*.24)
     glow(x,y,5,color,a)
   }
   glow(545,661,325,color,a*.34+b*.19)
   glow(538,304,211,color,b*.23)
 }
 c.restore()
}
