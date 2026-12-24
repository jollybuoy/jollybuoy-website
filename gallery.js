
 import {T,group,step} from './kit.js'
 import {makeCity} from './city.js'
 import {pose as cityPose} from './camera.js'
 import {pieces} from './pieces.js'
 import {architecture} from './architecture.js'
 import {goods} from './goods.js'
 export {T,artModel,frame}
 function artModel(key,root) {
   if(key==='city')return makeCity(root)
   const cradle=group(root),design=group(cradle)
   const tick=['estate','services','consult'].includes(key)?architecture(key,design):['auto','retail'].includes(key)?goods(key,design):pieces(key,design)
   tick(0,0)
   const bounds=new T.Box3().setFromObject(design)
   const mid=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
   if(!Number.isFinite(size.x)||!size.x)throw Error('Empty mesh')
   cradle.position.copy(mid).multiplyScalar(-1)
   // Ground the turntable on the photographed horizon and preserve aspect.
   const fac=4.2/Math.max(size.x,size.y,size.z)
   root.scale.setScalar(fac)
   return {update(t,choice=0){tick(t,choice)}}
 }
 function frame(camera,root,key,t,aspect=1,angle=0,angleY=0,choice=0,still=false){
   if(key==='city'){cityPose(camera,root,'city',t,aspect,angle,angleY);return}
   const theta=(key==='travel'?-.18:key==='food'?.09:.43)+angle+(still?0:.37*Math.sin(t*.58))+(choice?.24:0)
   const tilt=({food:.65,estate:.36,consult:.39,travel:.235,fitness:.29,auto:.285,beauty:.26,services:.29,retail:.29}[key]||.36)+angleY+(still?0:.045*Math.cos(t*.63))
   const size=({estate:2.89,services:2.81,consult:2.78,food:2.46,fitness:2.42,retail:2.48,auto:2.59,beauty:2.61,travel:2.9}[key]||2.9)
   const wide=['fitness','auto','travel','retail','estate','food'].includes(key)
   const span=Math.max(size/aspect,size*(wide?.71:.97))
   camera.left=-span*aspect;camera.right=span*aspect;camera.top=span;camera.bottom=-span
   camera.position.set(17*Math.sin(theta)*Math.cos(tilt),17*Math.sin(tilt),17*Math.cos(theta)*Math.cos(tilt))
   camera.lookAt(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }

