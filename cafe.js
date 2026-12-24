// Local axes: Y up, display windows on +Z and +X. Each course pivots at ground level.
export function makeCafe(T) {
  const shop = new T.Group();
  shop.name = "Harbour café";
  const pi = Math.PI, tau = 2 * pi;
  const course = name => {
    const g = new T.Group();
    g.name = name;
    shop.add(g);
    return g;
  };
  const enamel = (color, roughness = .55, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const light = color => new T.MeshBasicMaterial({ color, toneMapped: false });
  const night = enamel(0x071725, .33, .21), petrol = enamel(0x10394c, .34, .16);
  const teal = enamel(0x206378, .39, .14), brass = enamel(0xf6b56b, .32, .48);
  const copper = enamel(0xbb642f, .46, .26), wood = enamel(0x9d4823);
  const oak = enamel(0xdb8341), cocoa = enamel(0x401c13), linen = enamel(0xffedcc);
  const mandarin = enamel(0xff6523), milk = enamel(0xfff6dc, .42);
  const leaf = enamel(0x228365), lime = enamel(0x8ebd58);
  const honey = light(0xffb44f), peach = light(0xff8831), butter = light(0xffda85);
  const incandescent = light(0xfff4ce), aqua = light(0x62f7ff);

  // Indexed primitives only, with local geometry sharing for the smallest details.
  const cube = new T.BoxGeometry(1, 1, 1);
  const orb = new T.SphereGeometry(1, 10, 7);
  const place = (g, geometry, material, x, y, z, sx=1, sy=1, sz=1) => {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    g.add(m);
    return m;
  };
  const box = (g, mat, x, y, z, w, h, d) => place(g, cube, mat, x,y,z, w,h,d);
  const egg = (g, mat, x, y, z, w, h, d) => place(g, orb, mat, x,y,z, w,h,d);
  const drum = (g, mat, x, y, z, rTop, rBase, h, n=16) =>
    place(g, new T.CylinderGeometry(rTop,rBase,h,n), mat, x,y,z);
  const hoop = (g, mat, x,y,z, radius,tube, arc=tau, n=40) =>
    place(g, new T.TorusGeometry(radius,tube,7,n,arc), mat, x,y,z);
  const rim = (g, mat, x,y,z, r,t) => {
    const m = hoop(g, mat, x,y,z,r,t);
    m.rotation.x = pi/2;
    return m;
  };
  const beam = (g, mat, p, q, w, depth=w) => {
    const dx=q[0]-p[0], dy=q[1]-p[1];
    const m=box(g,mat,(p[0]+q[0])/2,(p[1]+q[1])/2,p[2],Math.hypot(dx,dy),w,depth);
    m.rotation.z=Math.atan2(dy,dx);
    return m;
  };

  // Limestone entrance step and recessed brass threshold.
  const base=course("01 • Entrance");
  box(base,night,0,.034,-.115,3.18,.068,1.56);
  box(base,teal,0,.081,-.115,3.115,.042,1.495);
  box(base,oak,0,.112,-.14,3.02,.026,1.34);
  box(base,night,.896,.031,.759,1.11,.062,.346);
  box(base,petrol,.896,.078,.714,1.035,.043,.277);
  box(base,brass,.896,.099,.852,1.035,.012,.016);
  box(base,brass,.896,.059,.929,1.11,.011,.013);
  for(let i=0;i<8;i++) box(base,night,.587+.088*i,.104,.722,.055,.008,.156);

  // Warm interior, darker timber reveals and light strips give the room depth.
  const room=course("02 • Room");
  box(room,night,0,.743,-.793,3.055,1.272,.094);
  box(room,honey,0,.721,-.739,2.91,1.18,.023);
  box(room,petrol,-1.478,.733,-.161,.11,1.242,1.26);
  box(room,peach,-1.414,.742,-.174,.022,1.215,1.14);
  box(room,wood,0,.323,-.681,2.89,.405,.122);
  for(const x of [-1.34,-.24,.41,1.31]) box(room,wood,x,.932,-.713,.042,.87,.072);
  for(const x of [-.797,.874]) {
    box(room,cocoa,x,1.057,-.697,.717,.328,.071);
    box(room,night,x,1.057,-.656,.68,.295,.032);
    for(let i=0;i<3;i++) {
      box(room,butter,x-.084,1.14-.082*i,-.636,.383-.038*i,.019,.009);
      box(room,honey,x+.222,1.14-.082*i,-.636,.077,.019,.009);
    }
  }
  for(const y of [.537,.829]) {
    box(room,wood,-.525,y,-.621,1.629,.036,.208);
    box(room,brass,-.525,y,-.516,1.629,.021,.014);
    box(room,butter,-.525,y-.025,-.546,1.59,.017,.043);
    for(let i=0;i<9;i++) {
      const x=-1.202+i*.17, h=.126+(i%3)*.025;
      drum(room,[cocoa,linen,mandarin,teal][i%4],x,y+.018+h/2,-.612,.053,.053,h,10);
      drum(room,brass,x,y+.021+h,-.612,.058,.058,.029,10);
    }
  }
  // The passage to the right of the bar is backlit through tall fluted panes.
  for(let i=0;i<6;i++) {
    const z=-.622+.176*i;
    box(room,i%2?butter:honey,1.269,.863,z,.029,.952,.173);
    box(room,copper,1.29,.868,z-.084,.03,.965,.012);
  }
  box(room,oak,1.34,.532,-.153,.24,.053,1.16);
  for(let i=0;i<7;i++) {
    const h=.09+(i%3)*.055;
    drum(room,i%2?wood:cocoa,1.355,.557+h*.5,-.615+.16*i,.034,.046,h,10);
  }

  const bar=course("03 • Espresso bar");
  box(bar,wood,-.552,.338,.036,1.656,.429,.438);
  for(let i=0;i<18;i++) box(bar,oak,-1.322+i*.091,.33,.26,.058,.38,.034);
  box(bar,brass,-.552,.511,.28,1.67,.025,.023);
  box(bar,cocoa,-.552,.56,.039,1.738,.082,.53);
  box(bar,linen,-.552,.601,.039,1.738,.031,.532);
  box(bar,butter,-.552,.56,.308,1.688,.021,.009);
  // Espresso machine, gauges and portafilter.
  box(bar,petrol,-1.014,.766,-.022,.483,.284,.273);
  box(bar,brass,-1.014,.889,.026,.515,.069,.365);
  box(bar,night,-1.014,.671,.137,.456,.092,.181);
  box(bar,brass,-1.014,.645,.164,.478,.022,.211);
  for(const x of [-1.157,-1.014,-.871]) {
    drum(bar,milk,x,.823,.123,.036,.036,.029,12).rotation.x=pi/2;
    drum(bar,cocoa,x,.738,.153,.039,.029,.047,10);
  }
  for(let i=0;i<3;i++) drum(bar,linen,-1.168+.146*i,.969,.05,.043,.054,.093,12);
  for(const x of [-.479,-.323,-.167]) {
    drum(bar,milk,x,.696,.157,.065,.048,.152,14);
    drum(bar,mandarin,x,.697,.157,.064,.06,.056,14);
    drum(bar,night,x,.777,.157,.067,.069,.021,14);
  }
  box(bar,night,.095,.739,.147,.189,.163,.021).rotation.x=-.18;
  box(bar,brass,.095,.647,.136,.099,.07,.085);
  for(const x of [-1.106,-.593,-.083]) {
    drum(bar,cocoa,x,1.222,.195,.009,.009,.221,8);
    drum(bar,brass,x,1.12,.195,.026,.117,.098,16);
    egg(bar,incandescent,x,1.059,.195,.082,.061,.082);
  }

  const front=course("04 • Framed storefront");
  // Panelled plinth, wooden shopfront, lintels and corner pillars.
  box(front,petrol,-.569,.238,.496,1.868,.304,.102);
  for(const x of [-1.16,-.568,.024]) {
    box(front,teal,x,.24,.55,.536,.216,.035);
    box(front,petrol,x,.24,.57,.488,.168,.022);
  }
  box(front,brass,-.565,.408,.51,1.9,.027,.159);
  box(front,petrol,1.49,.239,-.147,.107,.304,1.344);
  box(front,brass,1.495,.406,-.147,.151,.027,1.351);
  for(const z of [-.768,-.349,.061,.474]) {
    box(front,night,1.49,.882,z,.074,.963,.041);
    box(front,brass,1.528,.889,z,.011,.934,.014);
  }
  for(const x of [-.87,-.266]) {
    box(front,night,x,.879,.505,.033,.944,.063);
    box(front,brass,x,.882,.541,.011,.941,.012);
  }
  for(const [x,z] of [[-1.475,.485],[.341,.485],[1.467,.485],[1.467,-.776],[-1.475,-.776]]) {
    box(front,petrol,x,.73,z,.155,1.265,.155);
    box(front,teal,x,.739,z+.077,.089,1.19,.017);
    for(const y of [.179,1.3]){
      box(front,night,x,y,z,.19,.132,.19);
      box(front,brass,x,y+(y<1?.065:-.065),z,.193,.024,.193);
    }
  }
  box(front,night,.906,.746,.441,1.062,1.226,.099);
  for(const x of [.676,1.133]) {
    box(front,teal,x,.729,.503,.442,1.166,.068);
    box(front,copper,x,.855,.539,.369,.785,.023);
    box(front,butter,x,.853,.556,.335,.739,.016);
    box(front,honey,x,.725,.566,.335,.48,.009);
    box(front,petrol,x,1.008,.577,.36,.026,.023);
    box(front,petrol,x,.306,.55,.339,.213,.033);
    box(front,brass,x<.8?.823:.986,.679,.594,.029,.19,.048);
  }
  // Small hanging open sign with bean-coloured face.
  for(const x of [1.06,1.206]) beam(front,wood,[1.132,1.008,.592],[x,.903,.592],.012);
  box(front,night,1.132,.875,.594,.217,.089,.018);
  box(front,incandescent,1.132,.875,.605,.134,.014,.009);
  // Two planted urns by the windows.
  for(const x of [-1.371,.186]) {
    drum(front,night,x,.172,.749,.117,.082,.267);
    drum(front,brass,x,.292,.749,.126,.126,.034);
    for(let i=0;i<9;i++){
      const a=tau*i/9;
      const sprig=egg(front,i%3===0?lime:leaf,x+.072*Math.cos(a),.384+.02*(i%4),.749+.068*Math.sin(a),.047,.156,.051);
      sprig.rotation.set(.49*Math.sin(a),a,-.46*Math.cos(a),'ZXY');
    }
    egg(front,leaf,x,.475,.749,.073,.173,.075);
  }

  // Scalloped woven canopy, aligned on a continuous ramp.
  const canopy=course("05 • Striped canopy");
  const pitch=3.04/15, run=.367, drop=.186;
  for(let i=0;i<15;i++){
    const x=(i-7)*pitch, mat=i%2===0?mandarin:linen;
    box(canopy,mat,x,1.28,.683,pitch+.0004,.04,Math.hypot(run,drop)).rotation.x=Math.atan2(drop,run);
    box(canopy,mat,x,1.158,.866,pitch,.091,.045);
    const hem=drum(canopy,mat,x,1.113,.866,pitch/2,pitch/2,.044,16);
    hem.rotation.x=pi/2;
    hem.scale.z=.583;
  }
  box(canopy,brass,0,1.377,.519,3.092,.033,.056);
  for(const x of [-1.452,1.454]){
    box(canopy,brass,x,1.124,.724,.026,.028,.369).rotation.x=-.48;
  }

  // Dimensional hand-built café letters on the dark enamel fascia.
  const crown=course("06 • Marquee");
  box(crown,night,0,1.569,-.154,3.123,.436,1.452);
  box(crown,petrol,0,1.583,.575,3.068,.374,.065);
  box(crown,night,0,1.583,.61,1.77,.362,.022);
  for(const y of [1.383,1.792]){
    box(crown,brass,0,y,-.118,3.168,.034,1.501);
    box(crown,honey,0,y,.637,3.14,.013,.014);
  }
  const stroke=(x,y,u,v)=>beam(crown,incandescent,[x,y,.657],[u,v,.657],.047,.065);
  hoop(crown,incandescent,-.576,1.57,.657,.12,.025,1.54*pi,24).rotation.z=.23*pi;
  stroke(-.371,1.435,-.248,1.697);stroke(-.248,1.697,-.124,1.435);stroke(-.313,1.521,-.18,1.521);
  for(const x of [.001,.374]){
    stroke(x,1.435,x,1.7);stroke(x,1.678,x+.217,1.678);stroke(x,1.564,x+.168,1.564);
  }
  stroke(.374,1.458,.597,1.458);stroke(.44,1.724,.533,1.776);
  for(const sign of [-1,1]){
    for(let i=-1;i<=1;i++) box(crown,brass,sign*1.164,1.582+i*.06,.619,i===0?.578:.427,.018,.026);
    for(const x of [.78,1.475]) egg(crown,incandescent,x*sign,1.582,.644,.026,.026,.018);
  }
  // Shining cup emblem facing the side street.
  box(crown,petrol,1.566,1.58,-.144,.026,.355,1.301);
  for(const z of [-.556,.271]){
    for(let i=-1;i<=1;i++)box(crown,brass,1.589,1.569+i*.059,z,.024,.016,i===0?.4:.34);
  }
  drum(crown,incandescent,1.591,1.553,-.148,.112,.073,.124,16).scale.x=.235;
  box(crown,incandescent,1.598,1.468,-.148,.029,.018,.281);
  hoop(crown,incandescent,1.603,1.56,-.252,.051,.013,tau,16).rotation.y=pi/2;
  for(const z of [-.197,-.145,-.093]) box(crown,honey,1.603,1.682,z,.026,.08,.014).rotation.x=-.33;

  const roof=course("07 • Rooftop");
  box(roof,night,0,1.827,-.12,3.23,.057,1.585);
  box(roof,teal,0,1.867,-.12,3.188,.027,1.54);
  box(roof,petrol,0,1.886,-.12,3.104,.019,1.449);
  for(const s of [-1,1]) {
    for(let j=0;j<7;j++) box(roof,night,s*(.877+j*.091),1.91,-.138,.048,.039,1.19);
    for(const z of [-.753,.481]) box(roof,brass,s*1.152,1.925,z,.705,.032,.021);
  }
  const zc=-.137;
  drum(roof,night,0,1.935,zc,.723,.744,.079,48);
  rim(roof,aqua,0,1.948,zc,.724,.018);
  drum(roof,teal,0,1.986,zc,.613,.676,.039,48);
  rim(roof,brass,0,2.009,zc,.548,.019);
  for(let i=0;i<20;i++) {
    const a=tau*i/20;
    box(roof,incandescent,.627*Math.sin(a),2.006,zc+.627*Math.cos(a),.016,.015,.052).rotation.y=a;
  }

  const cup=course("08 • Coffee beacon");
  drum(cup,milk,0,2.491,zc,.408,.295,.982,52);
  rim(cup,linen,0,2.032,zc,.296,.02);
  drum(cup,petrol,0,2.49,zc,.396,.345,.51,52);
  for(const [h,r] of [[2.241,.346],[2.74,.395]]) rim(cup,brass,0,h,zc,r,.011);
  // Medallion rotated toward the viewing corner. Split ovals leave a bright bean seam.
  const turn=.395;
  const decal=(radius,y,tangent=0)=>[Math.sin(turn)*radius+Math.cos(turn)*tangent,y,zc+Math.cos(turn)*radius-Math.sin(turn)*tangent];
  const seal=drum(cup,brass,...decal(.379,2.491),.199,.199,.04,36);
  seal.rotation.set(pi/2+.1,turn,0,'YXZ');
  const face=drum(cup,incandescent,...decal(.403,2.491),.179,.179,.02,36);
  face.rotation.copy(seal.rotation);
  for(const s of [-1,1]){
    const half=egg(cup,cocoa,...decal(.421,2.496+s*.022,s*.045),.044,.127,.026);
    half.rotation.set(.097,turn,-.46,'YXZ');
  }
  rim(cup,brass,0,2.967,zc,.408,.014);
  drum(cup,night,0,3.007,zc,.462,.462,.084,56);
  rim(cup,teal,0,3.041,zc,.45,.014);
  drum(cup,petrol,0,3.082,zc,.381,.426,.08,56);
  drum(cup,night,0,3.134,zc,.377,.384,.033,56);
  rim(cup,teal,0,3.146,zc,.326,.017);
  drum(cup,petrol,0,3.153,zc,.302,.302,.013,48);
  egg(cup,night,.088,3.165,zc+.263,.073,.007,.024).rotation.y=.328;
  const halo=hoop(cup,aqua,0,2.281,zc,.686,.015,tau,60);
  halo.rotation.set(pi/2+.19,0,.12,'ZXY');
  return shop;
}
