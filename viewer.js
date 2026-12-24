
 import {T,artModel,frame} from './gallery.js'
 import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
 export {mountViewer}
 function mountViewer(host,signal){
   const canvas=host.querySelector('canvas'),backup=host.querySelector('.sheet')
   let key='',choice=0,three,design,root,failed=false,scene,camera,map,sun,started=false,aspect,focus=0,offset=0
   let x0,y0,origin=0,origY=0,drag=false,view=false,alive=true,request=null,prev=0,t=0,lastFrame='',width,height
   const media=matchMedia('(prefers-reduced-motion: reduce)')
   const listen=(el,n,fn)=>el.addEventListener(n,fn,{signal})
   function release(){
    if(!root)return
    const mats=new Set(),geo=new Set()
    root.traverse(obj=>{if(obj.isMesh){geo.add(obj.geometry);mats.add(obj.material)}})
    for(const g of geo)g.dispose()
    for(const m of mats)m.dispose()
    scene.remove(root);root=null
   }
   function create(){
    if(started)return
    started=true
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
    if(!gl)throw Error('No WebGL')
    three=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
    scene=new T.Scene();camera=new T.OrthographicCamera(-3,3,3,-3,.1,90)
    three.setClearColor(0x000000,0)
    three.shadowMap.enabled=true;three.shadowMap.type=T.PCFSoftShadowMap
    three.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
    sun=new T.DirectionalLight(0xffe6d0,3.12);sun.position.set(-4,9,6);sun.castShadow=true
    sun.shadow.mapSize.set(1024,1024)
    Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:.1,far:24})
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00034;sun.shadow.normalBias=.008
    const back=new T.DirectionalLight(0x7ccaff,2.38);back.position.set(5,5,-5)
    const fill=new T.DirectionalLight(0xe3eaff,.92);fill.position.set(7,3,6)
    scene.add(new T.HemisphereLight(0xd4e6ff,0x8290bd,1.53),sun,back,fill)
    try{
      const room=new RoomEnvironment(),pm=new T.PMREMGenerator(three)
      map=pm.fromScene(room,.04);scene.environment=map.texture;scene.environmentIntensity=.51
      room.dispose();pm.dispose()
    }catch{}
   }
   function paint(){
    if(!key||!alive||!host.clientWidth||!host.clientHeight)return
    const w=host.clientWidth,h=host.clientHeight
    if(!failed)try{
      create()
      if(!root){
       root=new T.Group();scene.add(root);design=artModel(key,root)
      }
      if(width!==w||height!==h){
       width=w;height=h;aspect=w/h
       three.setSize(w,h,false)
      }
      design.update(t,choice)
      frame(camera,root,key,t,aspect,offset,focus,choice,media.matches)
      three.render(scene,camera)
      canvas.hidden=false;backup.hidden=true
      return
    }catch{failed=true}
    canvas.hidden=true
    const city=key==='city',count=city?30:12,col=city?6:4,row=city?5:3
    const index=city?Math.floor(t*2.5)%30:((Math.round((offset+(media.matches?0:.54*Math.sin(.79*t))+choice*.28)*12/(Math.PI*2))%count)+count)%count
    if(lastFrame!==key+index){
      const img=host.querySelector('[data-baked="'+key+'"]')
      if(!img)return
      backup.hidden=false
      backup.style.backgroundImage='url("'+img.src+'")'
      backup.style.backgroundSize=(col*100)+'% '+(row*100)+'%'
      backup.style.backgroundPosition=(index%col*100/(col-1))+'% '+Math.floor(index/col)*100/(row-1)+'%'
      lastFrame=key+index
    }
   }
   function advance(now){
    request=null
    if(!alive||!view||document.hidden||!key)return
    if(!prev)prev=now-34
    if(now-prev>=30||media.matches){
      if(!media.matches&&!drag)t+=Math.min(now-prev,75)*.001
      if(key==='city')t%=12
      prev=now;paint()
    }
    if(!media.matches)request=requestAnimationFrame(advance)
   }
   function restart(){
     if(request!==null)cancelAnimationFrame(request)
     request=null;prev=0
     if(!alive||!view||document.hidden||!key)return
     request=requestAnimationFrame(advance)
   }
   const io=window.IntersectionObserver?new IntersectionObserver(([e])=>{view=e.isIntersecting;restart()}):null
   if(io)io.observe(host);else view=true
   const resize=window.ResizeObserver?new ResizeObserver(restart):null
   resize?.observe(host)
   listen(window,'resize',restart);listen(media,'change',restart);listen(document,'visibilitychange',restart)
   listen(canvas,'webglcontextlost',e=>{e.preventDefault();failed=true;restart()})
   listen(host,'pointerdown',e=>{
    if(e.button!==0||e.target.closest('button'))return
    x0=e.clientX;y0=e.clientY;origin=offset;origY=focus;drag=true;host.setPointerCapture?.(e.pointerId)
   })
   listen(host,'pointermove',e=>{
    if(!drag)return
    offset=origin-(e.clientX-x0)*5/host.clientWidth;focus=Math.max(-.24,Math.min(.49,origY+(e.clientY-y0)/300))
    if(view)paint()
   })
   for(const end of ['pointerup','lostpointercapture','pointercancel'])listen(host,end,()=>drag=false)
   listen(host,'keydown',e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return
    e.preventDefault();offset+=e.key==='ArrowLeft'?-.54:.54;paint()
   })
   listen(host,'dblclick',()=>{offset=focus=0;paint()})
   function select(id,item=0){
     if(id!==key){
       release();key=id;focus=offset=0;t=key==='city'?(media.matches?6.5:.52):.12
     }
     choice=item;restart()
   }
   function dispose(){
     alive=false;io?.disconnect();resize?.disconnect();restart();release()
     map?.dispose();sun?.shadow.dispose();three?.dispose();three?.forceContextLoss?.()
   }
   return {select,dispose}
 }

