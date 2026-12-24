
 import {T,TAU,ink,navy,blue,cyan,cream,orange,gold,random,clamp,ease,step,pop,group,paint,mesh,box,ball,cyl,hoop,rod,slab,tile,pad,tick,grow,batch,sprinkle} from './kit.js'
 import {makeCafe} from './cafe.js'
 import {makeSkyline} from './skyline.js'
 import {makeCourier} from './courier.js'
const ice='!#5eefff',white='!#faf9e9'
function makePhone(root){
 const device=group(root),titanium=paint(0x99b5dc,.83),jet=paint(0x102442,.66)
 slab(device,titanium,0,-.313,0,10.77,.54,5.47,.77)
 slab(device,jet,0,-.337,0,10.817,.31,5.519,.79)
 slab(device,0x090e1a,0,-.078,0,10.75,.155,5.43,.753)
 slab(device,'!#397dff',0,-.027,0,10.456,.043,5.15,.63)
 slab(device,0x14326a,0,-.013,0,10.401,.029,5.097,.614)
 for(const x of [-4.19,4.19])box(device,0x091123,x,-.31,2.772,.048,.44,.053)
 for(const x of [-3.15,-2.12,2.95]){
  box(device,titanium,x,-.312,2.805,x>0?1.15:.83,.19,.13,.055)
  box(device,0x2c436d,x,-.316,2.872,x>0?1.04:.72,.083,.02,.01)
 }
 for(let i=0;i<12;i++)cyl(device,0x071222,5.435,-.31,Math.sign(i-5.5)*(.72+(i%6)*.16),.061,.04,.061,14).rotation.z=Math.PI/2
 box(device,ink,5.43,-.31,0,.061,.152,.91,.04)
 box(device,0x72849b,5.47,-.31,0,.015,.036,.68)
 box(device,white,0,.012,2.434,2.68,.02,.05,.009)
 box(device,0x050612,-4.984,.02,0,.243,.051,1.34,.024)
 cyl(device,0x365997,-4.984,.05,.43,.08,.015)
 cyl(device,0x0f1a4c,-4.984,.062,.43,.053,.014)
 const grid=group(root)
 for(let j=-4;j<=4;j++)box(grid,'!#2671c4',0,.01,j*.51,9.48,.006,.009)
 for(let j=-9;j<=9;j++)box(grid,'!#2671c4',j*.51,.01,0,.009,.006,4.03)
 batch(device);batch(grid)
 return {device,grid}
}
function tree(p,x,z,size=1){
 const a=group(p,x,0,z)
 cyl(a,0x824025,0,.55,0,.066,.95,.122,9)
 rod(a,0x683527,[0,.47,0],[.26,.94,.05],.042)
 ball(a,0x107961,-.13,1.1,.072,.37,.63,.34,10)
 ball(a,0x28b372,.18,1.09,.066,.298,.378,.31,10)
 ball(a,0x55c574,-.056,1.48,.04,.27,.34,.25,10)
 ball(a,0xb6e967,-.235,1.566,.118,.1,.13,.11,8)
 a.scale.setScalar(size)
}
function makePark(p){
 const a=group(p),cork=0xb26534
 slab(a,0x20ad79,1.74,.067,-.138,5.55,.1,1.78,.4)
 for(const x of [.1,.36,.62,.88,1.14,1.4])box(a,0xebb785,x,.135,-.147,.225,.066,1.75)
 for(const [x,z,k] of [[-4.36,-.5,.98],[-4.16,.48,.62],[-.52,-.48,.83],[1.76,-.6,.7],[3.77,-.47,1.25],[4.14,.13,.86],[3.1,-.41,.68]])tree(a,x,z,k)
 for(let i=0;i<15;i++)ball(a,i%2?0x8ad646:0x30b470,1.58+i*.191,.19,-.57,.177,.21+random()*.22,.198,8)
 const table=group(a,2.45,.08,.12)
 cyl(table,cream,0,.524,0,.477,.062)
 cyl(table,navy,0,.46,0,.05,.84)
 for(const x of [-.626,.626]){
   cyl(table,cork,x,.279,0,.168,.11)
   cyl(table,navy,x,.128,0,.062,.244)
 }
 for(let i=0;i<10;i++)mesh(table,new T.CylinderGeometry(.093,.76,.347,3,1,false,i*TAU/10,TAU/10),i%2?orange:cream,0,1.06,0)
 cyl(table,0x713922,0,.936,0,.024,.67)
 ball(table,cream,0,1.258,0,.052)
 for(let i=0;i<6;i++){
  const x=[-4.46,-3.75,-.51,.15,3.66,4.25][i]
  cyl(a,navy,x,.207,.823,.107,.27,.08)
  ball(a,i%2?0x24b796:0x89db77,x,.405,.823,.145,.198,.145,9)
 }
 for(const x of [-3.91,.214,4.45]){
  cyl(a,navy,x,.73,.981,.035,1.36,.055)
  cyl(a,navy,x,.14,.981,.096,.236)
  cyl(a,white,x,1.374,.981,.108,.24,.073,8)
  cyl(a,navy,x,1.543,.981,.041,.11,.163,8)
  ball(a,gold,x,1.599,.981,.035)
 }
 return batch(a)
}
function balloon(p){
 const a=group(p)
 const cols=[0xe85220,0xf65921,0xffecd0,0xfff4e4,0xff9b25,0xff7625]
 for(let i=0;i<18;i++){
  const angle=i*TAU/18
  const path=[[.112,-.69],[.28,-.49],[.55,-.24],[.696,.084],[.709,.312],[.628,.581],[.42,.79],[.15,.902],[0,.903]].map(v=>new T.Vector2(...v))
  mesh(a,new T.LatheGeometry(path,4,angle,TAU/18+.002),cols[i%6])
 }
 cyl(a,0x993718,0,-.629,0,.186,.15,.11)
 cyl(a,0x502018,0,-.735,0,.113,.05,.113)
 cyl(a,0xe69043,0,-1.01,0,.16,.19,.13,8)
 cyl(a,0x743941,0,-.926,0,.174,.042,.165,8)
 for(let i=0;i<4;i++){
  const x=Math.cos(i*TAU/4)*.14,z=Math.sin(i*TAU/4)*.14
  rod(a,0xcb7754,[x,-.95,z],[x,-.64,z],.013)
 }
 return batch(a)
}
function makeCity(root){
 const {grid}=makePhone(root)
 const floor=group(root)
 slab(floor,0x87b6d1,0,.017,-.585,9.73,.068,3.26,.31)
 slab(floor,0x203050,0,.046,1.733,9.71,.056,1.269,.286)
 box(floor,0xe7f8ff,0,.09,1.133,9.156,.013,.04)
 box(floor,0xe7f8ff,0,.09,2.31,9.156,.013,.04)
 for(let i=-8;i<=8;i++)if(i!==3)box(floor,0xffc64d,i*.529,.084,1.782,.28,.014,.056)
 for(let i=0;i<6;i++)box(floor,0xe7f5ff,1.526,.09,1.265+.188*i,.465,.011,.098)
 for(let i=-9;i<=9;i++)box(floor,i%2?0xdff4ff:navy,i*.488,.088,1.04,.482,.1,.092)
 batch(floor)
 const towers=makeSkyline(T);root.add(towers)
 towers.position.y=.058
 const city=towers.children.map((b,i)=>{batch(b);return [b,.17+Math.abs(b.position.x)*.146+(i%3)*.091]})
 const cafe=makeCafe(T);root.add(cafe);cafe.position.set(-2.096,.062,.014)
 cafe.children.forEach(batch)
 const park=makePark(root),aerostat=balloon(root),scoot=makeCourier(T)
 root.add(scoot.group)
 const order=group(root)
 cyl(order,cream,0,.185,0,.174,.392,.132)
 cyl(order,orange,0,.184,0,.164,.201,.15)
 cyl(order,navy,0,.417,0,.189,.07,.201)
 cyl(order,navy,0,.465,0,.154,.048,.171)
 batch(order)
 const pin=group(root)
 pad(pin,0xf3452d,0,.17,0,.399,.148)
 const point=mesh(pin,new T.ConeGeometry(.292,.523,4),0xf3452d,0,-.175,0);point.rotation.z=Math.PI;point.scale.z=.245
 pad(pin,white,0,.17,.081,.191,.02);batch(pin)
 const ok=tick(root,3.56,2.16,1.678,1);batch(ok)
 const burst=sprinkle(root,32)
 const wisps=[]
 for(let i=0;i<5;i++)wisps.push(ball(root,'!#f8e4c3',0,0,0,.044,.065,.042,9))
 const track=group(root)
 for(let i=0;i<15;i++)box(track,ice,i*.316,.104,2.174,.202,.018,.034)
 batch(track);track.position.x=-1.39
 const sparks=[]
 for(let j=0;j<9;j++)sparks.push(ball(root,ice,0,0,0,.04,.04,.04,6))
 return {update(t){
  const fade=step(t,10.92,.985)
  grid.visible=t<2.2||t>10.9
  grow(floor,t,.04,.68,fade)
  for(const [b,d] of city)grow(b,t,d,1.09,fade,'y')
  const drop=step(t,10.59,.98)
  cafe.children.forEach((part,i)=>{
    const delay=.48+i*.203,sub=step(t,delay,.69)
    part.visible=sub>.005&&drop<.997
    part.scale.y=Math.max(.001,pop((t-delay)/.69)*(1-drop))
    part.position.y=(1-sub)*(.3+i*.125)
  })
  grow(park,t,1.36,.809,step(t,10.8,.83),'y')
  const b=grow(aerostat,t,1.52,1.08,step(t,10.17,1.45))
  aerostat.position.set(4.52-.096*t,2+b*(1.15+.175*t)+.1*Math.sin(t*1.69),-.58+.095*t)
  aerostat.rotation.y=.31*t;aerostat.rotation.z=.063*Math.cos(t*1.2)
  const arrive=step(t,2.45,1.43),ride=step(t,5.57,2.7),leave=step(t,10.01,1.04)
  const scooterScale=grow(scoot.group,t,2.37,.73,leave)
  const x=-4.15+2.441*arrive+5.039*ride+leave*.927
  const speed=(v,d)=>6*clamp(v)*(1-clamp(v))*d
  const vel=speed((t-2.45)/1.43,1.71)+speed((t-5.57)/2.7,1.866)
  scoot.group.position.set(x,.083,1.81+.106*Math.sin(ride*TAU))
  scoot.group.rotation.y=-.076*Math.sin(ride*TAU)
  scoot.animate(t,vel)
  const arc=step(t,4.02,1.48)
  grow(order,t,3.95,.53,step(t,5.187,.34))
  order.position.set(-2.13+.58*Math.sin(arc*Math.PI),1.84-.98*arc+1.18*Math.sin(arc*Math.PI),.93+.9*arc)
  order.rotation.z=.42*Math.sin(arc*TAU)
  grow(pin,t,4.43,.68,step(t,7.75,.47))
  pin.position.set(3.49,2.2+.114*Math.sin(t*4),1.755);pin.rotation.y=.38
  grow(ok,t,8.01,.55,step(t,10.12,.72));ok.rotation.y=.41;ok.position.y=2.22+.092*Math.cos(t*3.5)
  burst(t-8.03,3.4,2.02,1.629)
  track.visible=t>4.17&&t<8.86
  track.scale.x=Math.max(.001,step(t,4.17,1.31)*(1-step(t,8.27,.58)))
  wisps.forEach((w,i)=>{
    const f=((t*1.045+i*.2)%1),r=.105*Math.sin(f*Math.PI)
    w.visible=t>2.62&&t<10.72;w.position.set(-2.061+f*.39+.056*Math.sin(f*7),3.255+f*.746,.215)
    w.scale.set(r*.72,r,r*.69)
  })
  sparks.forEach((s,i)=>{
    const v=((t*1.7+i*.258)%1)
    s.visible=t>2.53&&t<10.5&&vel>.2&&v<.96
    s.position.set(x-.632-v*.574,.29+v*.33,1.79+.178*Math.sin(i))
    s.scale.setScalar(.054*(1-v))
  })
 }}
}
export {makeCity,makePhone}

