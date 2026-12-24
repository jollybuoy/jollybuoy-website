import {T,box,group,ball,mesh,rod,paint,cyl,hoop,slab} from './kit.js'

const tau = Math.PI*2, {sin,cos,sqrt,abs,pow} = Math
const mix=(a,b,t)=>a+(b-a)*t
const wave=(x,s)=>Math.exp(-x*x/(s*s))
const oval=(a,b)=>Math.sign(a)*pow(abs(a),b)
const curve=pts=>new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
function cord(root,mat,pts,r,n=20) {
  return mesh(root,new T.TubeGeometry(curve(pts),n,r,6,false),mat)
}
// Cross sections are sampled in model space so trim, seams and panels align.
function loft(root,mat,n,m,point) {
  const coords=[],indices=[]
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++) {
    coords.push(...point(i/n,j/m))
    if(i<n&&j<m){
      const a=i*(m+1)+j,b=a+m+1
      indices.push(a,a+1,b,b,a+1,b+1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return mesh(root,g,mat)
}
function profile(points){
  return x=>{
    let i=0
    while(i<points.length-2&&x>points[i+1][0])i++
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)]
    const h=c[0]-b[0],t=Math.min(1,Math.max(0,(x-b[0])/h))
    return b.slice(1).map((v,j)=>{
      const k=j+1
      const m=h*(c[k]-a[k])/(c[0]-a[0]),n=h*(d[k]-b[k])/(d[0]-b[0])
      return mix(v,c[k],t*t*(3-2*t))+t*(1-t)*((1-t)*m-t*n)
    })
  }
}
function stitch(p,mat,path,count,r=.008){
  for(let i=0;i<count;i++)rod(p,mat,path((i+.1)/count),path((i+.74)/count),r,4)
}
// Pack each material into a single indexed draw. Keep variant colours live.
function combine(root){
  const sets=new Map()
  root.updateMatrixWorld(true)
  const inv=root.matrixWorld.clone().invert()
  root.traverse(o=>{
    if(!o.isMesh)return
    let set=sets.get(o.material)
    if(!set)sets.set(o.material,set={g:[],vertices:0,indices:0})
    const g=o.geometry
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
    set.g.push(g)
    set.vertices+=g.attributes.position.count
    set.indices+=g.index?.count??g.attributes.position.count
  })
  root.clear()
  for(const [mat,{g,vertices,indices}] of sets){
    const pos=new Float32Array(vertices*3),nor=new Float32Array(vertices*3),idx=vertices>65535?new Uint32Array(indices):new Uint16Array(indices)
    let v=0,k=0
    for(const geo of g){
      pos.set(geo.attributes.position.array,v*3)
      nor.set(geo.attributes.normal.array,v*3)
      if(geo.index)for(const i of geo.index.array)idx[k++]=v+i
      else for(let i=0;i<geo.attributes.position.count;i++)idx[k++]=v+i
      v+=geo.attributes.position.count
      geo.dispose()
    }
    const out=new T.BufferGeometry()
    out.setAttribute('position',new T.BufferAttribute(pos,3))
    out.setAttribute('normal',new T.BufferAttribute(nor,3))
    out.setIndex(new T.BufferAttribute(idx,1))
    mat.side=T.DoubleSide
    mesh(root,out,mat)
  }
}
function coupe(root){
  const p=group(root,0,-.72,0)
  p.rotation.y=1.03
  const blue=paint(0x2279ed,.39),glass=paint(0x142842,.31),steel=paint(0xc6d7e8,.54)
  const rubber=paint(0x151722),carbon=paint(0x090e18,.16),slate=paint(0x45536a,.43)
  const led=paint('!#e7fbff'),tail=paint('!#ff2544'),brake=paint(0xff4821,.25)
  // Studio-strip reflections on the tinted glass and clearcoat.
  for(const material of [blue,glass,steel]){
    material.roughness=.19
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 R = reflect(-normalize(vViewPosition), normal);
        float f = pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.), 3.);
        float strip = abs(dot(R,normalize(vec3(.06,1.,.24))) - .68);
        float strip2 = abs(dot(R,normalize(vec3(.64,.08,.7))) + .34);
        outgoingLight += vec3(.47,.68,.96) * (.17*f + (.12+.35*f)*(1.-smoothstep(.016,.085,strip)) + .09*(1.-smoothstep(0.,.045,strip2)));
        #include <opaque_fragment>`)
    }
  }
  // X, half-width, bonnet height, shoulder height.
  const body=profile([[-2.35,.80,.636,.56],[-2.26,.915,.74,.715],[-1.98,1.006,.831,.897],[-1.52,1.036,.897,1.003],[-1.02,.993,.96,.956],[-.52,.955,.974,.892],[.25,.954,.983,.904],[.91,1.035,1.025,1.004],[1.5,1.081,1.047,1.057],[1.94,1.04,.969,.944],[2.22,.965,.961,.866],[2.29,.901,.945,.835]])
  function top(x,q){
    const [w,h,shoulder]=body(x),z=abs(q)
    return [x,h+(shoulder-h)*pow(z,3)+.042*wave(z-.82,.15)-.057*pow(z,16),w*q]
  }
  const edge=x=>top(x,1)[1]
  const arch=x=>.188+pow(Math.max(0,1-pow((abs(x)-1.473)/.511,2)),.37)*.733
  loft(p,blue,92,48,(a,b)=>top(mix(-2.35,2.29,a),b*2-1))
  slab(p,carbon,0,.192,0,4.59,.083,1.61,.25)
  for(const s of [-1,1]){
    loft(p,blue,150,10,(u,v)=>{
      const x=mix(-2.35,2.29,u),w=body(x)[0]
      return [x,mix(edge(x),arch(x),v),s*(w-.087*v*v+.026*sin(v*6.2)-.053*wave(x,.72)*sin(v*3.14))]
    })
    // Sill, intake, door line, handle and mirrors.
    cord(p,carbon,[[-1,.19,.919*s],[-.1,.165,.918*s],[.61,.21,.97*s],[1,.35,1.04*s]],.04)
    loft(p,carbon,18,4,(u,v)=>[.4+.604*u-.083*v,.273+.493*u+v*sin(u*Math.PI)*.44,s*(.92+.15*u-.033*v)])
    cord(p,blue,[[.32,.24,.94*s],[.73,.356,1.023*s],[.96,.63,1.057*s]],.045)
    cord(p,carbon,[[-.768,.876,.99*s],[-.757,.541,.93*s],[-.58,.29,.876*s],[.32,.295,.891*s],[.639,.721,.985*s],[.64,.948,1*s]],.007)
    box(p,carbon,.364,.822,.989*s,.194,.033,.029,.012)
    rod(p,blue,[-.64,.901,.912*s],[-.59,1.035,1.091*s],.037)
    ball(p,blue,-.594,1.052,1.119*s,.111,.063,.16,18)
    ball(p,glass,-.53,1.045,1.124*s,.067,.047,.128)
    // Swept headlamps conform to the rising fender.
    const lamp=(u,v,up=0)=>{
      const x=-2.344+.43*u+.021*v,q=.535+.32*u+v*(.043+.104*sin(Math.PI*u))
      const [X,y,z]=top(x,s*q)
      return [X-.008,y+.016+up,z]
    }
    loft(p,carbon,28,6,(u,v)=>lamp(u,v*2-1))
    for(const v of [-.55,.47])cord(p,led,Array.from({length:12},(_,i)=>lamp(.035+.083*i,v,.013)),.016)
    cord(p,slate,Array.from({length:14},(_,i)=>{const [x,y,z]=top(-2.32+i*.102,(.394+.011*i)*s);return[x,y+.005,z]}),.006)
    // Five twin-profile alloy spokes, ventilated rotors and brake calipers.
    for(const ax of [-1,1]){
      const wheel=group(p,ax*1.473,.444,s*(ax===1?.902:.866))
      if(s<0)wheel.rotation.y=Math.PI
      const hub=(mat,z,r,d)=>{const m=cyl(wheel,mat,0,0,z,r,d,r,44);m.rotation.x=Math.PI/2}
      hub(rubber,0,.437,.285)
      hoop(wheel,rubber,0,0,.117,.394,.05)
      for(const z of [-.096,-.028,.039,.098])hoop(wheel,carbon,0,0,z,.436,.007)
      hub(carbon,.142,.354,.025)
      hub(slate,.163,.281,.019)
      hoop(wheel,steel,0,0,.183,.335,.018)
      hoop(wheel,slate,0,0,.173,.308,.012)
      box(wheel,brake,.217,.062,.181,.08,.227,.037,.015).rotation.z=.25
      for(let j=0;j<5;j++){
        const spoke=group(wheel);spoke.rotation.z=j*tau/5+.2
        loft(spoke,steel,6,2,(u,v)=>[.032*u+(v-.5)*(.069-.024*u),.044+u*.289,.192+.026*sin(u*3.14)+.013*sin(v*3.14)])
        rod(spoke,steel,[-.004,.147,.203],[-.094,.314,.194],.013)
        ball(spoke,slate,0,.055,.225,.011,.011,.008,6)
      }
      hub(steel,.205,.078,.03);hub(carbon,.227,.044,.014)
    }
  }
  // Curved front and rear panels, splitter and grille.
  for(const s of [-1,1]){
    const x=s===1?2.29:-2.35
    loft(p,blue,30,9,(a,b)=>{
      const [X,y,z]=top(x,a*2-1)
      const q=a*2-1
      return[X+s*.042*sin(Math.PI*b)*(1-q**6),mix(y,.188,b),z+q*(-.087*b*b+.026*sin(b*6.2))]
    })
  }
  loft(p,carbon,30,6,(a,b)=>[-2.406-.019*sin(a*Math.PI),.205+b*.305,(2*a-1)*(.506-b*.126)*(1-.07*pow(2*b-1,8))])
  for(let i=-8;i<=8;i++)rod(p,slate,[-2.429,.223,i*.054],[-2.429,.494,i*.043],.006)
  for(const s of [-1,1]){
    box(p,carbon,-2.392,.367,s*.615,.062,.274,.218,.029)
    for(let j=0;j<3;j++)box(p,slate,-2.426,.288+j*.081,s*.615,.016,.012,.19)
    box(p,tail,2.328,.759,.566*s,.075,.058,.672,.024)
    const exhaust=cyl(p,steel,2.295,.284,.641*s,.081,.184)
    exhaust.rotation.z=Math.PI/2
    cyl(p,carbon,2.392,.284,.641*s,.066,.012).rotation.z=Math.PI/2
  }
  cord(p,carbon,[[-2.184,.158,-.927],[-2.408,.154,-.762],[-2.447,.154,0],[-2.408,.154,.762],[-2.184,.158,.927]],.039)
  // Slim deck lip and a recessed rear diffuser.
  cord(p,blue,[[2.209,.92,-.955],[2.299,.981,-.71],[2.286,.999,0],[2.299,.981,.71],[2.209,.92,.955]],.036)
  box(p,carbon,2.316,.759,0,.048,.134,1.692,.022)
  box(p,tail,2.345,.751,0,.018,.021,.689,.009)
  box(p,carbon,2.299,.267,0,.089,.213,1.552,.043)
  box(p,slate,2.338,.529,0,.022,.145,.472,.009)
  for(let i=-3;i<=3;i++)box(p,slate,2.314,.208,.148*i,.125,.177,.019,.008).rotation.z=.19
  const cabin=profile([[-1.074,.955,.847],[-.864,1.103,.798],[-.23,1.448,.714],[.002,1.493,.705],[.476,1.509,.697],[.788,1.458,.701],[1.563,1.028,.836]])
  function canopy(x,q){
    const [h,w]=cabin(x)
    return [x,h-.068*q*q,w*q]
  }
  for(const [a,b,mat] of [[-1.074,-.204,glass],[-.204,.786,blue],[.786,1.563,glass]]){
    loft(p,mat,24,20,(u,v)=>canopy(mix(a,b,u),2*v-1))
  }
  for(const s of [-1,1]){
    const rim=x=>canopy(x,s)
    const base=x=>[x,.913+.108*wave(x-1.3,.87),s*(.923+.037*wave(x-1.13,.38))]
    for(const [a,b,mat] of [[-1.074,.746,glass],[.746,1.563,blue]])loft(p,mat,28,6,(u,v)=>{
      const x=mix(a,b,u),bottom=base(x)
      return rim(x).map((value,i)=>mix(value,bottom[i],v))
    })
    cord(p,blue,Array.from({length:14},(_,j)=>rim(-1.058+2.593*j/13)),.041)
    cord(p,carbon,Array.from({length:14},(_,j)=>base(-1+2.34*j/13)),.019)
    rod(p,carbon,rim(.462),base(.53),.034)
    rod(p,blue,rim(.712),base(.957),.063)
  }
  combine(p)
  return (elapsed,item)=>{
    blue.color.set(item===1?0xff641d:0x2279ed)
    led.color.setRGB(.79+.1*sin(elapsed*2),.958,1)
  }
}
function runner(root) {
  const p=group(root,0,-1,0)
  p.rotation.order='YXZ'
  p.rotation.set(.075,.79,.103)
  const suede=paint(0xa47aba),textile=paint(0xd9bada),holes=paint(0x805780),apricot=paint(0xffb18f)
  const piping=paint(0xf7ddce),foam=paint(0xfff6e7),grip=paint(0xdabfbb),inside=paint(0x583e5d),lace=paint(0xffecd2)
  // Last measured from the toe to the Achilles. Each section stores sole
  // radius, outsole height, midsole height and the crown of the upper.
  const section=profile([
    [-2.31,.008,.281,.526,.544],[-2.26,.29,.218,.487,.649],[-2.115,.523,.133,.417,.737],
    [-1.79,.683,.044,.361,.832],[-1.22,.759,.035,.366,.924],[-.91,.747,.012,.372,1.011],
    [-.55,.691,.016,.358,1.218],[-.047,.611,.122,.462,1.56],[.364,.589,.194,.586,1.82],
    [.563,.591,.155,.633,1.805],[1.06,.653,.054,.619,1.591],[1.58,.687,.074,.613,1.692],
    [1.93,.59,.117,.659,1.859],[2.106,.361,.21,.713,1.757],[2.211,.024,.39,.803,.867]
  ])
  const length=t=>mix(-2.31,2.211,(1-cos(t*Math.PI))/2)
  function sole(x,s,t){
    const [r,y,h]=section(x)
    const line=wave((t-.59+.096*sin(6*x)),.075)
    const side=r*(.931+.074*sin(Math.PI*t)+.031*sin(2*Math.PI*t+1.5*x)-.039*line)
    return [x,mix(y,h,t),s*side]
  }
  const upper=(x,q,bump=0)=>{
    const [r,,h,crown]=section(x),a=q*Math.PI/2
    return [x,h+(crown-h+bump)*oval(cos(a),.91),(.887*r+bump)*oval(sin(a),.88)]
  }
  // A recessed, open collar with a continuous padded edge.
  const throat=x=>.401*sqrt(Math.max(0,1-((x-1.284)/.694)**2))
  const collar=t=>upper(1.284+.694*cos(t*tau),.401*sin(t*tau),.014)
  loft(p,inside,68,7,(u,v)=>{
    const [x,y,z]=collar(u)
    return [mix(x,1.284,v*.5),mix(y,.77,v),z*(1-.5*v)]
  })
  ball(p,inside,1.284,.76,0,.425,.079,.253)
  cord(p,piping,Array.from({length:65},(_,i)=>collar(i/64)),.061,72)
  loft(p,grip,80,6,(u,v)=>{
    const x=length(u)
    return [x,section(x)[1],sole(x,v*2-1,0)[2]]
  })
  for(let i=1;i<42;i++){
    const x=length(i/42),[r,y]=section(x)
    box(p,grip,x,y-.012,0,.064,.034,r*1.72,.011)
  }
  // Physical diamond perforations over the fine mesh on the vamp and sides.
  const vents=[],triangles=[]
  for(const s of [-1,1]){
    loft(p,foam,80,22,(u,v)=>sole(length(u),s,v))
    loft(p,grip,80,2,(u,v)=>{const pt=sole(length(u),s,.138*v);pt[2]+=.004*s;return pt})
    loft(p,grip,72,3,(u,v)=>{
      const x=mix(-1.943,2.121,u),pt=sole(x,s,.59-.096*sin(6*x)+.033*(v-.5))
      pt[2]+=.009*s
      return pt
    })
    cord(p,foam,Array.from({length:45},(_,i)=>sole(length(i/44),s,.96)),.032,60)
    for(const [a,b] of [[-2.31,.59],[.59,1.978],[1.978,2.211]]) {
      loft(p,textile,45,19,(u,v)=>{
        const x=mix(a,b,u)
        return upper(x,s*mix(throat(x),1,v))
      })
    }
    for(let i=0;i<56;i++)for(let j=0;j<15;j++){
      const x=-1.996+i*.071+.036*(j%2),q=.024+.06*j
      if(q<throat(x)+.034||q>.88||(x>-.836&&x<.59&&q<.4))continue
      const k=vents.length/3
      for(const [dx,dq] of [[-.021,0],[0,-.021],[.021,0],[0,.021]])vents.push(...upper(x+dx,s*(q+dq),.007))
      triangles.push(k,k+1,k+2,k,k+2,k+3)
    }
    function overlay(mat,start,end,low,high,offset,seams=true){
      const path=(u,v,extra=0)=>{
        const x=mix(start,end,u),q=mix(low(x,u),high(x,u),v)
        return upper(x,s*q,offset+extra)
      }
      loft(p,mat,58,8,path)
      for(const edge of [0,1]){
        cord(p,mat,Array.from({length:33},(_,i)=>path(i/32,edge)),.017,48)
        if(seams)stitch(p,piping,u=>path(u,.1+edge*.8,.009),Math.round((end-start)*14),.0065)
      }
    }
    // Toe guard, eye stays, quarter overlays and the heel counter.
    overlay(suede,-2.308,-.719,(x,u)=>.62*sqrt(u)+.26*u,()=>1,.017)
    overlay(suede,-1.043,.58,()=>.164,(x,u)=>.41+.116*wave(u-.17,.15)+.045*sin(u*12),.028)
    overlay(suede,.354,2.152,x=>throat(x)+.021,(x,u)=>.437+.093*sin(5*u),.024,false)
    const stripe=(x,u)=>.81-.47*u+.084*sin(tau*1.73*u)+.06*wave(u-.36,.06)
    overlay(apricot,-.868,2.136,stripe,(x,u)=>stripe(x,u)+.145+.068*wave(u-.52,.18),.051)
    overlay(suede,1.274,2.16,(x,u)=>.993-.403*sin(u*1.72),()=>1,.037,false)
    for(let i=0;i<11;i++){
      const x=1.525+i*.051
      rod(p,piping,upper(x,s*.956,.051),upper(x+.046,s*(.921-i*.026),.052),.012)
    }
    for(let i=0;i<6;i++){
      const x=-.862+i*.235,pt=upper(x,s*.256,.04)
      const ring=hoop(p,holes,...pt,.061,.015,14)
      ring.rotation.set(-1.034*s,0,.54,'ZXY')
    }
  }
  const perforations=new T.BufferGeometry()
  perforations.setAttribute('position',new T.Float32BufferAttribute(vents,3))
  perforations.setIndex(triangles);perforations.computeVertexNormals()
  mesh(p,perforations,holes)
  const tongue=(x,q)=>upper(x,q,.037+.19*wave(x-.549,.18))
  loft(p,suede,45,13,(u,v)=>tongue(mix(-.94,.564,u),.402*(v-.5)))
  cord(p,suede,Array.from({length:14},(_,i)=>tongue(.564,.405*(i/13-.5))),.037)
  // Laces curve around each eyelet and pass over one another.
  for(let i=0;i<6;i++)for(const s of [-1,1]){
    if(i===5&&s===-1)continue
    const x=-.862+i*.235
    const pts=Array.from({length:11},(_,j)=>{
      const u=j/10,q=.256*s*(1-u*2)
      const lift=.052+sin(u*Math.PI)*(s>0?.14:.077)
      return upper(x+(i===5?0:.235*u),q,lift)
    })
    cord(p,lace,pts,.037,14)
  }
  const tab=curve([[2.118,1.395,0],[2.255,1.982,0],[2.098,2.056,0],[2.006,1.691,0]])
  loft(p,apricot,26,2,(u,v)=>{const a=tab.getPoint(u);return[a.x,a.y,(v-.5)*.202]})
  for(const s of [-1,1])cord(p,apricot,tab.getPoints(18).map(a=>[a.x,a.y,s*.099]),.014)
  combine(p)
  const swatches=[[suede,0xa47aba,0x76a699],[textile,0xd9bada,0xe3f1dc],[holes,0x805780,0x7e9c87],[apricot,0xffb18f,0xe5c486],[inside,0x583e5d,0x324643],[grip,0xdabfbb,0xb9c1ad]]
  return (elapsed,item)=>{for(const [mat,a,b] of swatches)mat.color.set(item===1?b:a)}
}
export function goods(key,root){
  return key==='auto'?coupe(root):runner(root)
}
