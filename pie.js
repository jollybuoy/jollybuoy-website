// The surface, scattering cheese and toppings use the same pinhole camera.
// The photo atlas stays in its own UV space. Only the receiving pan changes
// inclination, with the camera pushing closer as the food finishes baking.
const {PI,abs,min,max,sin,cos,sqrt,exp,floor}=Math
const tau=2*PI, loop=8.6
const clamp=x=>max(0,min(1,x)),lin=(a,b,q)=>a+(b-a)*q
const ease=(x,a,b)=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f)}
const frac=x=>x-floor(x)
const rnd=Float32Array.from({length:4096},(_,j)=>frac(sin(137.288*j+.523)*1381.211))
const r=k=>rnd[k&4095]
const size=p=>p?.naturalWidth||p?.width||0, tall=p=>p?.naturalHeight||p?.height||0
function cover(c,img,w,h,s,ax,ay){
  const k=max(w/size(img),h/tall(img))*s
  const a=size(img)*k,b=tall(img)*k
  c.drawImage(img,clamp(ax)*(w-a),clamp(ay)*(h-b),a,b)
}
function haze(c,x,y,rx,ry,color,alpha,hot=false){
  if(alpha<=.001||rx<.1||ry<.1)return
  c.save(); c.translate(x,y);c.scale(rx,ry)
  if(hot)c.globalCompositeOperation='lighter'
  const fade=c.createRadialGradient(0,0,0,0,0,1)
  fade.addColorStop(0,color);fade.addColorStop(.41,color+'85');fade.addColorStop(1,color+'00')
  c.fillStyle=fade;c.globalAlpha*=clamp(alpha);c.fillRect(-1,-1,2,2)
  c.restore()
}
function atlas(c,img,index,x,y,w,h) {
  const a=size(img)/2,b=tall(img)/2
  c.drawImage(img,a*(index%2)+1,b*floor(index/2)+1,a-2,b-2,x,y,w,h)
}

function camera(t,w,h,px,py){
  const portrait=ease(h/w,.5,1.65)
  const rise=ease(t,.02,.68), fly=ease(t,1,4.95)
  const R=min(w*.45,h*.782)*(1-.115*(1-rise)+.055*fly+.19*ease(t,4.54,5.15))
  const y=h*(.531+.06*portrait+.068*(1-rise)-.022*fly)+py*R*.034
  const x=w*(.532-.033*portrait)+px*R*.038
  const e=lin(.466,.69,portrait)+.09*cos(t*.86-.65)-.034*py
  const v=sqrt(1-e*e)
  // Focal distance is measured in radii. World y increases towards us.
  function eye(X,Y,Z=0){
    const scale=R/(1-(v*Y+e*Z)*.194)
    return [scale*X,(e*Y-v*Z)*scale,scale]
  }
  return {eye,e,v,x,y,R,roll:(.023*sin(.94*t-1.5)+px*.025)}
}
function disc(c,cam,texture,index,layer=0){
  // Project continuous chord strips at their local perspective scale.
  // Adjacent samples overlap by a subpixel to keep the crust watertight.
  const {eye,R}=cam,a=size(texture)/2,b=tall(texture)/2
  const u=(index%2)*a+1,v=floor(index/2)*b+1
  const count=layer?89:164
  let prev=eye(0,-1,layer)[1]
  for(let i=0;i<count;i++){
    const p=i/count,q=(i+1)/count
    const next=eye(0,2*q-1,layer)[1],dx=eye(0,p+q-1,layer)[2]
    c.drawImage(texture,u,v+(b-2)*p,a-2,(b-2)/count,-dx,prev-.51,2*dx,next-prev+1.02)
    prev=next
  }
}
function spiral(c,cam,q){
  const n=145
  c.beginPath()
  for(let j=0;j<=n;j++) {
    const angle=tau*j/n,turns=q*4.1-.3
    const sweep=frac(turns-j/n)
    const radial=clamp((turns-sweep+.25+ease(sweep,.61,1))/2.87)
    const radius=.89*radial*(1+.017*cos(9*angle)+.009*sin(17*angle))
    const [x,y]=cam.eye(cos(angle)*radius,sin(angle)*radius)
    if(!j)c.moveTo(x,y)
    else c.lineTo(x,y)
  }
  c.closePath();c.clip()
}
function cheese(c,cam,t) {
  c.beginPath()
  for(let i=0;i<74;i++) {
    const k=i*15,angle=i*2.39996,radius=.74*sqrt(i/74)
    const [x,y,s]=cam.eye(radius*cos(angle),radius*sin(angle))
    const start=1.02+.52*radius+.24*r(k)
    const a=.29*ease(t,start,start+.25)*s
    if(a<.01)continue
    c.moveTo(x+a,y)
    c.ellipse(x,y,a,a*cam.e,0,0,tau)
  }
  c.clip()
}
function scatter(c,cam,t,alpha) {
  if(t<.56||t>2.12)return
  for(let i=0;i<135;i++) {
    const k=i*19,a=i*2.39996,radius=.74*sqrt(i/135)
    const start=1.13+.52*radius+.25*r(k)
    const q=(start-t)/(.46+.09*r(k+1))
    if(q<-.14||q>1.1)continue
    const [x,y,s]=cam.eye(radius*cos(a)+q*.21*sin(13*a),radius*sin(a)+q*.13,1.55*max(0,2*q-q*q))
    c.save();c.translate(x,y);c.rotate(a+q*4.11)
    const l=s*(.023+.048*r(k+2)),th=s*(.012+.012*r(k+3))
    c.globalAlpha=alpha*ease(q,-.14,.08)*(1-ease(q,.84,1.1))
    c.fillStyle=i%3===0?'#ffdd9a':i%3===1?'#fffbe8':'#ffecbd'
    c.beginPath();c.moveTo(-l*.49,-th*.37);c.lineTo(l*.4,-th*.57);c.lineTo(l*.48,th*.22);c.lineTo(-l*.56,th*.44);c.fill()
    c.restore()
  }
}

