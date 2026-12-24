import {T,box,group,ball,mesh,rod,paint,cyl,hoop,slab} from './kit.js'

// Each building is a free-standing model. Bake static faces at their original
// pivot, leaving glass and moving fittings as independent objects.
const {cos,sin}=Math
const ivory=0xffefd7,sand=0xdbc6ae,chalk=0xfff7e9,coal=0x15212b,oak=0xad6232,walnut=0x633019
const honey='!#ffca72',lamp='!#ffebbf',ice='!#bdeaff',sage=0x496158
const steel=()=>paint(0xd2e4f3,.58)
const brass=()=>paint(0xeebd72,.49)
function bake(g){
  const bins=new Map(), discard=new Set()
  g.updateWorldMatrix(true,true)
  const back=g.matrixWorld.clone().invert()
  g.traverse(m=>{
    if(!m.isMesh)return
    const a=m.material,k=a.isMeshBasicMaterial?0:a.metalness>.3?1:2
    if(!bins.has(k))bins.set(k,[])
    const geom=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
    geom.applyMatrix4(back.clone().multiply(m.matrixWorld))
    bins.get(k).push([geom,a.color])
    discard.add(m.geometry);discard.add(a)
  })
  g.clear()
  for(const [k,parts] of bins){
    let offset=0, length=parts.reduce((n,[geo])=>n+geo.attributes.position.array.length,0)
    const pos=new Float32Array(length),norm=new Float32Array(length),rgb=new Float32Array(length)
    for(const [geo,tint] of parts){
      pos.set(geo.attributes.position.array,offset);norm.set(geo.attributes.normal.array,offset)
      const end=offset+geo.attributes.position.array.length
      for(;offset<end;offset+=3)tint.toArray(rgb,offset)
      geo.dispose()
    }
    const geo=new T.BufferGeometry()
    for(const [key,data] of [['position',pos],['normal',norm],['color',rgb]])geo.setAttribute(key,new T.BufferAttribute(data,3))
    const m=k?new T.MeshStandardMaterial({vertexColors:true,roughness:k===1?.27:.56,metalness:k===1?.42:.04}):new T.MeshBasicMaterial({vertexColors:true})
    mesh(g,geo,m)
  }
  discard.forEach(x=>x.dispose())
  return g
}
function plant(p,x,y,z,s,pot=ivory){
  const a=group(p,x,y,z)
  a.scale.setScalar(s)
  cyl(a,pot,0,.154,0,.206,.308,.152,18)
  cyl(a,0x3d291d,0,.311,0,.18,.013,.18,18)
  for(let i=0;i<11;i++){
    const j=group(a,0,.296,0);j.rotation.y=i*2.39996
    const h=.91-.051*i,d=.078+.025*i
    rod(j,0x376337,[0,0,0],[d,h*.76,0],.012,5)
    const leaf=ball(j,[0x6d933d,0x36744c,0x92ba60,0x265938][i%4],d,h*.826,0,.04,h*.316,.097,7)
    leaf.rotation.z=-.19-i*.084
    leaf.rotation.y=.4*sin(i*2)
  }
}
function pendant(p,x,top,z,length,r){
  cyl(p,coal,x,top-length/2,z,.007,length,.007,8)
  cyl(p,brass(),x,top-length,z,r*.35,r*.52,r*.42,10)
  ball(p,lamp,x,top-length-r*.97,z,r,r,r,12)
}
function glazing(parent,x,y,z,w,h,angle=0,alpha=.24){
  const sheet=new T.MeshPhysicalMaterial({color:0x87c4e7,transparent:true,opacity:alpha,roughness:.08,metalness:.26,depthWrite:false,side:T.DoubleSide})
  const m=mesh(parent,new T.PlaneGeometry(w,h),sheet,x,y,z);m.rotation.y=angle
  m.castShadow=false;m.receiveShadow=false
  return m
}
function villa(root){
  const p=group(root)
  // Split-level limestone terrace, cantilever and amber-lit recesses.
  box(p,sand,0,.102,-.085,5.86,.204,3.14,.038)
  box(p,ivory,0,.195,-.09,5.88,.056,3.17,.012)
  box(p,0xb88968,-.12,1.48,-1.43,5.15,2.6,.15)
  box(p,0xf6cd9e,-1.1,1.55,-1.32,2.72,2.5,.094)
  box(p,0x37211f,1.45,.863,-.88,1.9,1.31,1.05)
  box(p,walnut,.42,.88,-.518,.134,1.376,1.85)
  box(p,oak,-.14,1.521,-.487,5.64,.097,2.239)
  box(p,ivory,-.14,1.664,-.487,5.687,.212,2.303,.018)
  box(p,coal,-.14,1.767,-.487,5.655,.024,2.278)
  box(p,honey,-.2,1.468,.574,5.412,.028,.021)
  box(p,honey,2.632,1.468,-.44,.024,.024,2.03)
  box(p,0xd69555,1.45,.852,.053,.955,1.235,.125)
  box(p,coal,1.45,1.456,.117,1.02,.087,.151)
  box(p,brass(),1.788,.879,.155,.026,.47,.053)
  for(const x of [1.021,1.889])box(p,lamp,x,.883,.129,.012,1.185,.039)
  for(let i=0;i<12;i++)box(p,[oak,0x985328,0xbe7542][i%3],1.05+i*.073,.86,.124,.062,1.152,.017)
  for(const x of [-2.58,-1.84,-1.1,-.36,.38,.979,1.931,2.437])box(p,coal,x,.852,.213,.042,1.27,.061)
  for(const y of [.267,1.444])box(p,coal,-.064,y,.207,5.055,.041,.075)
  glazing(root,-1.1,.85,.227,2.926,1.207)
  glazing(root,2.457,.858,-.58,1.6,1.194,Math.PI/2)
  for(let i=0;i<12;i++)box(p,i%3?oak:walnut,2.485,.858,-1.268+i*.117,.111,1.24,.052)
  box(p,ivory,-2.607,.87,-.48,.21,1.32,1.79)
  // Lounge and pendant cluster visible through the curtain wall.
  box(p,0x7e4b35,-1.15,.324,-.937,1.865,.18,.584,.05)
  for(const x of [-1.76,-1.15,-.54]){
    box(p,ivory,x,.436,-.891,.59,.156,.494,.05)
    box(p,0xe6c4a4,x,.582,-1.147,.594,.442,.158,.057)
  }
  for(let i=0;i<3;i++)pendant(p,-1.17+(i-1)*.22,1.46,-.46,.173+i*.105,.085)
  cyl(p,walnut,-1.162,.383,-.269,.091,.319,.145,14)
  cyl(p,sand,-1.162,.538,-.269,.32,.048,.32,23)
  plant(p,-2.187,.232,-.417,.804,coal)
  // Upper gallery, recessed slatted timber and glass balustrade.
  box(p,walnut,-.56,2.371,-1.136,4.08,1.215,.261)
  for(let i=0;i<23;i++)box(p,[oak,0xd9944f,0xb86432][i%3],-2.411+i*.152,2.374,-.972,.115,1.19,.084)
  for(const x of [-2.535,-1.783,-1.031,-.279,.473,1.225])box(p,coal,x,2.361,-.094,.04,1.176,.06)
  glazing(root,-.655,2.367,-.069,3.751,1.158,0,.28)
  box(p,ivory,-2.555,2.37,-.593,.184,1.232,1.807)
  box(p,coal,1.312,2.357,-.673,.253,1.216,1.181)
  box(p,ivory,-.61,3.041,-.602,4.256,.17,1.983,.022)
  box(p,coal,-.61,3.14,-.602,4.13,.028,1.896)
  box(p,oak,-.61,2.921,-.622,4.107,.09,1.941)
  box(p,honey,-.61,2.873,.291,4.017,.026,.02)
  for(const x of [-2.18,-.5,.817])pendant(p,x,2.886,-.557,.218,.088)
  for(let i=0;i<8;i++)box(p,oak,-2.36+i*.073,2.314,-.01,.036,1.12,.093)
  box(p,chalk,-1.343,1.926,-.637,1.079,.28,.744,.046)
  box(p,0x9e6b4c,-1.343,2.062,-.484,1.097,.085,.365,.026)
  glazing(root,-.086,1.993,.587,5.381,.382,0,.37)
  box(p,steel(),-.086,2.191,.584,5.409,.023,.031)
  for(let i=0;i<8;i++)box(p,steel(),-2.726+i*.761,1.985,.58,.019,.429,.022)
  for(const x of [1.383,2.468])for(const z of [-1.249,.211])box(p,coal,x,2.285,z,.06,1.025,.063)
  for(let i=0;i<9;i++)box(p,oak,1.324+i*.153,2.813,-.521,.085,.095,1.686)
  plant(p,1.857,1.783,-.427,.799,0x875328)
  for(let i=0;i<4;i++){
    const z=1.718-i*.275,h=.062+i*.052
    box(p,sand,1.476,h/2,z,1.338,h,.289)
    box(p,lamp,1.476,h*.8,z+.145,1.23,.013,.012)
  }
  // Infinity pool, natural tile joints and outdoor lighting.
  for(let i=0;i<5;i++)box(p,0xc39064,.109,.241,.414+i*.223,.845,.04,.208)
  box(p,0x007b94,-1.398,.205,1.134,2.633,.343,1.035,.018)
  for(const x of [-2.752,-.045])box(p,ivory,x,.313,1.137,.087,.157,1.075)
  for(const z of [.612,1.657])box(p,ivory,-1.389,.33,z,2.73,.124,.067)
  box(p,'!#52e1ee',-1.395,.285,1.698,2.716,.024,.014)
  const water=new T.MeshStandardMaterial({color:0x0bb6d1,roughness:.097,metalness:.16,emissive:0x007b9b,emissiveIntensity:.4})
  box(root,water,-1.391,.374,1.136,2.621,.037,.934)
  const glints=[]
  for(let i=0;i<10;i++){
    const m=box(root,i%2?'!#5ce5ed':'!#83f2f1',-2.486+(i*23%10)*.237,.395,.737+(i*13%9)*.093,.197,.004,.014)
    m.rotation.y=.1*sin(i);glints.push(m)
  }
  plant(p,2.408,.227,.877,1.307,0x657062)
  for(const x of [-2.818,.497,2.589]){
    box(p,coal,x,.318,1.436,.078,.217,.091)
    box(p,lamp,x,.448,1.436,.081,.10,.087)
    box(p,brass(),x,.505,1.436,.087,.022,.094)
  }
  bake(p)
  return (t,index)=>{
    const active=Number(index)===1
    water.color.setHex(active?0x1681b0:0x0bb6d1)
    water.emissiveIntensity=.46+.13*cos(t*1.7)
    glints.forEach((m,i)=>{m.scale.x=.64+.47*sin(1.455*t+i*.877);m.position.z=.737+(i*13%9)*.093+.04*cos(t+i)})
  }
}

