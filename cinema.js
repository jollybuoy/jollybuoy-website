import {drive} from './drive.js'
import {property,systems} from './environment.js'
import {surf} from './surf.js'
import {pie} from './pie.js'
export const duration=8.6
export const bg={food:'roast',pizza:'fire',travel:'falls',auto:'passRoad',winter:'winter',estate:'courtyard',retail:'violet',fitness:'demo-fitness',concert:'concertHall',beauty:'demo-beauty',consult:'demo-consult',services:'demo-services',safety:'opsview',cloud:'cloudspace',tools:'engineering'}
export const layers={pizza:['toppings','pizza','feast'],auto:['speedster'],travel:['jet'],food:['latte','croissant'],retail:['shoe'],fitness:['weight'],estate:['portraitHome','lounge']}
const {PI,sin,cos,min,max}=Math, tau=2*PI
const frac=x=>x-Math.floor(x),sat=x=>min(1,max(0,x)),s=(t,a,b)=>{const q=sat((t-a)/(b-a));return q*q*(3-2*q)}
const seed=Array.from({length:2048},(_,i)=>frac(sin(i*71.278+.217)*8372.625)),r=i=>seed[i&2047]
const aspect=pic=>(pic.naturalHeight||pic.height)/(pic.naturalWidth||pic.width)
export function drawCinema(c,frames,key,t,W,H,view={}){
 const stage=frames[bg[key]],w=1000,h=w*H/W,px=view.x||0,py=view.y||0,dpr=W/w
 const lens=sin(t*.61),push=s(t,0,6.9)
 c.save();c.setTransform(dpr,0,0,dpr,view.frameX||0,view.frameY||0)
 c.beginPath();c.rect(0,0,w,h);c.clip()
 c.fillStyle='#04070f';c.fillRect(0,0,w,h)
 function light(x,y,r,col,a=.5,squash=1){
   if(a<.003||r<.05)return
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=sat(a);c.translate(x,y);c.scale(1,squash)
   const g=c.createRadialGradient(0,0,0,0,0,r)
   g.addColorStop(0,'#fffefa');g.addColorStop(.08,col);g.addColorStop(.38,col+'4c');g.addColorStop(1,col+'00')
   c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
 }
 function shadow(x,y,n,a){
   c.save();c.translate(x,y);c.scale(1,.18);c.globalAlpha*=sat(a)
   const g=c.createRadialGradient(0,0,0,0,0,n)
   g.addColorStop(0,'#000109');g.addColorStop(.42,'#000007ba');g.addColorStop(1,'#02030700')
   c.fillStyle=g;c.fillRect(-n,-n,n*2,n*2);c.restore()
 }
 function line(x,y,X,Y,color,sw,a){
    if(a<=.001)return
    c.save();c.globalAlpha*=sat(a);c.strokeStyle=color;c.lineCap='round';c.lineWidth=sw
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.restore()
 }
 function subject(k,x,y,size,angle,opacity,yaw=0,pitch=0,run=0){
    const o=frames[k]
    if(!o||opacity<.001||size<.1)return
    c.save();c.globalAlpha*=sat(opacity);c.translate(x+px*size*.037,y+py*size*.026);c.rotate(angle)
    const ph=aspect(o)*size
    if(!view.gpu?.draw(c,k,o,size,t,yaw+px*.09,pitch+py*.056,run,dpr))c.drawImage(o,-size*.5,-ph*.5,size,ph)
    if(k==='jet'){
      for(let [x,y] of [[.049,.377],[.927,.275],[.654,.70]]){
        const v=x===.049?'#76ffb6':x===.927?'#d3edff':'#ff412c'
        light(size*(x-.5),ph*(y-.5),size*.046,v,.25+.74*max(0,cos(t*8))**18)
      }
    }
    c.restore()
 }
 function particles(kind,count,colour){
    for(let i=1;i<=count;i++){
      const flake=kind==='snow',petal=kind==='petals',k=i*11
      const age=frac(t*(flake?.095:.125)+r(k)),travel=frac(t*(flake?.057:.086)+r(k+1))
      const mag=.64/(1.02-.84*travel)
      const x=500+mag*((r(k+2)-.5)*1900+px*55+(flake||petal?65:17)*sin(t*.76+i+age*4))
      const y=h/2+mag*((flake||petal?age-.5:.5-age)*h*1.88+py*40)
      if(x<-55||x>1055||y<-50||y>h+50)continue
      const size=(.55+2.4*r(k+5))*mag*(petal?4.4:1)
      const opacity=sin(age*PI)*sin(travel*PI)**.54
      if((flake&&mag>1.9)||i%8===2)light(x,y,size*(flake?3:3.8),colour,opacity*(flake?.56:.45))
      else{
       c.save();c.globalAlpha*=opacity*(.35+.6*r(i));c.fillStyle=colour;c.beginPath()
       c.ellipse(x,y,size,petal?size*(.21+.49*Math.abs(sin(i+t))):size*.96,i+t,0,tau);c.fill();c.restore()
      }
    }
 }
 function dash(col,n,speed=1,y=.5){
    for(let i=1;i<=n;i++){
      const age=frac(r(i*17)+speed*(.4+.27*r(i))),q=.047/(1.1-age)
      const vx=(i%2?-1:1)*(1550+1850*r(i*4)),vy=(r(i*4+1)-.5)*2.26*h
      const X=500+vx*q,Y=y*h+vy*q,ratio=.88-.28*age
      line(X,Y,500+ratio*vx*q,h*y+ratio*vy*q,col,.65+q*4,.56*sin(PI*age))
    }
 }
 const margin=key==='winter'?.11:.048
 const zoom=1.015+margin*push+.011*lens
 const sw=max(1000,h/aspect(stage))*zoom,sh=sw*aspect(stage)
 const focalX=key==='beauty'?.65:key==='winter'?.62:key==='fitness'?.68:.5
 const focalY=key==='food'?.65:key==='concert'?.42:key==='travel'?.49:.5
 const left=(1000-sw)*(focalX+.024*sin(t*.74)+.024*px)
 const top=(h-sh)*(focalY+.017*cos(t*.68)+.022*py)
 if(key==='pizza')pie(c,frames,t,1000,h,px,py)
 else if(key==='auto')drive(c,frames,t,1000,h,px,py)
 else if(key==='estate')property(c,frames,t,1000,h,px,py)
 else if(key==='cloud'||key==='tools'||key==='safety')systems(c,stage,key,t,1000,h,px,py)
 else c.drawImage(stage,left,top,sw,sh)
 const obj=min(970,h*1.45)
 if(key==='food'){
   const p=s(t,.02,2.65),b=s(t,1.20,3.94)
   const size=obj*(.36+.35*p+.06*push),x=555+59*p,y=h*(.55-.13*p)+size*.057
   shadow(x,y+size*.32,size*.59,p)
   subject('latte',x,y,size,.043-.05*p,s(t,0,1.4),-.17+.23*p)
   for(let i=0;i<12;i++){
      const a=frac(t*.33+i*.357)
      light(x+px*22+size*((r(i)-.5)*.26-.07+.044*sin(7*a+t+i)),y-size*(.2+a*.42),size*(.045+.13*a),'#fff1d8',.098*sin(a*PI),1.48)
   }
   const pastry=obj*(.19+.37*b+.06*push),x2=464-b*132,y2=h*(.58+.044*b)-sin(b*PI)*obj*.17
   shadow(x2,y2+pastry*.235, pastry*.54,b)
   subject('croissant',x2,y2,pastry,-.27+.49*b,b,.21-.27*b,.08*cos(t))
   for(let j=1;j<93;j++){
     const v=frac(t*.32+j*.8436)
     light(x2+(r(j)-.5)*pastry*.84+21*sin(j+v*6),y2-pastry*(.77-.7*v*v),1.3+4*r(j*7),'#fff4dd',sin(PI*v)*s(t,2.9,3.7)*(1-s(t,6,6.8)))
   }
   particles('gold',56,'#ffb05a')
 }
 if(key==='travel'){
    c.save();c.translate(left,top);c.scale(sw/1000,sh/1000);surf(c,stage,t);c.restore()
    const a=sat((t-1.16)/5.05),z=.106+.21/(1.113-a)
    const size=min(1230,h*1.92)*z,x=168+345*a+105*a**4+1870*a**15
    const y=h*(.525-.131*a-.53*a**11)
    shadow(x,h*.76,size*.59,.54*sin(PI*a))
    if(a<1)subject('jet',x,y,size,-.095+.188*sin(a*4.28),s(a,0,.105),.33*cos(a*3.31),.11*sin(a*6),a*17)
    if(a<1)light(x+size*.41,y-size*.116,19+size*.052,'#ffecaa',.6*s(a,.21,.48))
 }
 if(key==='retail'||key==='fitness'){
    const shoe=key==='retail',p=s(t,0,3),bounce=sin(PI*p)
    const size=obj*(.33+.41*p+.075*sin(t*1.31)+.07*push)*(h<700?.875:1)
    const y=h*(.557-.067*p)-obj*.095*bounce+(shoe?.04*h*sin(t*1.3):.106*h*cos(t*2.08))
    const col=shoe?'#c39afe':'#a3edff'
    shadow(498,h*.782,obj*.43,.76)
    light(500,h*.78,obj*.52,col,.52,.042)
    if(!shoe)dash('#a6eaff',44,t*.58)
    subject(shoe?'shoe':'weight',500,y,size,shoe?.3*sin(.94*t+.4):-.36+.48*sin(t*1.26),s(t,0,.74),.26*cos(t*1.13),.16*sin(t*1.03))
    particles('dust',114,col)
 }
 if(key==='concert'){
    c.save();c.globalCompositeOperation='lighter'
    for(let j=0;j<9;j++){
      const x=120+j*95,y=h*.63,dx=490*sin(.65*t+j*2.256)
      const g=c.createLinearGradient(x,y,x+dx,0)
      g.addColorStop(0,'#efffffad');g.addColorStop(.28,j%2?'#bb66fb54':'#6bdbff4f');g.addColorStop(1,'#e2ffff00')
      c.fillStyle=g;c.beginPath();c.moveTo(x-4,y);c.lineTo(x+dx-98,0);c.lineTo(x+dx+98,0);c.lineTo(x+4,y);c.fill()
      light(x,y,58,'#ec82ff',.52+.35*sin(j+t*4))
    }
    c.restore();particles('petals',117,'#ffc8fb')
 }
 if(key==='winter'){
    particles('snow',1170,'#e0f8ff')
    for(let j=0;j<4;j++)light(left+sw*(.58+.08*j),top+sh*.427,42,'#ffb97b',.18+.12*cos(t+j))
 }
 if(key==='beauty')particles('petals',196,'#ffcca4')
 if(key==='services'||key==='consult'){
    particles('dust',143,'#ffdf9c')
    for(let j=0;j<4;j++){
       const y=h*(.62-j*.104),x=526+j*85
       light(x,y,210,'#ffd182',.27*s(t,.42+j*.46,2+j*.46),.09)
       if(key==='consult')line(x,y,x,y+h*(.17+j*.104), '#ffda8a',13,.43*s(t,j*.54,2+j*.54))
    }
 }
 const shade=c.createLinearGradient(0,0,0,h)
 shade.addColorStop(0,'#02040b70');shade.addColorStop(.22,'#01051400');shade.addColorStop(.67,'#01061800');shade.addColorStop(1,'#02040d9c')
 c.fillStyle=shade;c.fillRect(0,0,w,h)
 c.restore()
}

