// Low chase camera. All road markings use inverse distance from the same
// vanishing point. The chase vehicle is moving away from the supercar.
const {sin,cos,PI,abs,min,max,exp,floor}=Math, TAU=2*PI, cycle=8.6
const sat=x=>min(1,max(0,x)),fract=x=>x-floor(x)
const s=(x,a,b)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
const rand=Float32Array.from({length:2048},(_,n)=>fract(5712.29*sin(n*54.983+915)))
const r=n=>rand[n&2047]
const width=im=>im?.naturalWidth||im?.width||0
const height=im=>im?.naturalHeight||im?.height||0

function glow(c,x,y,rx,ry,color,alpha,add=true,shear=0){
  if(alpha<.003||rx<=0||ry<=0)return
  c.save();c.translate(x,y);c.transform(rx,0,ry*shear,ry,0,0)
  c.globalAlpha*=sat(alpha)
  if(add)c.globalCompositeOperation='lighter'
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(.33,color+'88');g.addColorStop(1,color+'00')
  c.fillStyle=g;c.fillRect(-1,-1,2,2)
  c.restore()
}

// Form the highlights as projected rectangles with independently moving
// near and far endpoints. A lane dash shrinks as it recedes up the road.
function dash(c,u,d,b,width,color,a){
  if(a<=.002)return
  c.save()
  c.globalAlpha*=sat(a);c.fillStyle=color;c.beginPath()
  c.moveTo((u-width)*d,d);c.lineTo((u+width)*d,d)
  c.lineTo((u+width)*b,b);c.lineTo((u-width)*b,b);c.closePath()
  c.fill();c.restore()
}
function roadLights(c,t,V,H,w,h){
  c.save()
  c.translate(V,H)
  const span=h-H
  const race=16*t/cycle+.39*sin(t*TAU/cycle+1.36)
  // Dashes and cat's eyes, with a little exposure streak at speed.
  for(const [lane,start] of [[-1.16,.47],[-5.68,0]]){
    for(let i=0;i<9;i++){
      const a=i+fract(race+start)
      const d=138/(a+.037),b=138/(a+.334)
      const opacity=s(d,13,57)*(1-s(d,span*1.43,span*2.25))
      if(b>span||V+lane*b<0||V+lane*d>w)continue
      dash(c,lane,d,b,.041,'#fff2dc',opacity*.51)
      dash(c,lane,d,138/(a+.45),.056,'#ffdeab',opacity*.23)
      glow(c,lane*b,b,.081*b,.017*b,'#ffc177',opacity*.52)
    }
  }
  // Pools of warm light rush back towards the skyline. Bright road grit
  // takes the same path, with different exposure lengths at each depth.
  for(let j=0;j<189;j++){
    const k=j*7, phase=fract(r(k)+race*.25)
    const d=75/(phase+.028),b=75/(phase+.055)
    const u=-.034-r(k+1)*5.24
    if(d>span*1.18||u*b+V<0||u*d+V>w)continue
    const opacity=(.16+.67*r(k+3))*s(d,69,169)*(1-s(d,span,span*1.18))
    dash(c,u,d,b,.0011+.0029*r(k+2),j%3?'#e3eaff':'#0c0d24',opacity*(j%3?.36:.48))
  }
  c.globalCompositeOperation='lighter'
  for(let j=0;j<6;j++){
    const p=j+fract(race*.5)
    const d=133/(p+.102),x=-5.22*d
    if(x<-V-310)continue
    const b=133/(p+.37)
    const a=s(d,12,85)
    glow(c,x,d*1.26,d*.65,d*1.84,'#ff9324',.31*a,true,-.27)
    glow(c,x,d*.12,d*.53,d*.15,'#ff8315',.59*a)
    dash(c,-5.22/.12,d*.12,b*.12,.19,'#ffb237',a*.57)
  }
  c.restore()
}

