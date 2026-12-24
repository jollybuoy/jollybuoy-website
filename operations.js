
const {sin,cos,PI,min,max,abs}=Math
const tau=2*PI, clamp=t=>max(0,min(1,t)), smooth=t=>clamp(t)**2*(3-2*clamp(t))
const aqua='#66ffd6',ice='#6accff',amber='#ffb85f'

function path(c,points,close=false){
 c.beginPath()
 for(let i=0;i<points.length;i++)i?c.lineTo(...points[i]):c.moveTo(...points[i])
 if(close)c.closePath()
}
function line(c,points,color,width,alpha=1){
 if(!alpha)return
 c.save();c.globalAlpha*=alpha
 c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round'
 path(c,points);c.stroke();c.restore()
}
function ramp(c,x,y,u,v,colors){
 const g=c.createLinearGradient(x,y,u,v)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
}
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function glow(c,x,y,rx,ry,color,alpha=1){
 if(alpha<=.001)return
 c.save();c.translate(x,y);c.scale(rx,ry);c.globalAlpha*=alpha
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,color);g.addColorStop(.38,color+'65');g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function ring(c,x,y,r,color,alpha){
 c.save();c.globalAlpha*=alpha;c.lineWidth=1.25;c.strokeStyle=color
 c.beginPath();c.ellipse(x,y,r,.446*r,0,0,tau);c.stroke();c.restore()
}

// Draw a physically connected route in the projected floor plane.
function route(c,points,color,t,activity){
 line(c,points,'#041327',10)
 line(c,points,color,7,.1+.09*activity)
 line(c,points,color,2,.32+.51*activity)
 if(activity<=.02)return
 for(let i=0;i<2;i++){
  const u=((t*.72+i*.5)%1)*3,j=u|0,p=u-j
  const x=points[j][0]*(1-p)+points[j+1][0]*p
  const y=points[j][1]*(1-p)+points[j+1][1]*p
  const a=activity*clamp(min(u,3-u)*4)
  glow(c,x,y,19,14,color,a*.85)
  c.save();c.globalAlpha*=a;dot(c,x,y,2.4,'#f5ffff');c.restore()
 }
}

// Each blade is an extruded, filleted square. Reproject the faces and
// bevels for the current camera, including the status LEDs on the near edge.
function cabinet(c,project,x,z,size,levels,col,t,live){
 const half=size*.5,large=levels===3,r=large?14:9
 const step=large?25:18,thick=large?19:13
 const [cx,cy]=project(x,z,0)
 const corners=[[1,1],[-1,1],[-1,-1],[1,-1]]
 const vertices=[]
 corners.forEach(([u,v],j)=>{
   for(let k=0;k<=8;k++){
     const a=(j+k/8)*PI/2
     vertices.push([x+(half-r)*u+r*cos(a),z+(half-r)*v+r*sin(a)])
   }
 })
 function rim(y){
   return vertices.map(([u,v])=>project(u,v,y))
 }
 function blade(y,depth,layer){
   const top=rim(y),bottom=rim(y-depth)
   const front=p=>p.slice(28).concat(p.slice(0,17))
   const near=front(top),low=front(bottom)
   const [u,v]=project(x,z,y)
   const side=size*.705
   line(c,[...low],col,3.5,.38)
   path(c,near.concat(low.reverse()),true)
   c.fillStyle=ramp(c,u-side,v,u+side,v,['#245778','#154165','#123454','#0d304c','#205277','#1a3d5d','#0b2948','#102845','#295372'])
   c.fill()
   line(c,front(bottom),'#081a30',1.5,.9)
   path(c,top,true)
   c.fillStyle=ramp(c,u-side,v-side*.31,u+side,v+side*.35,layer===levels?
    ['#34799a','#1a4c6c','#19435e','#123958']:['#528db5','#286086','#1e4e73','#163e60'])
   c.fill()
   c.strokeStyle=ramp(c,u-side,v,u+side,v,['#5882a8','#a2e2ff','#75ccff','#346c9e'])
   c.lineWidth=1;c.stroke()
   line(c,near,layer===levels?col:'#91d9ff',1.75,layer===levels?.85:.58)
   if(layer===levels){
     const inset=vertices.map(([a,b])=>project(x+(a-x)*.84,z+(b-z)*.84,y+.3))
     path(c,inset,true);c.fillStyle='#102f4e';c.fill()
     c.strokeStyle=col+'83';c.lineWidth=1.1;c.stroke()
     glow(c,u,v,side*.88,side*.35,col,live?.45:.19)
   }
   if(!layer)return
   const ht=y-depth*.5
   const leds=large?3:2
   for(let i=0;i<leds;i++){
     const at=project(x-half+18+i*(large?10:7),z+half,ht)
     const blinking=sin(t*4+i*2+layer*5)>-.55
     const tone=i===0||blinking?col:'#447a93'
     if(i===0||blinking)glow(c,...at,8,8,tone,.7)
     dot(c,...at,large?1.9:1.54,tone)
   }
   const slot=(a,b)=>line(c,[project(x+a,z+half,ht),project(x+b,z+half,ht)],'#051623',large?4:2.6)
   if(large)slot(-15,half-16)
   else slot(-4,half-12)
   const count=large?13:7
   for(let i=0;i<count;i++){
     const k=z-half+16+i*(size-32)/(count-1)
     line(c,[project(x+half,k,ht+depth*.17),project(x+half,k,ht-depth*.17)],'#071d33',large?2.5:1.6)
   }
 }
 glow(c,cx,cy+10,size*1.1,size*.48,'#000818',.9)
 glow(c,cx,cy+6,size*.9,size*.34,col,.29)
 blade(4,6,0)
 for(let j=1;j<=levels;j++)blade(4+step*j,thick,j)
 return project(x,z,4+step*levels)
}

