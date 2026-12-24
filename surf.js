const {floor, sin, cos, abs, min, max, exp, sqrt, PI} = Math
const tau = PI * 2
const fract = a => a - floor(a)
const seed = Float32Array.from({length:8192},(_,k)=>fract(sin(19.271*k+72.537)*6923.5912))
const rand = k => seed[k&8191]
const sat = x => max(0,min(x,1))
const hermite = x => x*x*(3-2*x)
const smooth = x => hermite(sat(x))
const gauss = a => exp(-a*a)
const lerp = (a,b,t) => a + (b-a)*t
const value = (x,y,mx,my) => rand((x&mx)+((y&my)*631))
function noise(x,y,mx=255,my=511) {
  const i=floor(x), j=floor(y)
  const a=hermite(x-i), b=hermite(y-j)
  return lerp(lerp(value(i,j,mx,my),value(i+1,j,mx,my),a),
              lerp(value(i,j+1,mx,my),value(i+1,j+1,mx,my),a), b) - .5
}

// One tile of churning water shared by both streams. Stagger the three
// octaves' speeds at render time to break the periodicity of the flow.
function* makeTile() {
  const body=new Float32Array(256*512), ripple=new Float32Array(body.length)
  const curl=new Float32Array(body.length), grit=new Float32Array(body.length)
  for(let j=0,k=0;j<512;j++){
    if(j%16===0)yield
    for(let i=0;i<256;i++,k++) {
      const swirl = noise(i/32,j/64,7,7)*17 + noise(i/8,j/16,31,31)*4
      const x = i + swirl
      body[k] = noise(x/16,j/64,15,7)*.65+noise(x/8,j/32,31,15)*.35
      ripple[k] = noise(x*.5,j/16,127,31)*.48 + noise(x/4,j/32,63,15)*.52
      curl[k] = noise(i/8,j/32,31,15)*9+noise(i/16,j/16,15,31)*5
      grit[k] = noise(i,j*.5,255,255)*.69+noise(i/2,j/4,127,127)*.31
    }
  }
  return {body,ripple,curl,grit}
}
function plane(w,h) {
  let canvas,ctx
  if(typeof OffscreenCanvas!=='undefined')try{
    canvas=new OffscreenCanvas(w,h)
    ctx=canvas.getContext('2d')
  }catch{}
  if(!ctx){
    canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    ctx=canvas.getContext('2d')
  }
  return {canvas,ctx,data:ctx.createImageData(w,h)}
}
// A stationary map stores signed distances from the actual banks. Motion
// follows a projected gravitational field, so water repeatedly falls through
// the same volume without moving the cliff face or bending the landscape.
function* stream(tile,fall) {
  const {left,top,w,h}=fall
  const out=plane(w,h)
  const pixels=out.data.data
  const uv=new Float32Array(w*h*6)
  let n=0
  for(let j=0;j<h;j++) {
    if(j%24===0)yield
    const z=j/h
    const [mid,width]=trace(fall.bank,j+top)
    for(let i=0;i<w;i++) {
      const x=left+i,y=top+j
      const q=(x-mid)/width
      if(abs(q)>1.35)continue
      const u=126+86*q+5*noise(x/19,y/35)+1.9*noise(x/8,y/7)
      const v=137*(sqrt(1+j/32)-1)+9*noise(x/19,y/32)
      const edge=(.86-abs(q))*4.84
      const a=smooth((j-1)/(h*.06))*smooth((h-j)/(h*.16))*smooth((1.28-abs(q))/.28)
      if(a<.001)continue
      const light=.35+.44*gauss((q+.06)/.28)+.19*gauss((q+.72)/.15)+.11*z
      uv[n++]=(j*w+i)*4;uv[n++]=u;uv[n++]=v;uv[n++]=a;uv[n++]=light;uv[n++]=edge
    }
  }
  const {body,ripple,curl,grit}=tile
  return (c,t) => {
    const f=4096+t*fall.speed,m=f*.786,s=f*1.18
    for(let k=0;k<n;k+=6) {
      const base=uv[k],u=uv[k+1],v=uv[k+2],a=uv[k+3]
      const light=uv[k+4],edge=uv[k+5]
      const macro=(((v-m)&511)<<8)+(u&255)
      const x=u+curl[macro]*1.36
      const broad=body[macro],ridge=ripple[(((v-f)&511)<<8)+(x&255)]
      const fleck=grit[(((v-s)&511)<<8)+((x+broad*6)&255)]
      const bound=sat(edge+.52+broad*2.62+ridge*1.9+fleck*1.8)
      if(bound<=0){pixels[base+3]=0;continue}
      const shine=sat((ridge+.31*broad+fleck*.33-.245)*6)
      const T=light+.89*broad+.61*ridge+.28*fleck+shine*.22-.062
      pixels[base]=53+224*T+max(0,126-u)*.61
      pixels[base+1]=103+175*T
      pixels[base+2]=124+142*T-max(0,126-u)*.21
      pixels[base+3]=255*fall.opacity*a*bound
    }
    out.ctx.putImageData(out.data,0,0)
    c.drawImage(out.canvas,left,top,w,h)
  }
}