// The brake disc and red caliper stay fixed to the chassis. Only the
// alloy and tyre rotate, in the foreshortened plane of each wheel.
function rim(c,x,y,rx,ry,theta,hub){
  c.save();c.translate(x,y);c.scale(rx,ry)
  c.beginPath();c.arc(0,0,1,0,TAU);c.clip()
  const metal=c.createRadialGradient(0,0,.04,0,0,1)
  for(const [t,col] of [[0,'#0b0a09'],[.33,'#26232a'],[.57,'#383539'],[.673,'#17171d'],[.7,'#07060a'],[.84,'#0b0b0e'],[.94,'#443d39'],[1,'#908885']])metal.addColorStop(t,col)
  c.fillStyle=metal;c.fillRect(-1,-1,2,2)
  for(let j=0;j<23;j++){
    const a=TAU*j/23+theta
    c.beginPath();c.arc(.55*cos(a),.55*sin(a),.018,0,TAU);c.fillStyle='#111017';c.fill()
  }
  c.beginPath();c.arc(.15,0,.51,-.94,.83);c.lineWidth=.214;c.lineCap='round';c.strokeStyle='#910e04';c.stroke()
  c.beginPath();c.arc(.14,0,.60,-.89,.6);c.lineWidth=.048;c.strokeStyle='#fb4017';c.stroke()
  const shine=c.createLinearGradient(-.55,-.82,.56,.85)
  for(const [a,color] of [[0,'#f4e6ce'],[.26,'#857f79'],[.56,'#655b5b'],[.76,'#b2bdc1'],[1,'#e1eff6']])shine.addColorStop(a,color)
  c.beginPath();c.arc(0,0,.948,-2.67,-.87);c.lineWidth=.027;c.strokeStyle='#d7b98f';c.stroke()
  c.beginPath();c.arc(0,0,.89,.33,2.58);c.lineWidth=.024;c.strokeStyle='#a3acba';c.stroke()
  c.translate(hub,0)
  c.lineCap='butt'
  for(let pass=0;pass<3;pass++){
    c.save()
    c.globalAlpha*=[.13,.21,.68][pass]
    for(let j=0;j<5;j++){
      const a=theta+j*TAU/5+pass*.154
      const x=cos(a),y=sin(a),len=.938-hub*x-.5*hub*hub*y*y
      c.beginPath();c.moveTo(x*.09,y*.09)
      c.quadraticCurveTo(.52*x+.082*y,.52*y-.082*x,x*len,y*len)
      c.lineWidth=pass===2?.149:.234;c.strokeStyle=shine;c.stroke()
      if(pass===2){
        c.lineWidth=.04;c.strokeStyle='#241e1a'
        c.beginPath();c.moveTo(.16*x-.029*y,.16*y+.029*x)
        c.lineTo(.85*len*x,.85*len*y);c.stroke()
      }
    }
    c.restore()
  }
  c.beginPath();c.arc(0,0,.162,0,TAU);c.fillStyle=shine;c.fill()
  c.beginPath();c.arc(0,0,.109,0,TAU);c.fillStyle='#352d29';c.fill()
  c.beginPath();c.arc(-.02,-.02,.066,0,TAU);c.fillStyle='#a48257';c.fill()
  for(let i=0;i<5;i++){
    const angle=TAU*i/5+theta
    c.beginPath();c.arc(.13*cos(angle),.13*sin(angle),.019,0,TAU);c.fillStyle='#1c1719';c.fill()
  }
  c.restore()
}