// Landings are authored in world coordinates to keep the final surface
// composed, with a different toss, contact time and tilt on every piece.
const recipe=[
 [0,-.36,-.52,1.87,.295],[0,.27,-.58,2.02,.284],[0,.64,-.22,2.13,.28],
 [0,-.61,-.13,2.19,.281],[0,.03,-.16,2.25,.286],[0,-.34,.12,2.34,.285],
 [0,.38,.09,2.49,.309],[0,-.54,.41,2.56,.28],[0,.57,.39,2.62,.27],
 [0,.16,.62,2.78,.29],[0,-.23,.65,2.86,.29],[0,.02,.24,2.99,.273],
 [2,-.05,-.53,2.67,.261],[2,.4,-.29,2.76,.281],[2,-.33,.41,2.91,.26],[2,.28,.36,3.18,.251],
 [3,-.34,-.17,2.48,.131],[3,.06,-.67,2.82,.125],[3,.28,-.13,3.14,.14],[3,-.68,.1,3.26,.142],
 [3,-.111,.54,2.95,.125],[3,.66,-.046,3.38,.146],[3,.42,.59,3.49,.126],[3,-.07,.045,3.55,.143],
 [1,-.55,-.39,3.79,.295],[1,.33,.22,3.94,.263],[1,.53,-.49,4.08,.245],
 [1,-.19,.34,4.19,.267],[1,.09,-.239,4.31,.22]
]
function toss(camera,t){
  const things=[]
  for(let i=0;i<recipe.length;i++){
    const [type,u,v,land,d]=recipe[i],k=i*28
    const leaf=type===1
    const duration=(leaf?1.15:.77)+.22*r(k)
    const q=(land-t)/duration
    if(q>=1)continue
    const p=max(0,q),settled=max(0,t-land)
    const height=.009+min(1,type)*.009+(leaf?.012:0)
    const bounce=.057*abs(sin(33*settled))*exp(-12*settled)
    const z=height+bounce+1.99*(2*p-p*p)
    const x=u+(r(k+1)-.5)*p*1.53+(leaf?.24:.046)*sin(p*8+p*i)*p
    const y=v+p*(.5+1.03*r(k+2))
    const [X,Y,S]=camera.eye(x,y,z)
    const [sx,sy,ss]=camera.eye(x+.05*z+.002,y+.112*z+.009,0)
    const angle=tau*r(k+3)+q*(q>0?4*(r(k+4)-.5):0)
    const twist=p*(4.1+3*r(k+5))*(i%2?1:-1)
    const pitch=min(1,camera.e*S/camera.R+(leaf?.13:.023)+.017*cos(k))
    const W=d*S*(.92+.12*r(k+8)+.11*p),H=W*max(.14,abs(cos(Math.acos(pitch)+twist)))*(1+.05*sin(k))
    const roll=.73*sin(p*7+r(k+6)*tau)*ease(p,0,.19)+(leaf?.172:.059)*cos(i*13.1)
    things.push({type,X,Y,sx,sy,ss,W,H,d,z,y,roll,angle,shear:camera.v*x*.194*(1-ease(p,0,.19)),a:1-ease(p,.73,1)})
  }
  return things.sort((a,b)=>a.z-b.z||a.y-b.y)
}
function toppings(c,cam,img,t,choice=3){
  const list=toss(cam,t).filter(p=>choice===3||[ [0],[1,3],[2] ][choice].includes(p.type))
  for(const part of list){
    const {sx,sy,d,ss,z,a}=part
    if(z<.48) {
      haze(c,sx-.011*ss,sy+.019*ss,ss*(d*.74+.28*z),ss*(d*.78+.28*z)*cam.e,'#511807',.78*a*(1-ease(z,.06,.48)))
      if(z<.1)haze(c,sx,sy+.004*ss,d*ss*.594,d*ss*.671*cam.e,'#240900',.97*a*(1-ease(z,.045,.1)))
    }
  }
  for(const p of list){
    const {X,Y,W,H,roll,angle,a,type}=p
    c.save();c.translate(X,Y);c.rotate(roll);c.transform(W,0,W*p.shear,H,0,0);c.rotate(angle)
    c.globalAlpha*=a
    if(p.z<.13) {
      c.save()
      c.globalAlpha*=.77
      c.translate(sin(angle)*.037,cos(angle)*.037)
      atlas(c,img,type,-.5,-.5,1,1)
      c.restore()
    }
    atlas(c,img,type,-.5,-.5,1,1)
    if(p.z<.14) {
      c.rotate(-angle)
      haze(c,0,.37,.69,.28,'#57170a',type===0?.31:.18)
      haze(c,-.16,-.21,.35,.21,'#fff1a8',type===0?.14:.048,true)
    }
    c.restore()
  }
}