function trace(bank,y){
  let i=1
  while(i<bank.length-1&&y>bank[i][0])i++
  const [a,l,r]=bank[i-1], [b,u,v]=bank[i]
  return [lerp(l,u,sat((y-a)/(b-a))),lerp(r,v,sat((y-a)/(b-a)))]
}

// Prime the fixed projections between frames when idle time is available.
function* prepare(){
  const tile=yield* makeTile(),list=[]
  for(const fall of falls)list.push(yield* stream(tile,fall))
  list.push(yield* reflections(tile))
  return list
}
const building=prepare()
let passes,queued=false
function scheduleWater(){
  if(queued||passes!==undefined||typeof window==='undefined')return
  if(typeof document!=='undefined'&&document.hidden)return
  if(window.requestIdleCallback){
    queued=true;window.requestIdleCallback(prime,{timeout:110})
  }else if(window.setTimeout){
    // Safari has no idle callback on some devices. Yield to the next paint.
    queued=true;window.setTimeout(prime,16)
  }
}
function prime(deadline) {
  queued=false
  if(passes!==undefined)return
  try {
    const end=Date.now()+4
    do{
      const result=building.next()
      if(result.done){passes=result.value;return}
    }while(typeof window==='undefined'||(Date.now()<end&&(!deadline||deadline.timeRemaining()>4)))
    scheduleWater()
  }catch{passes=null}
}
function water(c,t) {
  if(passes===undefined){
    if(typeof window==='undefined')prime()
    else scheduleWater()
  }
  if(passes)for(const pass of passes)pass(c,t)
}


// Each crest advances in physical depth before perspective projection. Near
// reflections stretch and sweep past the camera faster than distant ones.
function lagoon(c,t,alpha) {
  for(let i=0;i<435;i++){
    const k=i*13
    const p=fract(rand(k)+t*(.109+.069*rand(k+1)))
    const z=p/(4-3*p),y=pool+(1000-pool)*z
    const [left,right]=trace(cove,y)
    const sun=i%5===1
    const wave=t*(2.1+3*rand(k+3))+tau*rand(k+4)
    const x=(sun?impact+(rand(k+2)-.5)*(152+245*z):lerp(left,right,rand(k+2)))+7*sin(wave)
    const l=min((6+32*rand(k+5))*(.27+z),x-left,right-x)
    if(l<1)continue
    const spark=(.5+.5*cos(wave))**4, h=(.48+z)*(.78+1.09*spark)
    const bend=3.1*h*sin(wave*.57)
    c.globalAlpha=alpha*min(1,p*8,(1-p)*16)*(.13+spark*(sun ? .76 : .48))
    c.fillStyle=(!sun&&i%3===1)?'#03516b':sun?'#fff9dd':'#f0ffff'
    c.beginPath()
    c.moveTo(x-l,y)
    c.bezierCurveTo(x-l*.28,y+bend-h,x+l*.18,y-bend-h,x+l,y)
    c.bezierCurveTo(x+l*.22,y-bend+h,x-l*.23,y+bend+h,x-l,y)
    for(let n=0;n<3;n++){
      const a=x+l*(rand(k+6+n)-.5)*1.6
      const b=y+(n===1?-2.4:1.9+n)*h
      const r=l*(.07+.23*rand(k+9+n))
      c.moveTo(a+r,b)
      c.ellipse(a,b,r,h*.52,-.07,0,tau)
    }
    c.fill()
  }
}

// Mist thrown toward the viewer. The nearest droplets move faster, grow
// rounder and lose focus as they pass the focal plane.
function foreground(c,t,alpha) {
  for(let i=0;i<117;i++) {
    const k=i*16
    const p=fract(rand(k)+t*(.55+.62*rand(k+1)))
    const f=p/(2.1-1.1*p)
    const x=impact+(rand(k+2)-.5)*(145+1000*f)
    const y=pool+f*(405+144*rand(k+3))-(80+711*rand(k+4))*p*(1-p)
    if(y>998||x<2||x>998)continue
    const r=(.32+.93*rand(k+5))*(1+f*f*5)
    const strength=min(1,p*7,(1-p)*5,smooth((1000-y)/44))
    const tilt=.28*(x-impact)/350
    c.globalAlpha=alpha*strength*(.25+.55*rand(k+6))
    if(r>2.3) {
      const lens=c.createRadialGradient(x,y,0,x,y,r*1.7)
      lens.addColorStop(0,'#7dddec13')
      lens.addColorStop(.42,'#d7ffff45')
      lens.addColorStop(.61,'#ffffff84')
      lens.addColorStop(1,'#d7ffff00')
      c.fillStyle=lens
      c.fillRect(x-r*1.7,y-r*1.7,3.4*r,3.4*r)
      c.fillStyle='#fffce0'
      c.beginPath()
      c.ellipse(x-r*.41,y-r*.57,r*.29,r*.17,-.39,0,tau)
    }else{
      c.fillStyle=i%4===2?'#9de7ff':'#ffffff'
      c.beginPath()
      c.ellipse(x,y,r,r*(1+.37*f),-tilt,0,tau)
    }
    c.fill()
  }
}
export function surf(c,photo,t,alpha=1) {
  const a=c.globalAlpha*sat(alpha)
  if(a<.001)return
  c.save()
  c.globalCompositeOperation='source-over'
  c.beginPath();c.rect(0,0,1000,1000);c.clip()
  c.globalAlpha=a
  water(c,t)
  lagoon(c,t,a)
  plunge(c,t,a)
  foreground(c,t,a)
  c.restore()
}

