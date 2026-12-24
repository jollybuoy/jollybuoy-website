// Photo-textured relief geometry. Reproject the UVs from the capture camera
// onto a curved mesh, then move a perspective camera around that surface.
import {WebGLRenderer,Scene,PerspectiveCamera,PlaneGeometry,Mesh,ShaderMaterial,Texture,DoubleSide} from 'three'
const sq=n=>n*n
const hill=(u,v,x,y,w,h)=>Math.exp(-sq((u-x)/w)-sq((v-y)/h))
const oval=(x,y)=>Math.sqrt(Math.max(0,1-x*x-y*y)+.025)
const profiles={
 cloudcore:(u,v)=>.142*hill(u,v,.57,.47,.45,.43)+.07*(u-.5),
 machine:(u,v)=>.31*(.5-Math.abs(u-.51))-.055*v,
 jet:(u,v)=>.28*(u-.6)+.1*hill(u,v,.5,.62,.095,.143)+.08*hill(u,v,.88,.697,.07,.15)
    +.23*hill(u,v,.14,.37,.245,.19)+.091*hill(u,v+.68*u,.76,.982,.33,.15),
 speedster:(u,v)=>.15*(.5-u)+.074*(v-.6)+.068*hill(u,v,.43,.54,.37,.27)+.044*hill(u,v,.65,.66,.12,.22),
 shoe:(u,v)=>.105*(.5-u)+.119*hill(u,v+.3*u,.5,.76,.52,.27)+.086*hill(u,v,.5,.26,.19,.23),
 croissant:(u,v)=>.22*hill(u,v+.56*u,.52,.78,.53,.31)+.057*(.6-u)+.013*Math.sin(29*u-7*v),
 latte:(u,v)=>.129*oval((u-.48)/.34,(v-.42)/.52)+.061*v,
 weight:(u,v)=>.097*(u-.5)+.12*hill(u,v,.76,.56,.2,.38)+.098*hill(u,v,.179,.42,.174,.35)+.038*hill(u,v,.41,.46,.3,.12),
 villa:(u,v)=>.106-.255*Math.abs(u-.35)+.121*(v-.5)
}
const F=1.86
export function solid(name,aspect){
 const grid=new PlaneGeometry(1,aspect,118,74)
 const p=grid.attributes.position,uv=grid.attributes.uv
 for(let i=0;i<p.count;i++){
   const x=uv.getX(i),y=1-uv.getY(i),z=profiles[name](x,y)
   p.setXYZ(i,(x-.5)*(1-z/F),(.5-y)*aspect*(1-z/F),z)
 }
 grid.computeVertexNormals()
 return grid
}
const vertexShader=`
 varying vec2 coord;
 varying vec3 surfNormal;
 varying vec3 eyePos;
 void main(){
   coord=uv;
   vec4 mv=modelViewMatrix*vec4(position,1.);
   surfNormal=normalMatrix*normal;
   eyePos=mv.xyz;
   gl_Position=projectionMatrix*mv;
 }`
const fragmentShader=`
 uniform sampler2D img;
 uniform float t;
 uniform float run;
 uniform float style;
 uniform float shine;
 varying vec2 coord;
 varying vec3 surfNormal;
 varying vec3 eyePos;
 // Tyres and turbines rotate inside the rim in the image's perspective.
 vec2 rotor(vec2 tex, vec2 pivot, vec2 r, float a){
   vec2 d=(tex-pivot)/r;
   float span=length(d);
   if(span>=1.)return tex;
   float s=sin(a),c=cos(a);
   return mix(pivot+r*(mat2(c,-s,s,c)*d),tex,smoothstep(.92,1.,span));
 }
 void main(){
   vec2 v=vec2(coord.x,1.-coord.y);
   if(style==1.){
     v=rotor(v,vec2(.497,.61),vec2(.034,.08),t*12.);
     v=rotor(v,vec2(.888,.684),vec2(.029,.072),t*12.);
   }
   if(style==2.){
     v=rotor(v,vec2(.67,.655),vec2(.05,.148),run);
     v=rotor(v,vec2(.951,.47),vec2(.023,.112),run*1.06);
   }
   vec4 ink=texture2D(img,vec2(v.x,1.-v.y));
   if(ink.a<.01)discard;
   vec3 n=normalize(surfNormal);
   vec3 eye=normalize(-eyePos);
   vec3 spec=reflect(-eye,n);
   float ridge=pow(1.-clamp(dot(n,eye),0.,1.),3.);
   float glint=pow(max(dot(spec, normalize(vec3(.82*sin(t*1.9),.42,.61))),0.),50.);
   float wash=exp(-pow(abs((v.x+.25*v.y)-mod(.45*t,2.)+.24)*11.,2.));
   vec3 rim=vec3(.59,.84,1.)*(min(.17,ridge*.24)+glint*.18+wash*.085)*shine;
   gl_FragColor=vec4(ink.rgb+rim,ink.a);
 }`
export function makeProjector(){
 let failed=false,renderer,scene,eye,size=0
 const models=new Map()
 function setup(){
   const canvas=document.createElement('canvas')
   const context=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'})
   if(!context)throw Error('No WebGL')
   renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})
   renderer.setClearColor(0,0)
   scene=new Scene()
   eye=new PerspectiveCamera(360/Math.PI*Math.atan(.61/F),1,.1,8)
   eye.position.z=F
 }
 function draw(c,name,pic,width,t,yaw,tilt,run,scale){
  if(failed||width<44)return false
  try{
    if(!renderer)setup()
    if(renderer.getContext().isContextLost()){failed=true;return false}
    let model=models.get(name)
    if(!model){
      const h=(pic.naturalHeight||pic.height)/(pic.naturalWidth||pic.width)
      const texture=new Texture(pic);texture.needsUpdate=true
      const material=new ShaderMaterial({vertexShader,fragmentShader,side:DoubleSide,transparent:true,forceSinglePass:true,
       uniforms:{img:{value:texture},t:{value:t},style:{value:name==='jet'?1:name==='speedster'?2:0},run:{value:0},shine:{value:name==='croissant'?.18:name==='latte'||name==='villa'?.35:1}}})
      model=new Mesh(solid(name,h),material)
      models.set(name,model)
      if(models.size>3){const oldest=models.keys().next().value;release(models.get(oldest));models.delete(oldest)}
    }
    if(scene.children[0]!==model){scene.clear();scene.add(model)}
    const dimension=Math.max(480,Math.min(1920,Math.round(scale*1000/192)*192))
    if(size!==dimension){renderer.setSize(dimension,dimension,false);size=dimension}
    model.material.uniforms.t.value=t
    model.material.uniforms.run.value=run
    model.rotation.set(tilt,yaw,0)
    renderer.render(scene,eye)
    c.drawImage(renderer.domElement,-width*.61,-width*.61,width*1.22,width*1.22)
    return true
  }catch{failed=true;return false}
 }
 function release(m){m.geometry.dispose();m.material.uniforms.img.value.dispose();m.material.dispose()}
 function dispose(){for(const o of models.values())release(o);models.clear();renderer?.dispose();renderer?.forceContextLoss?.()}
 return {draw,dispose}
}