function build(c,f,t,w,h,px,py){
  const a=c.globalAlpha,cam=camera(t,w,h,px,py)
  const {eye,R,x,y,e,roll}=cam
  if(size(f.fire)&&tall(f.fire)){
    cover(c,f.fire,w,h,1.078+.035*sin(t*.67),.5+.09*px,.25+py*.014)
    const heat=.12+.08*sin(t*11)+.049*sin(t*17)
    haze(c,.77*w,.18*h,.34*w,.21*h,'#f85813',heat,true)
  }
  if(!size(f.pizza)||!tall(f.pizza))return
  c.save();c.translate(x,y);c.rotate(roll)
  const hot=ease(t,3.31,4.12),bake=ease(t,3.58,4.07)
  haze(c,0,R*(.19+e*.18),R*1.42,R*e*1.39,'#070200',.98)
  haze(c,0,R*(.11+e*.15),1.22*R,R*e*1.32,'#0a0300',1)

  // Project the side wall of the crust, retaining its uneven silhouette.
  const lower=bake>.5?3:0
  c.save()
  for(const z of [-.065,-.033])disc(c,cam,f.pizza,lower,z)
  const g=c.createLinearGradient(0,R*e*.2,0,R*(e*1.19+.071))
  g.addColorStop(0,'#39190423');g.addColorStop(.64,'#32140270');g.addColorStop(1,'#100400bf')
  const bottom=eye(0,1,-.049)[1],top=eye(0,-1,-.05)[1]
  c.fillStyle=g;c.beginPath();c.ellipse(0,(bottom+top)*.5,R*.978,(bottom-top)*.497,0,0,tau);c.fill()
  c.restore()
  const sauce=ease(t,.19,1.31)
  if(t<1.31)disc(c,cam,f.pizza,0)
  if(sauce>0&&t<2.03){
    c.save();if(sauce<1)spiral(c,cam,sauce)
    disc(c,cam,f.pizza,1);c.restore()
  }
  if(t>1&&bake<1){
    c.save();if(t<2.03)cheese(c,cam,t)
    disc(c,cam,f.pizza,2);c.restore()
  }
  if(bake>0){c.save();c.globalAlpha*=bake;disc(c,cam,f.pizza,3);c.restore()}
  scatter(c,cam,t,a)
  if(size(f.toppings)&&tall(f.toppings))toppings(c,cam,f.toppings,t,f.selection)
  haze(c,0,-R*.37,R*1.1,R*.67,'#ff7610',.18*hot,true)
  c.restore()
}
function steam(c,t,w,h,X,Y,strength) {
  if(strength<.001)return
  const ax=min(w,h)
  for(let i=0;i<24;i++){
    const k=i*9,p=frac(t*(.28+.18*r(k))+r(k+1))
    const x=X+(r(k+2)-.5)*ax*.53+sin(6*p+t*.61+r(k+3)*6)*ax*.036
    const y=Y-ax*p*(.13+.36*r(k+4))
    const radius=ax*(.016+.053*r(k+5))*(1+p*1.36)
    haze(c,x,y,radius,radius*1.34,'#ffe5bd',strength*sin(PI*p)*.116,true)
  }
}
function ash(c,t,w,h,intensity){
  const L=min(w,h)
  for(let i=0;i<72;i++){
    const k=i*9,q=frac(t*(1+i%4)/loop+r(k+1))
    const x=w*(r(k+2)+.042*sin(q*5+tau*r(k+3))+.06*q)
    const y=(1-q)*h
    const z=.36+r(k+4)**3*2.41
    const rad=L*.00149*z
    const light=clamp((.41+.52*r(k+5))*sin(PI*q))*(.44+.56*cos(13*q+k)**2)*intensity
    if(light<.016)continue
    if(i%4===0)haze(c,x,y,rad*6,rad*6,'#fe5111',light*.54,true)
    c.save();c.globalAlpha*=clamp(light)
    c.fillStyle=i%4===0?'#fff3aa':'#ff952e'
    c.beginPath();c.ellipse(x,y,rad,rad*(2+1.84*r(k+6)),.42+.46*cos(k+6*q),0,tau);c.fill();c.restore()
  }
}
function flare(c,t,w,h){
  const u=(t-4.52)/.99
  if(u<=0||u>1)return
  const energy=sin(PI*u)**2, S=min(w,h)
  haze(c,w*.47,h*(1.05-u),w*.85,h*.91,'#ff8027',energy*.89,true)
  for(let i=0;i<23;i++){
    const k=i*13,p=clamp(u*1.5-.42*r(k))
    const x=w*(i/22+.058*sin(9*p+k)+.041*p)
    const y=h*(1.22-1.6*p)
    const a=energy*(.78+.22*sin(p*10+k))
    const R=S*(.085+.13*r(k+1))
    haze(c,x,y,R,R*2.31,'#ff4c07',a*.73,true)
    haze(c,x,y+.47*R,R*.68,R*1.43,'#ffd677',a*.65,true)
  }
}
function serve(c,img,t,w,h,px,py){
  const dolly=ease(t,4.68,7.96)
  const deep=ease(h/w,.63,1.39)
  // The camera tracks the point of the slice from the melted cheese to
  // the crust. The depth of field comes from the original macro shot.
  const k=1.04+.13*dolly
  cover(c,img,w,h,k,.41-.035*dolly+px*.037,.31+.165*dolly+.021*py)
  steam(c,t,w,h,w*(.35+.05*deep),h*(.26+.07*deep),1)
  haze(c,w*.79,h*.17,.37*w,.25*h,'#ff6615',.047+.031*sin(15*t),true)
}

export function pie(c,frames,t,w,h,px=0,py=0){
  t=((t%loop)+loop)%loop
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
  c.fillStyle='#170803';c.fillRect(0,0,w,h)
  const hero=size(frames.feast)&&tall(frames.feast)?ease(t,4.82,5.18)*(1-ease(t,8,8.59)):0
  // Cross the loop seam on an identical camera and furnace exposure.
  const base=t>8?0:t
  if(hero<1)build(c,frames,base,w,h,px,py)
  if(hero>0){c.save();c.globalAlpha*=hero;serve(c,frames.feast,t,w,h,px,py);c.restore()}
  if(t<5.18)steam(c,t,w,h,w*.52,h*.47,ease(t,3.4,4.12)*(1-hero))
  flare(c,t,w,h)
  const vignette=c.createLinearGradient(0,h*.63,0,h)
  vignette.addColorStop(0,'#0a010000');vignette.addColorStop(1,'#0a020495')
  c.fillStyle=vignette;c.fillRect(0,h*.63,w,h*.37)
  haze(c,0,h,w*.52,h*.39,'#120703',.53)
  ash(c,t,w,h,.59+.67*exp(-((t-5)**2)/.28))
  c.restore()
}