// Project the body and its wet-road return through the same contact points.
// The reflection is dimmer and compressed by the roughness of the asphalt.
function car(c,photo,x,y,size,t,opacity,near){
  if(opacity<.001||size<2||x+size*.5<-14)return
  c.save()
  c.globalAlpha*=sat(opacity)
  c.translate(x-size*.5,y-size/3);c.scale(size/1000,size/1000)
  const pass=fract(t*2.126), feel=.5+.5*cos(t*6.89)
  const bounce=(.84*sin(16*t)+.77*sin(26*t)+.56*cos(11*t))
  const scale=height(photo)/width(photo)*1000
  c.save();c.globalAlpha*=.105
  c.transform(.98,0,.51,-.49,-275,844)
  c.drawImage(photo,0,0,1000,scale)
  c.restore()
  glow(c,357,600,374,132,'#e17527',.32+.14*feel,true,-.54)
  glow(c,748,505,157,94,'#e73e13',.23,true,-1.02)
  glow(c,435,532,575,123,'#060508',.99,false,-.96)
  glow(c,303,568,452,51,'#030306',1,false)
  glow(c,755,482,161,122,'#06040a',.98,false,-1.77)
  glow(c,640,563,155,35,'#000105',1,false)
  glow(c,926,415,116,29,'#030409',.98,false)
  for(const [a,b] of [[57,555],[443,583]]){
    glow(c,a-107,b+59,107,146,'#bddfff',.34+.15*feel,true,-1.12)
    glow(c,a-190,b+124,28,120,'#b0dcff',.24,true,-1.13)
  }
  // Slight suspension travel and decreasing shutter time on the approach.
  c.save();c.translate(0,bounce)
  if(near>.046) {
    c.save();c.globalAlpha*=near*.21
    c.drawImage(photo,22*near,-5*near,1000,scale)
    c.restore()
  }
  c.drawImage(photo,0,0,1000,scale)
  if(size>95){
    const theta=-7.15*t-.306*t*t
    rim(c,666,436,51,100,theta,-.196)
    rim(c,952,313,22.5,76,theta+.47,-.23)
  }
  glow(c,253+331*pass,321-47*pass,133,68,'#ffbe76',.36*sin(pass*PI),true,-1.03)
  glow(c,540+249*pass,219-63*pass,80,49,'#cadcff',.17*sin(pass*PI),true,-.71)
  glow(c,741+158*pass,322-112*pass,111,48,'#ffb955',.39*sin(pass*PI),true,-.84)
  glow(c,927,217,129,40,'#ff5b0c',.22*feel)
  for(const [a,b,skew] of [[78,372,.93],[479,392,-3.9]]){
    const shine=.54+.16*cos(t*8.9)**2+.22*near
    glow(c,a,b,102,71,'#9fdcff',shine*.77)
    glow(c,a,b,198,4.3,'#a8dcff',shine*.87)
    glow(c,a,b,35,20,'#ebffff',.81,true,skew)
  }
  c.restore()
  c.restore()
}

export function drive(c,frames,t,w,h,px=0,py=0){
  t=(t%cycle+cycle)%cycle
  const phase=t/cycle,wide=width(frames.passRoad)>0
  const plate=wide?frames.passRoad:frames.road
  const vehicle=frames.speedster
  const vertical=s(h/w,.55,1.42)
  c.save()
  c.beginPath();c.rect(0,0,w,h);c.clip()
  c.fillStyle='#121523';c.fillRect(0,0,w,h)
  // Recede into the skyline and reframe during the overtaking pan.
  const lift=.374+.085*vertical+.01*sin(TAU*phase-.2)+py*.01
  const H=h*lift
  const spin=s(phase,.808,1)
  const zoom=1+(.818-.44*vertical)*(1-s(phase,-.035,.96)+spin)
  const fracX=wide?.966:.498,fracY=wide?.461:.416
  const ar=height(plate)/width(plate)||2/3
  const span=max(w*(wide?1.13:2.25),1.015*max(H/fracY,(h-H)/(1-fracY))/ar)*zoom
  const V=max(w+2-span*(1-fracX),min(span*fracX-2,
    w*(.947+.12*s(phase,.01,.671)-.12*spin+.017*px)))
  if(width(plate)&&height(plate))c.drawImage(plate,V-fracX*span,H-fracY*span*ar,span,span*ar)
  roadLights(c,t,V,H,w,h)

  if(width(vehicle)&&height(vehicle)){
    // Cross the seam with a second car still far down the avenue. Its
    // first appearance is hidden behind the close pass rather than a cut.
    function pass(a){
      const p=a/cycle
      const size=min(w*.959,h*1.53)*(.155+.805*p+.382*p*p+1.14*p**11)
      const exit=max(0,p)**16
      const x=V-(.758+.028*sin(3.42*p)+px*.022)*size-.764*w*exit
      const y=H+(.117+.031*sin(p*4.1)+py*.018)*size+.39*h*exit
      car(c,vehicle,x,y,size,a,s(a,-.38,-.09),s(p,.722,.991))
    }
    if(t>cycle-.38)pass(t-cycle)
    pass(t)
  }
  c.restore()
}