// The extruded cloud sits in front of the central rack and catches the
// light cast by the active server connection.
function cloud(c,u,v,t,done,tilt){
 c.save();c.translate(u,v+2.3*sin(t*1.55));c.transform(1,.07*tilt,0,1,0,0)
 glow(c,0,0,114,79,aqua,.24)
 function contour(dx,dy){
   c.beginPath()
   c.moveTo(dx-39,dy+29)
   c.bezierCurveTo(dx-71,dy+27,dx-72,dy-16,dx-40,dy-19)
   c.bezierCurveTo(dx-29,dy-56,dx+25,dy-55,dx+32,dy-17)
   c.bezierCurveTo(dx+68,dy-21,dx+73,dy+27,dx+39,dy+29)
   c.closePath()
 }
 for(let i=9;i>0;i--){
   contour(i*.57,i)
   c.fillStyle=ramp(c,-57,-27,53,34,['#4ecaba','#217b90','#105487','#138b97'])
   c.fill()
 }
 contour(0,0)
 c.fillStyle=ramp(c,-24,-42,28,41,['#defff8','#8afae6','#35e3cf','#27baca']);c.fill()
 c.strokeStyle=ramp(c,-45,-43,53,41,['#ffffff','#ccfffa','#66fbea']);c.lineWidth=1.8;c.stroke()
 c.save();c.clip()
 c.fillStyle=ramp(c,0,-45,0,23,['#ffffff85','#a8ffec13'])
 c.beginPath();c.ellipse(-22,-39,87,40,-.17,0,tau);c.fill()
 c.restore()
 line(c,done?[[-16,-1],[-5,10],[17,-13]]:[[-22,0],[-13,0],[-7,-12],[3,13],[9,-1],[21,-1]],'#095666',4.75)
 c.restore()
}
function monitor(c,t,handover,phase,tilt,up){
 const angle=PI*.25+tilt*.088
 const X=cos(angle),Z=sin(angle),elevation=.435+up*.035,vertical=Math.sqrt(1-elevation*elevation)
 const project=(x,z,y=0)=>[270+x*X-z*Z,183+(x*Z+z*X)*elevation-y*vertical]
 const col=phase>=3?aqua:ice
 c.clearRect(0,0,540,320)
 for(let i=-8;i<=8;i++){
   const a=i*34
   for(const reverse of [false,true]){
     const p=reverse?project(-355,a):project(a,-355)
     const q=reverse?project(355,a):project(a,355)
     const g=ramp(c,...p,...q,['#5fdaff00','#54bdea12','#82cff62b','#54bdea14','#5fdaff00'])
     line(c,[p,q],g,1)
   }
 }
 for(let i=0;i<35;i++){
   const a=project(((i*7)%17-8)*34,(Math.floor(i*3.23)%13-6)*34)
   const brightness=.36+.29*sin(.8*t+i*2.41)
   glow(c,...a,4,4,ice,brightness)
 }
 const [x,y]=project(0,0,0)
 const hosts=[[0,224],[224,0]]
 for(const [idx,[a,b]] of hosts.entries()){
   const left=idx===0
   const color=left?(phase>=3?'#6091ba':amber):(phase===0?ice:aqua)
   const activity=left?1-handover:handover
   const [u,v]=project(a,b)
   ring(c,u,v+2,73,color,.26)
   if(activity>0){
     const q=(t*.63+idx*.28)%1
     ring(c,u,v+2,71+q*24,color,.55*activity*sin(PI*q))
   }
   const flow=[[58,0],[121,0],[121,20],[208,20]].map(([a,b])=>left?project(b,a):project(a,b))
   route(c,flow,color,t,activity)
 }
 glow(c,x,y,178,82,ice,.16)
 ring(c,x,y,124,col,.17)
 ring(c,x,y,129,col,.18)
 const [u,v]=cabinet(c,project,0,0,141,3,col,t,true)
 ring(c,u,v,44,aqua,.48)
 ring(c,u,v,39,aqua,.23)
 const beam=c.createLinearGradient(u,v-67,u,v)
 beam.addColorStop(0,'#20eddb00');beam.addColorStop(1,'#52ffde56')
 path(c,[[u-47,v-67],[u+47,v-67],[u+30,v],[u-30,v]],true);c.fillStyle=beam;c.fill()
 for(let j=0;j<7;j++){
   const p=(t*.62+j*.41)%1,b=u+(-3+j)*8
   line(c,[[b,v-48*p],[b,v-48*p-9]],'#b8fff7',1.4,.55*sin(p*PI))
 }
 glow(c,u,v,55,14,aqua,.8)
 cloud(c,u+tilt*8,v-51,t,phase===4,tilt)
 for(const [idx,[a,b]] of hosts.entries()){
   const left=idx===0
   const busy=left?phase<3:phase>0
   const tint=left?(busy?amber:'#688aac'):(busy?aqua:ice)
   const [x,y]=cabinet(c,project,a,b,75,2,tint,t,busy)
   glow(c,x,y,28,10,tint,.53)
   ring(c,x,y,18,tint,.72)
   const top=y-28+sin(1.42*t+idx)*1.6
   glow(c,x,top,34,30,tint,busy?.47:.2)
   dot(c,x,top,16,'#06152c')
   c.beginPath();c.arc(x,top,16,0,tau)
   c.lineWidth=1.45;c.strokeStyle=tint;c.stroke()
   if(left&&busy){
     line(c,[[x,top-7],[x,top+1]],tint,3)
     dot(c,x,top+6,1.64,tint)
   }else if(!left&&phase>1){
     line(c,[[x-7,top],[x-2,top+5],[x+7,top-6]],tint,2.75)
   }else if(!left&&phase===1){
     c.beginPath();c.arc(x,top,9,t*6,t*6+PI*1.58)
     c.strokeStyle=tint;c.lineWidth=2.8;c.stroke()
   }else{
     for(const j of [-1,0,1])dot(c,x+j*6,top,1.65,tint)
   }
 }
}


const states=[
 ['1 alert','Slow','Standby','Bookings are slow. Switch to the backup server.'],
 ['Checking','Slow','Testing','Checking if the backup can take bookings.'],
 ['Switching','Slow','Ready','Backup ready. Redirecting new bookings.'],
 ['Verifying','Isolated','Serving','Sending a test booking to check the new route.'],
 ['Restored','Isolated','Serving','Test passed. The backup is taking bookings.']
]
function chart(c,w,h,t,handover){
 const xMax=w-9,base=h-6,scale=(h-13)/1.75
 c.clearRect(0,0,w,h)
 for(let i=0;i<=3;i++){
   const y=base-scale*.5*i
   c.save();if(i===1)c.setLineDash([4,5])
   line(c,[[2,y],[w,y]],i===1?'#7fd7be8c':'#6386aa34',1)
   c.restore()
 }
 const samples=[]
 for(let j=0;j<=76;j++){
   const u=j/76
   const spike=smooth((u-.28+handover*.12)*12)
   const warm=Math.sin(u*17-t*1.6)+sin(u*51-t*3.1)+sin(u*132-t*4.7)*.51
   const slow=(.24+.035*warm)*(1-spike)+(1.42+.095*warm)*spike
   const v=slow*(1-handover)+(.22+.026*warm)*handover
   samples.push([2+u*(xMax-2),base-v*scale,v])
 }
 const points=samples.map(s=>s.slice(0,2))
 const col=handover>.79?aqua:amber
 const fill=ramp(c,0,0,0,h,[col+'50',col+'1e',col+'02'])
 path(c,points.concat([[xMax,h],[2,h]]),true);c.fillStyle=fill;c.fill()
 const grad=c.createLinearGradient(0,0,xMax,0)
 grad.addColorStop(0,aqua);grad.addColorStop(.225,aqua);grad.addColorStop(.36,col)
 line(c,points,grad,5,.16)
 line(c,points,grad,2.1)
 const [x,y,v]=samples[samples.length-1]
 glow(c,x,y,9,9,col,.8)
 dot(c,x,y,4.25,col);dot(c,x,y,2.2,'#f7ffff')
 return v
}
function canvasView(el,w,h){
 const ctx=el.getContext?.('2d')
 if(!ctx)return null
 let width=w,height=h
 function size(){
   const ratio=min(2.5,window.devicePixelRatio||1)
   const cssW=el.clientWidth,cssH=el.clientHeight
   if(!cssW||!cssH)return
   if(!w){width=cssW;height=cssH}
   const nx=Math.round(cssW*ratio),ny=Math.round(cssH*ratio)
   if(el.width!==nx||el.height!==ny){el.width=nx;el.height=ny}
   ctx.setTransform(nx/width,0,0,ny/height,0,0)
 }
 return {ctx,size,get width(){return width},get height(){return height}}
}
export function operations(root,signal){
 if(!root||signal?.aborted)return
 const one=s=>root.querySelector(s)
 const network=one('.ops-network'),plot=one('.ops-chart')
 const map=canvasView(network,540,320),graph=canvasView(plot)
 const msg=one('.ops-message'),status=one('.ops-status'),run=one('.ops-run'),label=one('.ops-label'),readout=one('.ops-values b')
 const primary=one('.ops-main-node b'),backup=one('.ops-backup-node b'),steps=Array.from(root.querySelectorAll('.ops-steps li'))
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)')
 const own=new AbortController()
 const listen=(el,ev,fn)=>el?.addEventListener?.(ev,fn,{signal:own.signal})
 let phase=0,t=.8,age=0,x=0,y=0,tx=0,ty=0,previous=null,frame=null,visible=true,lastValue=-1
 function change(next){
   phase=next
   const [headline,a,b,body]=states[phase]
   status.textContent=headline;primary.textContent=a;backup.textContent=b;msg.textContent=body
   root.dataset.phase=String(phase)
   run.setAttribute('aria-disabled',String(phase>0&&phase<4))
   label.textContent=phase===4?'Reset demo':phase===0?'Run recovery':'Recovering…'
   steps.forEach((li,i)=>{
     li.dataset.state=i+1<phase?'done':i+1===phase?'active':'queued'
     if(i+1===phase)li.setAttribute('aria-current','step')
     else li.removeAttribute('aria-current')
   })
   plot.setAttribute('aria-label',phase>2?'Simulated response time below the half-second target':'Simulated booking times above the half-second target')
   lastValue=-1
 }
 function draw(){
   const handover=phase>=3?1:phase===2&&!media?.matches?smooth((age-1.5)/1.34):0
   if(map)monitor(map.ctx,t,handover,phase,x,y)
   const v=graph?.width?chart(graph.ctx,graph.width,graph.height,t,handover):(phase<3?1.42:.22)
   if(lastValue<0||t-lastValue>=.48){
     readout.textContent=v.toFixed(2);lastValue=t
   }
 }
 function step(now){
   frame=null
   if(!visible||document.hidden||own.signal.aborted||!root.clientWidth)return
   if(previous===null)previous=now-40
   const dt=(now-previous)*.001
   if(dt>=.032){
     previous=now
     if(!media?.matches)t+=min(.12,dt)
     x+=(tx-x)*min(1,dt*6);y+=(ty-y)*min(1,dt*6)
     if(phase>0&&phase<4){
       age+=min(.25,dt)*(media?.matches?2.5:1)
       const stage=age>=4.28?4:age>=2.86?3:age>=1.45?2:1
       if(stage!==phase)change(stage)
     }
     draw()
   }
   if(!media?.matches||phase>0&&phase<4)frame=requestAnimationFrame(step)
 }
 function restart(){
   if(frame!==null)cancelAnimationFrame(frame)
   previous=frame=null
   if(visible&&!document.hidden&&!own.signal.aborted){
     map?.size();graph?.size()
     frame=requestAnimationFrame(step)
   }
 }
 function dispose(){
   own.abort();resize?.disconnect();observed?.disconnect()
   if(frame!==null)cancelAnimationFrame(frame)
 }
 listen(run,'click',()=>{
    if(phase>0&&phase<4)return
    age=0;change(phase===4?0:1);restart()
 })
 listen(network,'pointermove',event=>{
   if(event.pointerType==='touch'||media?.matches)return
   const box=network.getBoundingClientRect()
   tx=2*clamp((event.clientX-box.left)/box.width)-1
   ty=2*clamp((event.clientY-box.top)/box.height)-1
 })
 listen(network,'pointerleave',()=>{tx=0;ty=0})
 listen(document,'visibilitychange',restart)
 listen(window,'resize',restart)
 listen(media,'change',()=>{tx=ty=x=y=0;restart()})
 const observed=window.IntersectionObserver?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()}):null
 const resize=window.ResizeObserver?new ResizeObserver(restart):null
 observed?.observe(root);resize?.observe(root)
 signal?.addEventListener('abort',dispose,{once:true})
 change(0);restart()
 return dispose
}