function workshop(root){
  const p=group(root)
  const graphite=0x222b2f,cream=0xeee0bf,wood=[0xbd733d,0xbd7c44,0xcc8f51,0xc38450],oakDark=0x7b4023
  box(p,walnut,0,1.631,-.896,5.012,3.26,.412,.03)
  box(p,oakDark,0,3.233,-.541,5.03,.106,.93,.021)
  box(p,walnut,0,.131,-.557,4.799,.262,.68)
  // Parallel oak flutes catch the light in the central illuminated niche.
  for(let i=0;i<45;i++)box(p,wood[i%4],-1.375+.063*i,1.671,-.653,.048,1.062,.09)
  for(const x of [-2.037,2.037]){
    box(p,0x562d18,x,1.66,-.437,.937,3.063,.695)
    for(let i=0;i<11;i++)box(p,wood[(i+2)%4],x-.395+i*.079,1.664,-.073,.069,3.022,.081)
    for(const dx of [-.41,.41])box(p,oakDark,x+dx,1.663,-.009,.048,3.04,.079)
    box(p,brass(),x*.852,1.457,.022,.027,.737,.116)
    box(p,0x392019,x,2.439,-.009,.842,.018,.02)
  }
  for(const x of [-1.51,1.51]){
    box(p,walnut,x,1.66,-.435,.121,3.12,.85)
    box(p,honey,x*.955,1.68,-.477,.02,1.122,.039)
  }
  box(p,0x442718,0,.64,-.377,2.93,1.104,.791)
  for(let i=0;i<4;i++){
    const x=-1.068+.712*i
    box(p,wood[i],x,.647,.037,.696,.994,.058,.012)
    for(const j of [-1,1])box(p,oak,x+j*.313,.651,.074,.048,.942,.021)
    for(const j of [-1,1])box(p,oak,x,.654+j*.449,.074,.631,.048,.022)
    box(p,brass(),x,1.019,.112,.293,.027,.055)
  }
  box(p,ivory,0,1.21,-.266,2.942,.094,.94,.016)
  box(p,honey,0,1.132,.095,2.836,.018,.021)
  for(const x of [-.975,0,.975]){
    box(p,0x6e462a,x,2.688,-.332,.958,.994,.663,.011)
    box(p,sage,x,2.69,.021,.949,.971,.059,.016)
    box(p,brass(),x,2.328,.085,.31,.025,.041)
  }
  box(p,lamp,0,2.18,-.166,2.836,.033,.117)
  box(p,oakDark,.536,1.756,-.441,1.724,.052,.324)
  for(let i=0;i<4;i++){
    const x=.049+i*.344,h=.202+(i%2)*.067
    cyl(p,i%2?ivory:0x966443,x,1.786+h/2,-.406,.091,h,.081,11)
    cyl(p,oakDark,x,1.79+h,-.406,.099,.038,.101,12)
  }
  // Brushed metal spout over the deep ceramic sink.
  box(p,graphite,.416,1.269,-.181,.854,.018,.413,.009)
  box(p,0x7d9592,.416,1.28,-.18,.791,.012,.343)
  const pipe=steel()
  cyl(p,pipe,.152,1.414,-.44,.024,.312)
  const bend=hoop(p,pipe,.152,1.577,-.323,.118,.024,22);bend.rotation.y=Math.PI/2
  cyl(p,pipe,.151,1.532,-.208,.025,.107)
  box(p,pipe,.153,1.343,-.439,.173,.021,.021)
  plant(p,1.126,1.254,-.076,.547,coal)
  // Sliding sample drawer with joinery, shallow organiser and graded swatches.
  const drawer=group(root,-.901,1.29,-.244)
  box(drawer,oakDark,0,0,0,.889,.075,.522,.014)
  for(let i=0;i<5;i++)box(drawer,[chalk,0xbcb9ab,oak,walnut,sage][i],-.328+i*.163,.063,0,.142,.079,.461,.015)
  box(drawer,oak,0,.052,.263,.894,.14,.068)
  box(drawer,brass(),0,.052,.314,.288,.035,.065)
  bake(drawer)
  // Display island, statement stone top and pendant fittings.
  box(p,graphite,-.21,.098,1.057,2.809,.196,.711)
  box(p,0x462213,-.21,.597,1.054,2.998,.988,.866)
  const fronts=[]
  for(let i=0;i<3;i++){
    const x=-1.19+i*.981
    const m=new T.MeshStandardMaterial({color:sage,roughness:.42,metalness:.091})
    fronts.push(m)
    for(let j=0;j<2;j++){
      const y=.363+.483*j
      box(root,m,x,y,1.512,.958,.453,.067,.023)
      box(p,brass(),x,y+.133,1.58,.339,.035,.065)
    }
  }
  box(p,ivory,-.215,1.129,1.07,3.19,.104,1.054,.026)
  box(p,ivory,1.328,.565,1.071,.096,1.128,1.049,.017)
  for(let i=0;i<12;i++)box(p,wood[i%4],1.383,.604,.67+.069*i,.026,.923,.045)
  // A freestanding display of real material boards.
  const swatches=[]
  for(let i=0;i<6;i++){
    const sw=group(root,-1.016,1.207,1.14)
    box(sw,[0xffefe0,0x253642,oak,0xb99768,0x72917a,0x8d4834][i],0,i*.028,-.273,.222,.026,.665,.008)
    swatches.push(sw)
  }
  cyl(p,brass(),-1.016,1.379,1.14,.053,.034)
  for(const x of [-.838,.527]){
    cyl(p,graphite,x,3.246,.527,.125,.079)
    rod(p,graphite,[x,3.239,.565],[x,3.239,-.34],.042)
    cyl(p,brass(),x,2.91,.553,.012,.58,.012,9)
    cyl(p,graphite,x,2.537,.553,.073,.211,.239,24)
    cyl(p,lamp,x,2.422,.553,.223,.025)
  }
  plant(p,2.139,0,1.103,1.687,0xb27241)
  bake(p)
  return (t,index)=>{
    const open=Number(index)===1
    drawer.position.z=-.135+.135*(1+sin(t*.76))
    swatches.forEach((v,i)=>{v.rotation.y=-.609+(i-2.5)*(.246+.023*sin(t*.91))})
    for(const color of fronts)color.color.setHex(open?0x925131:sage)
  }
}

