
 import * as T from 'three'
 import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const TAU=2*Math.PI
const ink=0x071632,navy=0x103158,blue=0x1857fa,cyan=0x6ceeff,cream=0xfff4dc,orange=0xff6b25,gold=0xffb547
let seed=118
const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const step=(t,delay,dur)=>ease((t-delay)/dur)
function pop(v){v=clamp(v)-1;return 1+2.24*v*v*v+1.24*v*v}
function group(parent,x=0,y=0,z=0){const obj=new T.Group();obj.position.set(x,y,z);if(parent)parent.add(obj);return obj}
function paint(value,shine=0){
 if(value?.isMaterial)return value
 if(typeof value==='string'&&value.startsWith('!'))return new T.MeshBasicMaterial({color:value.slice(1)})
 return new T.MeshStandardMaterial({color:value,roughness:shine?.25:.56,metalness:shine})
}
function mesh(p,geo,color,x=0,y=0,z=0){
 const m=new T.Mesh(geo,paint(color))
 p.add(m);m.position.set(x,y,z);m.castShadow=!m.material.isMeshBasicMaterial;m.receiveShadow=m.castShadow;return m
}
function box(p,c,x,y,z,w,h,d,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
function ball(p,c,x,y,z,r,h=r,d=r,n=14){
 const el=mesh(p,new T.SphereGeometry(1,n,Math.max(7,Math.round(n*.66))),c,x,y,z)
 el.scale.set(r,h,d);return el
}
function cyl(p,c,x,y,z,r,h,b=r,n=24){return mesh(p,new T.CylinderGeometry(r,b,h,n),c,x,y,z)}
function hoop(p,c,x,y,z,r,tube=.03,n=44){return mesh(p,new T.TorusGeometry(r,tube,8,n),c,x,y,z)}
function rod(p,c,a,b,r,n=8){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),diff=v.clone().sub(u),m=u.clone().lerp(v,.5)
 const el=cyl(p,c,m.x,m.y,m.z,r,diff.length(),r,n)
 el.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),diff.normalize());return el
}
function slab(p,c,x,y,z,w,h,d,r){
 const shape=new T.Shape()
 const a=w/2,b=d/2
 shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);shape.absarc(a-r,-b+r,r,-Math.PI/2,0,false);shape.lineTo(a,b-r)
 shape.absarc(a-r,b-r,r,0,Math.PI/2,false);shape.lineTo(-a+r,b);shape.absarc(-a+r,b-r,r,Math.PI/2,Math.PI,false);shape.lineTo(-a,-b+r)
 shape.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI,false);shape.closePath()
 const bevel=Math.min(h*.19,.042)
 const geo=new T.ExtrudeGeometry(shape,{depth:h-bevel*2,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:9})
 geo.center();geo.rotateX(-Math.PI/2)
 return mesh(p,geo,c,x,y,z)
}
function tile(p,c,x,y,z,w,h,d,r=.18){const a=slab(p,c,x,y,z,w,d,h,r);a.rotation.x=Math.PI/2;return a}
function pad(p,c,x,y,z,r,h=.025){const a=cyl(p,c,x,y,z,r,h,r,40);a.rotation.x=Math.PI/2;return a}
function tick(p,x,y,z,size=1){
 const o=group(p,x,y,z);o.scale.setScalar(size)
 pad(o,0x047a69,0,0,0,.59,.19);pad(o,'!#19d99b',0,0,.11,.553,.045)
 const a=[-.295,.00,.16],b=[-.082,-.19,.16],c=[.287,.20,.16]
 rod(o,'!#ffffff',a,b,.065);rod(o,'!#ffffff',b,c,.065)
 for(const pt of [a,b,c])ball(o,'!#ffffff',...pt,.065)
 return o
}
function grow(g,t,delay,len,fade,pivot='all'){
 const k=Math.max(.001,pop((t-delay)/len)*(1-fade))
 g.visible=k>.006
 if(pivot==='y')g.scale.y=k
 else g.scale.setScalar(k)
 return k
}
// Bake unmoving parts together so a storefront with hundreds of details needs few draw calls.
function batch(root){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),bins=new Map(),removed=new Set(),removedMats=new Set()
 root.traverse(m=>{
  if(!m.isMesh||!m.visible)return
  const mat=Array.isArray(m.material)?m.material[0]:m.material
  const lit=mat.isMeshBasicMaterial||mat.emissiveIntensity>=.8&&mat.emissive?.getHex()>0
  const metal=mat.metalness>.48
  const key=lit?'glow':metal?'chrome':'solid'
  if(!bins.has(key))bins.set(key,[])
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  if(!g.attributes.normal)g.computeVertexNormals()
  g.applyMatrix4(inv.clone().multiply(m.matrixWorld))
  const color=mat.color.clone()
  if(mat.emissive)color.addScaledVector?color.addScaledVector(mat.emissive,mat.emissiveIntensity):color.add(mat.emissive.clone().multiplyScalar(Math.min(1,mat.emissiveIntensity)))
  bins.get(key).push({g,color})
  removed.add(m.geometry);removedMats.add(mat)
 })
 root.clear()
 for(const [key,parts] of bins){
   const total=parts.reduce((sum,p)=>sum+p.g.attributes.position.count,0)
   const geo=new T.BufferGeometry()
   for(const name of ['position','normal','color']){
     const array=new Float32Array(total*3);let offset=0
     for(const {g,color} of parts){
       const count=g.attributes.position.count
       if(name==='color')for(let i=0;i<count;i++)color.toArray(array,offset+i*3)
       else array.set(g.attributes[name].array,offset)
       offset+=count*3
     }
     geo.setAttribute(name,new T.BufferAttribute(array,3))
   }
   const mat=key==='glow'?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({metalness:key==='chrome'?.78:.088,roughness:key==='chrome'?.22:.54,vertexColors:true})
   mesh(root,geo,mat)
   parts.forEach(p=>p.g.dispose())
 }
 removed.forEach(g=>g.dispose());removedMats.forEach(m=>m.dispose())
 return root
}
function sprinkle(root,count=40){
 const bits=[]
 for(let i=0;i<count;i++){
   const o=box(root,[orange,cyan,cream,0xff4979,0xffc633,blue][i%6],0,0,0,.065,.14,.028)
   bits.push({o,delay:random()*.18,angle:TAU*random(),v:random()*2+1,up:2.5+random()*2.8})
 }
 return (elapsed,x,y,z)=>{
   for(const {o,delay,angle,v,up} of bits){
     let f=elapsed-delay
     o.visible=f>=0&&f<1.5
     if(!o.visible)continue
     o.position.set(x+Math.cos(angle)*f*v,y+f*up-f*f*4.3,z+Math.sin(angle)*f*v)
     if(o.position.y<.13||o.position.x>4.8){o.visible=false;continue}
     o.rotation.set(f*v*7,angle+f*7,f*6);o.scale.setScalar(1-step(f,.65,.85))
   }
 }
}
export {T,TAU,ink,navy,blue,cyan,cream,orange,gold,random,clamp,ease,step,pop,group,paint,mesh,box,ball,cyl,hoop,rod,slab,tile,pad,tick,grow,batch,sprinkle}

