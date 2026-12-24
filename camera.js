
 import {T,step,clamp} from './kit.js'
function pose(camera,model,type,t,aspect=1,drag=0,pitch=0,sceneChange=0){
 const action=type==='city',home=type==='estate',web=type==='laptop',fab=type==='factory'||type==='cloud'
 const tilt=(action?.50:home?.52:web?.297:fab?.425:.2)+.042*Math.cos(.51*t)+pitch
 const yaw=drag+(web?.26:home?.45:fab?.355:.41)-.168*Math.sin((t-2)*.5)
 const target=web?2.47:type==="cloud"?1.96:fab?1.46:home?1.18:action?1.45:0
 const altitude=home?9.44:action?9.65:web?9.52:fab?9.4:8.8
 const width=web?11.92:home||action?12.31:fab?11.92:10.5
 const extra=action?.47*(step(t,3,3)-step(t,8.4,2)):0
 const viewH=Math.max((altitude-extra),width/aspect)
 const s=viewH*.5
 camera.left=-s*aspect;camera.right=s*aspect;camera.top=s;camera.bottom=-s
 camera.position.set(20*Math.sin(yaw)*Math.cos(tilt),target+Math.sin(tilt)*20,20*Math.cos(yaw)*Math.cos(tilt))
 camera.lookAt(0,target,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 model.scale.setScalar(1-sceneChange*.15)
 model.rotation.y=sceneChange*.38
 model.position.y=-sceneChange*.32
}
export {pose}