const falls=[{
  left:419,top:171,w:146,h:428,speed:177,opacity:.64,
  bank:[[171,498,32],[185,497,36],[225,494,39],[310,493,42],[406,490,47],[515,489,51],[599,488,66]]
}]
const impact=487,pool=597
const cove=[
  [597,173,651],[602,147,890],[610,98,1000],[639,111,1000],
  [644,0,1000],[782,0,1000],[833,141,930],[887,157,775],
  [913,266,756],[950,365,765],[1000,387,777]
]

function plunge(c,t,alpha) {
  // Wind carries turbulent mist out across the plunge pool. Every plume
  // grows and becomes more diffuse as it rises.
  for(let i=0;i<24;i++) {
    const k=i*11,p=fract(t*(.24+rand(k)*.26)+rand(k+1))
    const x=impact+(rand(k+2)-.5)*(125+p*224)+9*sin(.81*t+p)
    const y=pool-4-p*(51+95*rand(k+3))
    const r=(21+26*rand(k+4))*(1+p*.98)
    const vapor=c.createRadialGradient(x,y,0,x,y,r)
    vapor.addColorStop(0,x<impact?'#fff1d6':'#e6fcff')
    vapor.addColorStop(1,'#b4d7fe00')
    c.globalAlpha=alpha*.25*sin(PI*p)
    c.fillStyle=vapor
    c.fillRect(x-r,y-r,r*2,r*2)
  }
  c.fillStyle='#ebfbff'
  for(let i=0;i<156;i++){
    const k=i*12,p=fract(t*(.91+.76*rand(k))+rand(k+1))
    const side=i%2===0?-1:1
    const x=impact+side*(35*rand(k+2)+(25+93*rand(k+3))*p)
    const y=pool-4+rand(k+4)*11-(39+181*rand(k+5))*p*(1-p)
    const r=.29+1.05*rand(k+6)
    c.globalAlpha=alpha*(.28+.42*rand(k+7))*min(p*7,1,(1-p)*6)
    c.beginPath()
    c.ellipse(x,y,r,r*(1.21+p*.62),side*.4,0,tau)
    c.fill()
  }
}
if(typeof document!=='undefined'&&document.querySelector?.('[data-layer="falls"]')){
  scheduleWater()
}


// Reflect the moving white column in the water. The two families of
// crossing capillary waves disturb its reflection in the sunlight, leaving
// rocks and shores visible through an irregular translucent layer.
function* reflections(tile){
  const w=250,h=311
  const out=plane(w,h), pixels=out.data.data
  const mask=new Float32Array(w*h)
  const {body,grit,ripple,curl}=tile
  for(let j=0;j<h;j++){
    if(j%52===0)yield
    const z=j/h
    for(let i=0;i<w;i++){
      const x=i-w*.5
      mask[j*w+i]=smooth((1-abs(x)/125)*2.3)*smooth((1-z)*2.1)*smooth(j/13)
    }
  }
  return (c,t)=>{
    const drift=1024+t*66, wind=1024+t*23
    let k=0
    for(let j=0;j<h;j++){
      const z=j/h
      const s=(sqrt(1+j*.041)-1)*195
      const y1=(s-drift)&255, y2=(s-wind)&255
      const pitch=1/(.41+.97*z)
      const threshold=12+8*z
      for(let i=0;i<w;i++,k++){
        const x=i-125
        const a=(((x*pitch+wind)&511)<<8)+y1
        const b=(((x*pitch-wind)&511)<<8)+y2
        const wav=body[a]+.47*ripple[b]+.27*grit[b]
        const offset=wav*(28+z*55)+curl[b]*(1.1+z*1.2)
        const spec=smooth(.6+(threshold-abs(x+offset))*.091)
        const foam=sat((wav+.05)*2.7)
        pixels[k*4]=13+209*spec+43*foam
        pixels[k*4+1]=87+139*spec+45*foam
        pixels[k*4+2]=99+133*spec+37*foam
        pixels[k*4+3]=mask[k]*(86+55*abs(wav))
      }
    }
    out.ctx.putImageData(out.data,0,0)
    c.drawImage(out.canvas,impact-208,pool,416,403)
  }
}

