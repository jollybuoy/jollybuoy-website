// A miniature courier for a +Y world. The drive wheels face +X and sit on y = 0.
export function makeCourier(T) {
  const pi = Math.PI, {sin, cos} = Math;
  const v = (x,y,z) => new T.Vector3(x,y,z);
  function part(name, parent, x=0, y=0, z=0) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x,y,z);
    if (parent) parent.add(g);
    return g;
  }
  const group = part('Courier');
  const frame = part('Suspension', group);
  const head = part('Helmet and face', frame, .028,1.144,0);
  const enamel = (color, roughness=.42, metalness=.06, emissive=0) =>
    new T.MeshStandardMaterial({color, roughness, metalness, emissive});
  const glow = color => new T.MeshBasicMaterial({color, toneMapped:false});
  const tyre = enamel(0x131926,.78);
  const rubber = enamel(0x252f46,.66);
  const steel = enamel(0xafc2d3,.31,.55);
  const chrome = enamel(0xedf6ff,.22,.38);
  const orange = enamel(0xff541c,.29,.16,0x361002);
  const pumpkin = enamel(0xff8e22,.31,.1,0x371401);
  const trim = enamel(0xa63218,.48);
  const cargo = enamel(0xff482c,.34,.08,0x6e1805);
  const navy = enamel(0x17284d,.71);
  const blue = enamel(0x125afe,.32,.13,0x03124e);
  const cobalt = enamel(0x1037a3,.28,.12,0x020c30);
  const visor = enamel(0x06346a,.15,.33,0x001337);
  const skin = enamel(0xffac78,.64,0,0x401300);
  const freckles = enamel(0xdd6844,.69);
  const cream = enamel(0xfff5da,.49,.04,0x221808);
  const white = glow(0xfff9ed), light = glow(0xfff1ac);
  const cyan = glow(0x6fe4ff), red = glow(0xff3432);

  // Batch shapes with the same finish on each independently moving part.
  const batches = new Map();
  function add(parent, material, geometry, x=0,y=0,z=0) {
    if (!batches.has(parent)) batches.set(parent,new Map());
    const byFinish = batches.get(parent);
    if (!byFinish.has(material)) byFinish.set(material,{pos:[],norm:[],idx:[]});
    const {pos,norm,idx} = byFinish.get(material);
    const base = pos.length / 3;
    const {position:p, normal:n} = geometry.attributes;
    for (let i=0; i<p.count; i++) {
      pos.push(p.getX(i)+x, p.getY(i)+y, p.getZ(i)+z);
      norm.push(n.getX(i), n.getY(i), n.getZ(i));
    }
    for (const i of geometry.index.array) idx.push(base+i);
    geometry.dispose();
  }
  function oval(parent,m,x,y,z,rx,ry,rz,n=12,k=8) {
    add(parent,m,new T.SphereGeometry(1,n,k).scale(rx,ry,rz),x,y,z);
  }
  function block(parent,m,x,y,z,w,h,d,r=0,tilt=0) {
    const n = r ? 3 : 1;
    const g = new T.BoxGeometry(2,2,2,n,n,n);
    if (r) {
      const inner = v(w/2-r,h/2-r,d/2-r);
      const {position:p,normal:q} = g.attributes;
      const a = v(), b = v();
      for (let i=0;i<p.count;i++) {
        a.fromBufferAttribute(p,i);
        b.set(Math.sign(a.x),Math.sign(a.y),Math.sign(a.z)).multiply(inner);
        // Bevel the corners and supply smooth analytic normals for the enamel.
        for (const axis of ['x','y','z']) if (Math.abs(a[axis])<.9) a[axis]=0;
        a.normalize();
        b.addScaledVector(a,r);
        p.setXYZ(i,b.x,b.y,b.z);
        q.setXYZ(i,a.x,a.y,a.z);
      }
    } else g.scale(w/2,h/2,d/2);
    add(parent,m,g.rotateZ(tilt),x,y,z);
  }
  function rod(parent,m,a,b,r0,r1=r0,sides=10) {
    const axis = b.clone().sub(a);
    const g = new T.CylinderGeometry(r1,r0,axis.length(),sides);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),axis.normalize()));
    add(parent,m,g,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
  }
  function pipe(parent,m,points,r,steps=8,sides=6) {
    const path = new T.CatmullRomCurve3(points);
    add(parent,m,new T.TubeGeometry(path,steps,r,sides,false));
  }

  // Whitewall tyres, cast spokes and a fixed axle on either side of each hub.
  const wheelRadius = .17;
  const wheels = [-.52,.52].map((x,i)=>{
    const w = part(i?'Front wheel':'Rear wheel',group,x,wheelRadius,0);
    add(group,tyre,new T.TorusGeometry(.127,.043,8,24).scale(1,1,1.24),x,wheelRadius,0);
    rod(w,rubber,v(0,0,-.03),v(0,0,.03),.094,.094,24);
    rod(w,steel,v(0,0,-.047),v(0,0,.047),.037,.037,16);
    for (const s of [-1,1]) {
      add(w,chrome,new T.TorusGeometry(.092,.009,6,24),0,0,s*.033);
      add(group,cream,new T.TorusGeometry(.112,.004,4,24),x,wheelRadius,s*.051);
      for (let k=0;k<5;k++) {
        const angle = k*2*pi/5;
        block(w,steel,.06*cos(angle),.06*sin(angle),s*.035,.063,.016,.01,0,angle-.23);
      }
      rod(w,pumpkin,v(0,0,s*.047),v(0,0,s*.052),.023,.019,10);
    }
    return w;
  });

  // Drive train, rear shell, low step and saddle.
  const panel = (...args) => block(frame,...args);
  const bead = (...args) => oval(frame,...args);
  const strut = (...args) => rod(frame,...args);
  panel(rubber,-.376,.19,0,.374,.097,.174,.039,.145);
  panel(steel,-.393,.181,.089,.302,.058,.026,.012,.145);
  panel(rubber,.039,.203,0,.624,.066,.368,.026);
  panel(orange,.065,.205,0,.62,.04,.38,.018);
  panel(rubber,.082,.233,0,.418,.018,.343,.007);
  bead(orange,-.34,.354,0,.316,.154,.209,20,12);
  panel(orange,-.179,.365,0,.225,.213,.308,.056,.14);
  panel(trim,-.204,.48,0,.46,.066,.306,.028);
  panel(rubber,-.18,.516,0,.454,.085,.326,.04,-.03);
  panel(steel,-.487,.505,0,.363,.034,.301,.015);
  panel(trim,-.604,.42,0,.089,.067,.165,.022);
  panel(red,-.642,.426,0,.054,.052,.146,.021);
  for (const s of [-1,1]) {
    bead(pumpkin,-.357,.36,.148*s,.231,.104,.077,16,8);
    for (let k=0;k<3;k++) {
      panel(trim,-.433+.032*k,.36,s*.224,.013,.062,.008,0,-.31);
    }
    panel(cream,-.254,.37,s*.217,.075,.014,.009,0,.09);
    strut(steel,v(.52,.17,.061*s),v(.348,.503,.061*s),.019,.023);
    strut(rubber,v(.52,.17,.061*s),v(.444,.316,.061*s),.027,.025);
    strut(chrome,v(.52,.17,.075*s),v(.52,.17,.092*s),.019);
  }

  // Curved front mudguard above the tyre, with a narrow painted pinstripe.
  const mudguard = (metal,radius,width,span)=>{
    const g = new T.TorusGeometry(radius,width,8,16,2.32);
    g.scale(1,1,span/width).rotateZ(.72);
    add(frame,metal,g,.52,.17,0);
  };
  mudguard(orange,.197,.024,.087);
  mudguard(cream,.218,.005,.03);
  panel(orange,.345,.42,0,.113,.458,.343,.054,.248);
  panel(pumpkin,.401,.43,0,.046,.375,.144,.021,.248);
  panel(cream,.419,.441,0,.019,.322,.026,.008,.248);
  strut(steel,v(.303,.569,0),v(.28,.722,0),.033);
  strut(rubber,v(.293,.706,-.218),v(.293,.706,.218),.018);
  bead(orange,.313,.712,0,.104,.077,.148,16,10);
  strut(steel,v(.383,.717,0),v(.425,.717,0),.072,.067,20);
  strut(white,v(.424,.717,0),v(.432,.717,0),.056,.054,20);
  bead(light,.432,.717,0,.019,.05,.05);
  for (const s of [-1,1]) {
    bead(light,.395,.524,s*.123,.014,.039,.015);
    strut(rubber,v(.292,.706,s*.178),v(.292,.706,s*.237),.023);
    strut(steel,v(.302,.72,s*.136),v(.326,.821,s*.254),.007);
    bead(rubber,.33,.831,s*.259,.02,.032,.036);
    bead(chrome,.317,.831,s*.259,.009,.026,.029);
  }

  // Insulated delivery pack, reflective seams, and a winged parcel insignia.
  const bx = -.474;
  panel(rubber,bx,.545,0,.38,.047,.405,.02);
  panel(cargo,bx,.696,0,.389,.294,.414,.033);
  panel(trim,bx,.816,0,.396,.023,.422,.011);
  panel(orange,bx,.854,0,.41,.064,.431,.026);
  panel(pumpkin,bx,.886,0,.35,.007,.054,.003);
  panel(white,bx,.8,0,.392,.011,.417,.005);
  panel(steel,-.668,.781,0,.015,.062,.064,.006);
  for (const s of [-1,1]) {
    const z=.209*s;
    panel(cream,bx+.023,.682,z,.105,.083,.009,.004,.16);
    panel(pumpkin,bx+.024,.709,z+.006*s,.019,.042,.006,0,.16);
    for (let j=0;j<3;j++) {
      panel(white,bx-.083+j*.01,.706-j*.023,z,.078-j*.015,.012,.009,0,.16);
    }
  }

  // The knees tuck in at the leg shield. The rider leans into the grips.
  bead(navy,-.125,.6,0,.123,.097,.144);
  strut(navy,v(-.122,.598,0),v(-.047,.845,0),.119,.141,16);
  bead(navy,-.05,.835,0,.139,.101,.142,16,8);
  strut(blue,v(-.114,.618,0),v(-.107,.641,0),.124,.126,16);
  strut(skin,v(-.033,.869,0),v(-.001,.985,0),.075,.067,14);
  bead(blue,-.062,.914,0,.134,.048,.142);
  bead(cobalt,-.148,.88,0,.089,.086,.122);
  for (const s of [-1,1]) {
    const hip = v(-.136,.594,.093*s), knee=v(.122,.487,.139*s);
    const ankle=v(.084,.292,.146*s);
    bead(rubber,hip.x,hip.y,hip.z,.081,.081,.081);
    strut(rubber,hip,knee,.081,.062);
    bead(rubber,knee.x,knee.y,knee.z,.063,.063,.063);
    strut(rubber,knee,ankle,.062,.046);
    strut(blue,v(.092,.317,.145*s),v(.096,.338,.144*s),.05);
    panel(cream,.125,.253,.142*s,.188,.026,.105,.012);
    panel(cobalt,.12,.285,.142*s,.17,.058,.106,.024);
    bead(blue,.179,.277,.142*s,.047,.027,.053,10,6);
    panel(white,.133,.283,.195*s,.052,.011,.006,0,.24);
    const shoulder=v(-.058,.84,.127*s), elbow=v(.056,.698,.175*s);
    const hand=v(.268,.706,.189*s);
    bead(blue,shoulder.x,shoulder.y,shoulder.z,.075,.073,.071);
    strut(blue,shoulder,elbow,.071,.053);
    strut(cream,v(-.003,.773,.15*s),v(.01,.757,.155*s),.066,.064);
    bead(navy,elbow.x,elbow.y,elbow.z,.057,.058,.055);
    strut(navy,elbow,hand,.055,.037);
    strut(blue,v(.192,.703,.185*s),v(.218,.704,.186*s),.047,.044);
    bead(rubber,hand.x,hand.y,hand.z,.055,.044,.039);
    bead(cobalt,.267,.736,.19*s,.037,.015,.031,10,6);
  }

  // Open-face jet helmet with a cutaway shell, raised visor and cheek pads.
  const face = (...args) => oval(head,...args);
  face(skin,.034,-.052,0,.161,.166,.157,20,12);
  face(skin,.192,-.075,0,.025,.021,.025);
  for (const s of [-1,1]) {
    face(tyre,.18,-.051,.064*s,.009,.021,.012,10,8);
    face(white,.188,-.044,.067*s,.004,.006,.005,8,6);
    face(freckles,.16,-.09,.088*s,.008,.012,.021,10,6);
    face(rubber,-.01,-.067,s*.156,.082,.093,.046);
  }
  pipe(head,trim,[v(.176,-.119,-.034),v(.176,-.13,0),v(.176,-.119,.034)],.0048);
  const shell = (m,rx,ry,rz,start,end,a,b,n=24,k=8) =>
    add(head,m,new T.SphereGeometry(1,n,k,start,end-start,a,b-a).scale(rx,ry,rz));
  shell(blue,.214,.212,.208,0,pi*2,0,pi/2);
  shell(cobalt,.214,.212,.208,-1.94,1.94,pi/2,2.24,24,5);
  shell(rubber,.215,.213,.209,-1.94,1.94,2.205,2.277,24,2);
  // A pair of slim ivory borders frames the orange racing stripe over the dome.
  const stripe = (m,r,width)=>{
    const g = new T.SphereGeometry(1,28,4,pi,pi,pi/2-width,2*width);
    g.rotateX(pi/2).scale(r,r-.002,r-.006);
    add(head,m,g);
  };
  stripe(cream,.216,.218);
  stripe(pumpkin,.218,.13);
  shell(visor,.225,.218,.214,1.51,2*pi-1.51,1.125,1.597,24,5);
  shell(cyan,.226,.219,.215,1.74,3.49,1.553,1.584,20,1);
  shell(cyan,.226,.219,.215,2.31,2.44,1.208,1.446,3,3);
  shell(white,.226,.219,.215,2.49,2.54,1.211,1.383,2,3);
  for (const s of [-1,1]) {
    rod(head,rubber,v(.017,-.014,.19*s),v(.017,-.014,.218*s),.05,.045,16);
    rod(head,steel,v(.017,-.014,.218*s),v(.017,-.014,.222*s),.031,.029,16);
    rod(head,pumpkin,v(.017,-.014,.222*s),v(.017,-.014,.226*s),.019,.017,12);
  }

  for (const [parent,materials] of batches) {
    for (const [finish,{pos,norm,idx}] of materials) {
      const g = new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
      g.setIndex(idx);
      const mesh = new T.Mesh(g,finish);
      mesh.castShadow = true;
      parent.add(mesh);
    }
  }
  batches.clear();

  let lastT, roll = 0;
  function animate(t,speed=0) {
    const dt = lastT === undefined ? 0 : Math.max(0,t-lastT);
    lastT=t;
    roll = (roll-speed*dt/wheelRadius) % (2*pi);
    for (const w of wheels) w.rotation.z=roll;
    const moving = Math.min(1,Math.abs(speed)/5);
    const bounce = moving*(.004*sin(roll*2)+.0025*sin(roll*3+t));
    frame.position.y = bounce;
    head.position.y = 1.144 - bounce*.45 + .002*sin(t*3);
    head.rotation.y = -.115 + .085*sin(1.7*t) - .115*(1-moving)*sin(2.3*t);
    head.rotation.z = -.055*moving + .014*sin(2.8*t) - bounce*2;
  }
  return {group,animate};
}