function city(root){
  const p=group(root),beacons=[],bands=[]
  const cold=0x123767,aluminium=0xaec6e1,obsidian=0x102440
  function tower(x,z,w,d,h,tier,seed){
    const b=group(p,x,0,z)
    const trim=tier===1?0xceb28b:aluminium
    const frame=paint(trim,.47)
    const floors=Math.round(h/.185)
    const step=h/floors
    box(b,obsidian,0,h*.5,0,w,h,d)
    for(let j=0;j<4;j++){
      const face=group(b);face.rotation.y=j*Math.PI/2
      const side=j%2?d:w,edge=(j%2?w:d)*.5
      const span=side-.091,cols=Math.round(span/.168),pitch=span/cols
      box(face,cold,0,h*.5,edge+.004,side-.034,h-.019,.014)
      for(let i=0;i<cols;i++){
        const cx=pitch*((i+.5)-cols/2)
        const v=Math.cos((i+j*4+seed)*1.745)
        box(face,[0x2b5c8c,0x163e74,0x255389,0x427297,0x194e89][(i+seed+j)%5],cx,h*.5,edge+.015,pitch-.013,h-.045,.013)
        for(let n=1;n<floors;n++){
          const cycle=Math.sin(n*4321.17+i*145.021+seed*48.352+j*44.038)
          const tint=cycle>.883?(n%3===0?honey:lamp):cycle<-.858?'!#89cdff':null
          if(tint)box(face,tint,cx,(n+.475)*step,edge+.023,pitch-.043,step*.47,.009)
          else if(cycle>.46&&v>.3)box(face,0x6298c0,cx,(n+.45)*step,edge+.023,pitch-.03,step*.72,.008)
        }
      }
      for(let col=0;col<=cols;col++){
        const cx=pitch*col-span/2
        box(face,col%3===0?frame:0x7ba1b9,cx,h*.5,edge+.042,col%3===0?.025:.013,h,.052)
      }
      for(let n=1;n<floors;n++){
        const heavy=n%6===0
        box(face,heavy?frame:0x142d49,0,n*step,edge+.038,side+.046,heavy?.053:.018,heavy?.088:.039)
      }
      for(const s of [-1,1])box(face,frame,s*(side/2-.019),h*.5,edge+.033,.061,h,.085)
    }
    box(b,frame,0,h+.053,0,w+.138,.103,d+.138,.018)
    box(b,coal,0,h+.128,0,w-.118,.097,d-.118)
    box(b,ice,0,h+.168,0,w-.106,.022,d-.106)
    box(b,frame,0,h+.198,0,w-.167,.042,d-.167)
    if(tier===2){
      const top=h+.206
      for(let i=0;i<3;i++){
        const y=top+i*.164,sc=1-i*.192
        box(b,steel(),0,y+.067,0,w*sc*.698,.137,d*sc*.68)
        box(b,ice,0,y+.146,0,w*sc*.648,.021,d*sc*.654)
      }
      cyl(b,steel(),0,top+.753,0,.019,.557,.085,11)
      cyl(b,ice,0,top+1.114,0,.012,.219,.017,7)
      const m=new T.MeshBasicMaterial({color:0xff3857})
      const tip=ball(root,m,x,top+1.241,z,.046,.046,.046,8)
      beacons.push(tip)
    }else{
      for(let m=0;m<2;m++)box(b,paint(0x758da6,.46),w*(m-.5)*.317,h+.282,0,w*.248,.134,d*.473)
    }
    const band=group(root,x,.15,z)
    for(let f=0;f<4;f++){
      const rail=group(band)
      rail.rotation.y=f*Math.PI/2
      box(rail,ice,0,0,(f%2?w:d)/2+.083,(f%2?d:w)+.122,.033,.021)
    }
    bake(band)
    bands.push({band,h,seed})
  }
  tower(-.286,-.399,1.406,1.357,4.371,2,3)
  tower(1.204,.092,1.071,1.146,3.029,1,12)
  tower(-1.513,.201,.863,.93,2.693,1,16)
  tower(-.389,.913,.966,.758,1.668,0,17)
  // Glazed ground-floor entrance projecting from the main facade.
  box(p,0x367091,.592,.355,.855,.826,.710,1.117)
  for(let i=0;i<6;i++)box(p,steel(),.192+i*.159,.344,1.423,.021,.676,.032)
  for(const y of [.059,.322,.684])box(p,brass(),.596,y,1.463,.868,.029,.068)
  box(p,steel(),.582,.72,.906,1.033,.085,1.264,.021)
  box(p,honey,.604,.659,1.49,.925,.032,.049)
  for(let i=0;i<6;i++)box(p,0x8cb4d6,.163+i*.164,.775,.933,.082,.034,1.113)
  for(let j=0;j<3;j++)box(p,0x98aac5,.594,.017*(3-j),1.532+j*.093,1.091,.034*(3-j),.112)
  for(const x of [-1.216,1.363]){
    for(let i=0;i<3;i++)cyl(p,steel(),x+i*.126,.189,1.173,.017,.378,.021,8)
    for(let i=0;i<3;i++)ball(p,lamp,x+i*.126,.382,1.173,.034,.034,.034,8)
  }
  bake(p)
  return (time,index)=>{
    const phase=Number(index)===1?.47:0
    for(const {band,h,seed} of bands){
      const f=(time*.119+seed*.173+phase)%1
      band.position.y=.158+f*(h-.238)
      band.visible=f<.95
      band.scale.y=Math.max(.06,Math.min(1,16*f,16*(.95-f)))
    }
    beacons.forEach(m=>m.scale.setScalar(.026+.03*Math.pow(.5+.5*cos(time*4.84),6)))
  }
}

export function architecture(key,root){
  if(key==='estate')return villa(root)
  if(key==='services')return workshop(root)
  if(key==='consult')return city(root)
  return ()=>{}
}
