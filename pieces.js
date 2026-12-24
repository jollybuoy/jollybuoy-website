
 import {T,mesh,box,ball,cyl,hoop,group,rod,paint} from './kit.js'
 export {pieces,plane}
 const {PI,sin,cos}=Math
 function curve(p,c,pts,r=.025){
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),32,r,8)
   return mesh(p,g,c)
 }
 function lathe(p,col,pts,segments=58){
   return mesh(p,new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),segments),col)
 }
 function foil(p,col,pts,d){
   const shape=new T.Shape(pts.map(a=>new T.Vector2(...a)))
   const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSegments:2,bevelSize:.012,bevelThickness:.01})
   return mesh(p,geo,col)
 }
 function plane(p){
   const base=group(p)
   const white=paint(0xf0f5ff,.22),blue=paint(0x0555cf,.31),dark=paint(0x101a2c,.22),metal=paint(0xa3b4ca,.54)
   const pts=[[.001,-3.6],[.113,-3.34],[.29,-2.55],[.38,-1.84],[.4,-1.50],[.40,2.04],[.37,2.35],[.32,2.56],[.26,2.68],[.19,2.78],[.10,2.85],[.001,2.87]]
   const hull=lathe(base,white,pts);hull.rotation.z=-PI/2
   ball(base,dark,2.43,.184,0,.193,.107,.268,24)
   for(const n of [-1,1]){
     const wing=foil(base,white,[[.56,.24],[-1.19,3.18],[-1.55,3.42],[-1.76,3.42],[-1.05,.88],[-1.21,.3]],.055)
     wing.rotation.x=n*1.48;wing.position.y=-.175
     const tail=foil(base,white,[[-2.39,.09],[-3.26,1.36],[-3.51,1.33],[-3.22,.09]],.048)
     tail.rotation.x=n*1.44;tail.position.y=.125
     rod(base,blue,[-1.61,.161,n*3.36],[-1.79,.50,n*3.56],.055)
     ball(base,n<0?'!#f64125':'!#14ffa2',-1.61,.17,n*3.4,.06)
     box(base,metal,-.16,-.25,1.26*n,.75,.38,.086,.04)
     const pod=group(base,.002,-.511,n*1.27)
     pod.rotation.z=-PI/2
     lathe(pod,blue,[[.18,-.57],[.286,-.23],[.318,.1],[.31,.53],[.285,.57],[.254,.56]])
     cyl(pod,dark,0,.544,0,.266,.064)
     cyl(pod,metal,0,-.6,0,.176,.16,.123)
     hoop(pod,metal,0,.557,0,.286,.028).rotation.x=PI/2
     ball(pod,metal,0,.572,0,.081,.07,.081)
     for(let i=0;i<17;i++)ball(base,dark,1.88-i*.227,.083,n*(.39-(i>15?.01:0)),.047,.062,.023,8)
     box(base,blue,-.01,-.09,n*.39,3.84,.043,.009)
     for(let i of [-1.97,2.05])box(base,metal,i,.045,n*(i>0?.397:.372),.13,.292,.016,.008)
   }
   const fin=foil(base,blue,[[-3.29,.03],[-3.37,1.48],[-3.06,1.45],[-2.20,.48],[-1.94,.28]],.086)
   fin.position.z=-.043
   rod(base,0x43deff,[-3.35,.81,-.066],[-2.74,.7,-.066],.05)
   rod(base,0x43deff,[-3.35,.81,.066],[-2.74,.7,.066],.05)
   return base
 }
 function pieces(key,p){
   const brass=paint(0xd69645,.67),silver=paint(0xbecdda,.68),dark=paint(0x171928,.45),cream=paint(0xfff1d5,.17)
   if(key==='travel'){
    const a=plane(p)
    return t=>{a.rotation.set(.1*sin(t),-.44,.13+.04*sin(t));a.position.y=.17*sin(t*1.45)}
   }
   if(key==='food'){
     const g=group(p)
     const teal=paint(0x17534e,.28)
     lathe(p,cream,[[0,.035],[1,.035],[1.62,.153],[1.72,.2],[1.70,.25],[1.46,.21],[.84,.117],[0,.12]])
     hoop(p,brass,0,.254,0,1.668,.016,88).rotation.x=Math.PI/2
     lathe(g,teal,[[0,.12],[.55,.12],[.57,.20],[.73,.24],[.94,.44],[1.05,.72],[1.095,1.04],[1.096,1.28],[1.07,1.31],[1,1.31],[1,1.16],[0,1.16]])
     hoop(g,brass,0,1.302,0,1.06,.026,88).rotation.x=PI/2
     lathe(g,cream,[[.964,1.14],[1.02,1.294],[1.045,1.31],[1,1.317],[.98,1.3],[.946,1.14]])
     cyl(g,0x89451e,0,1.208,0,.98,.060,.96,80)
     hoop(g,0xe2a76e,0,1.242,0,.91,.026,70).rotation.x=PI/2
     curve(g,teal,[[1,1.13,0],[1.45,1.20,0],[1.655,.946,0],[1.40,.54,0],[.92,.476,0]],.103)
     for(let i=0;i<7;i++){
       const z=.49-i*.139,w=(7-i)/7
       for(const side of [-1,1]){
         const o=ball(g,cream,side*(.13+.22*w),1.246,z,.12+.152*w,.012,.066)
         o.rotation.y=-side*(.27+i*.046)
       }
     }
     curve(g,cream,[[0,1.25,.72],[.03,1.257,.05],[0,1.258,-.58]],.024)
     for(let j=0;j<8;j++){
       const a=1+j*.171
       const bean=group(p,1.38*cos(a),.288,1.38*sin(a));bean.rotation.y=j*1.53
       ball(bean,0x55291a,0,0,0,.145,.092,.102,18)
       curve(bean,0x201107,[[-.123,.047,0],[-.043,.091,-.014],[.043,.091,.014],[.123,.049,0]],.011)
     }
     return (t,n)=>{g.rotation.y=-.06+.2*sin(t*.8);teal.color.set(n?0x923d26:0x17534e)}
   }
   if(key==='fitness'){
    const weight=group(p)
    weight.rotation.z=.19;weight.rotation.y=-.20
    const rubber=paint(0x222938,.29),lime=paint(0xb2f136,.17)
    rod(weight,silver,[-2.9,0,0],[2.9,0,0],.2,40)
    for(let i=0;i<36;i++)hoop(weight,dark,-1.05+i*.06,0,0,.204,.009,18).rotation.y=PI/2
    for(let i of [-1,1]){
      for(let j=0;j<3;j++){
       const a=group(weight,i*(1.22+j*.5),0,0)
       a.rotation.z=PI/2
       const r=1.09-j*.059
       cyl(a,rubber,0,0,0,r,.395,r,12)
       cyl(a,lime,0,0,0,r+.009,.062,r+.009,12)
       for(let sign of [-1,1])cyl(a,dark,0,sign*.202,0,r-.09,.065,r-.095,12)
       hoop(a,lime,0,-i*.24,0,r*.76,.018,48).rotation.x=PI/2
      }
      rod(weight,silver,[i*2.46,0,0],[i*2.72,0,0],.33,32)
      rod(weight,dark,[i*2.86,0,0],[i*2.92,0,0],.145)
    }
    return(t,n)=>{weight.rotation.x=t*.34;weight.rotation.z=.20*sin(.9*t);lime.color.set(n?0xff8060:0xb2f136)}
   }
   if(key==='beauty'){
    const rose=paint(0xe79572,.32)
    for(let i=0;i<2;i++){
     const bottle=group(p,i?-1.13:.60,0,i?.17:0)
     if(i)bottle.scale.setScalar(.715)
     lathe(bottle,i?cream:rose,[[0,0],[.7,.0],[.78,.08],[.78,1.78],[.76,1.9],[.68,1.97],[.31,2.11],[.31,2.21],[0,2.21]],80)
     for(let j=0;j<40;j++){
       const a=2*PI*j/40
       rod(bottle,i?cream:rose,[.763*cos(a),.13,.763*sin(a)],[.763*cos(a),1.83,.763*sin(a)],.037)
     }
     cyl(bottle,brass,0,2.16,0,.34,.22)
     cyl(bottle,i?dark:brass,0,2.51,0,.48,.534)
     cyl(bottle,brass,0,2.8,0,.47,.04)
     for(let y of [.123,1.839])hoop(bottle,brass,0,y,0,.784,.023).rotation.x=PI/2
     const med=group(bottle,0,.97,.775)
     med.rotation.y=.1
     ball(med,brass,0,0,0,.49,.49,.14,48)
     hoop(med,cream,0,0,.092,.362,.012)
     for(let j=0;j<5;j++){const a=2*PI*j/5;ball(med,cream,.123*sin(a),.123*cos(a),.14,.044,.105,.01).rotation.z=-a}
    }
    return(t,n)=>{rose.color.set(n?0x8f536c:0xe79572)}
   }
 }

