// Waterfront miniature. The local origin of each building is at pavement level.
export function makeSkyline(T) {
  const city = new T.Group();
  city.name = 'Toronto waterfront';
  const solid = (color, metalness = .21, roughness = .43) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const luminous = color => new T.MeshBasicMaterial({ color });
  const night = solid(0x0a1635), denim = solid(0x163469), royal = solid(0x265ec9),
        reflection = solid(0x408bde), marine = solid(0x105878),
        steel = solid(0x7ca3c9, .43), pearl = solid(0xc2d8ef),
        cream = solid(0xffeed7, .07), crimson = solid(0xcc1c36, .12);
  const mint = luminous(0x44f6e4), ice = luminous(0x80d8ff),
        blue = luminous(0x358aff), indigo = luminous(0x2355bd),
        amber = luminous(0xffaf51), honey = luminous(0xffdc90),
        beacon = luminous(0xff203f), white = luminous(0xfff6dc);
  const cube = new T.BoxGeometry(1, 1, 1);
  const cylinders = new Map();
  let building;
  function start(name, x, z) {
    building = new T.Group();
    building.name = name;
    building.position.set(x, 0, z);
    city.add(building);
  }
  function part(geometry, material, x, y, z, w, h, d) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    building.add(mesh);
    return mesh;
  }
  const box = (mat, x, y, z, w, h, d) => part(cube, mat, x, y, z, w, h, d);
  // All cylinder heights are expressed as bottom and top elevations.
  function drum(mat, lo, hi, r, top = r, x = 0, z = 0, segments = 24) {
    const key = (top / r) + ':' + segments;
    if (!cylinders.has(key))
      cylinders.set(key, new T.CylinderGeometry(top / r, 1, 1, segments));
    return part(cylinders.get(key), mat, x, (lo + hi) / 2, z, r, hi - lo, r);
  }
  function mast(x, y, z, height, warningLight) {
    drum(steel, y, y + height, .013, .007, x, z, 8);
    if (warningLight) drum(beacon, y + height, y + height + .026, .015, .015, x, z, 8);
  }

  // Windows are solid inlays on all four faces. Adjacent floors share a
  // reflection band, while individual office lights have a fixed seed.
  function tower(name, x, z, w, d, h, style, tint, edge, seed) {
    start(name, x, z);
    let s = seed;
    const rand = () => ((s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296);
    const ribbed = style === 'ribs', terraces = style === 'terraces';
    const floorCount = Math.round(h / (terraces ? .205 : .16));
    const pitch = (h - .13) / floorCount;
    box(ribbed ? night : tint, 0, h / 2, 0, w, h, d);
    box(steel, 0, .05, 0, w + .045, .1, d + .045);
    for (let face = 0; face < 4; ++face) {
      const angle = face * Math.PI / 2, sin = Math.sin(angle), cos = Math.cos(angle);
      const span = face % 2 ? d : w, outer = (face % 2 ? w : d) / 2;
      const columns = Math.max(2, Math.round(span / (ribbed ? .128 : .155)));
      const col = (span - .05) / columns;
      const panel = (material, cx, cy, width, height, inset, thick = .009) => {
        const b = box(material, cx * cos + (outer + inset) * sin, cy,
          (outer + inset) * cos - cx * sin, width, height, thick);
        b.rotation.y = angle;
      };
      for (let i = 0; i < columns; i++) {
        const cx = (i - (columns - 1) / 2) * col;
        if (ribbed) panel(steel, cx - col / 2, h / 2, .024, h, .011, .024);
        const fill = [denim, royal, marine, indigo, reflection, tint];
        const glass = ribbed ? denim : fill[(i + seed + face) % fill.length];
        for (let row = 0; row < floorCount; row++) {
          const y = .095 + pitch * (row + .5);
          const r = rand();
          const light = r < .044 ? honey : r < .096 ? amber :
            r < .178 ? edge : r < .23 ? blue : glass;
          panel(light, cx, y, col * (ribbed ? .69 : .84),
            pitch * (terraces ? .53 : .62), .005);
        }
      }
      if (style === 'fins') {
        panel(edge, -span / 2 + .025, h / 2, .024, h, .014, .019);
        panel(steel, span / 2 - .026, h / 2, .030, h, .014, .019);
      }
    }
    if (terraces) {
      for (let k = 1; k <= floorCount; k++) {
        box(k % 4 ? steel : edge, 0, .089 + pitch * k, 0, w + .053, .025, d + .053);
      }
    }
    box(night, 0, h - .025, 0, w + .033, .06, d + .033);
    box(edge, 0, h + .009, 0, w + .038, .018, d + .038);
    box(tint, 0, h + .049, 0, w * .95, .066, d * .95);
    if (style === 'fins') {
      box(denim, -.07, h + .145, -.025, w * .59, .145, d * .83);
      box(edge, -.07, h + .219, -.025, w * .62, .015, d * .85);
      for (const side of [-1, 1])
        box(steel, -.07 + side * w * .29, h + .141, -.025, .026, .23, d * .85);
    } else {
      box(night, -.07, h + .136, -.05, w * .49, .11, d * .51);
      for (let q = 0; q < 2; ++q)
        box(steel, w * .28, h + .11, d * (q * .26 - .16), w * .19, .06, d * .19);
    }
  }

  tower('Waterfront west', -4.04, -1.76, .78, .8, 2.39, 'fins', denim, blue, 7);
  mast(-.19, 2.60, -.13, .29, true);
  tower('Lakefront', -3.38, -1.41, .43, .6, 1.54, 'terraces', royal, mint, 14);
  // The low step here leaves a clear silhouette above the café mascot.
  tower('The promenade', -2.61, -1.77, .89, .81, 1.33, 'ribs', night, amber, 17);
  start('Glass residences', -1.76, -1.52);
  drum(denim, 0, 2.81, .346, .346, 0, 0, 32);
  for (let i = 0; i < 16; i++) {
    const base = .065 + .17 * i, u = Math.sin(i * .49) * .035;
    drum(i === 12 || i === 6 ? ice : steel, base, base + .031, .387, .387, u);
    drum(i === 11 ? mint : marine, base + .03, base + .152, .352);
    for (let j = 0; j < 16; j++) {
      const a = j * Math.PI / 8;
      const lit = (j * 23 + i * 13) % 19;
      box(lit < 2 ? honey : lit < 4 ? mint : lit < 9 ? royal : denim,
        Math.sin(a) * .353, base + .096, Math.cos(a) * .353, .11, .095, .015).rotation.y = a;
    }
  }
  drum(night, 2.77, 2.90, .36, .306);
  drum(mint, 2.88, 2.914, .32);
  drum(steel, 2.914, 3.01, .21, .18);

  tower('Financial district', -.88, -1.81, .79, .8, 3.34, 'ribs', steel, ice, 4);
  mast(-.19, 3.53, -.13, .14, true);
  mast(-.055, 3.53, -.13, .09, false);
  tower('Blue waterfront', -.04, -1.46, .74, .68, 2.48, 'fins', royal, blue, 25);
  tower('Harbour east', .59, -1.88, .43, .6, 1.71, 'terraces', denim, ice, 10);
  tower('Queens Quay', 2.19, -1.47, .65, .74, 1.97, 'terraces', marine, ice, 8);
  tower('Bay tower', 2.97, -1.8, .77, .76, 3.00, 'fins', denim, mint, 23);
  mast(-.2, 3.22, 0, .22, true);
  tower('Blue spire', 3.68, -1.47, .51, .67, 2.31, 'ribs', night, blue, 6);
  tower('The docks', 4.23, -1.82, .45, .71, 1.4, 'terraces', royal, honey, 24);

  start('CN Tower', 1.32, -1.60);
  drum(night, 0, .085, .438);
  drum(blue, .085, .115, .429);
  drum(steel, .115, .263, .393, .308);
  drum(cream, .258, 3.13, .201, .104);
  // Three tapered concrete buttresses meeting just below the observation pod.
  for (let i = 0; i < 3; i++) {
    const a = .88 + i * Math.PI * 2 / 3;
    const x = Math.sin(a), z = Math.cos(a);
    const leg = drum(i === 1 ? steel : pearl, .226, 3.13, .093, .026, .197 * x, .197 * z, 8);
    leg.rotation.order = 'YXZ';
    leg.rotation.y = a;
    leg.rotation.x = -.059;
  }
  drum(crimson, 3.025, 3.085, .157, .17);
  drum(white, 3.085, 3.110, .173);
  drum(steel, 3.11, 3.275, .171, .397, 0, 0, 40);
  drum(night, 3.275, 3.332, .41, .426, 0, 0, 40);
  drum(amber, 3.332, 3.354, .429, .433, 0, 0, 40);
  drum(crimson, 3.354, 3.396, .434, .457, 0, 0, 40);
  drum(white, 3.396, 3.418, .46, .46, 0, 0, 40);
  drum(night, 3.418, 3.539, .444, .447, 0, 0, 40);
  for (let j = 0; j < 32; j++) {
    const a = j * Math.PI / 16;
    box(j % 5 === 0 ? ice : j % 3 ? honey : amber, .446 * Math.sin(a),
      3.478, .446 * Math.cos(a), .067, .072, .012).rotation.y = a;
  }
  drum(beacon, 3.54, 3.561, .457, .457, 0, 0, 40);
  drum(pearl, 3.561, 3.67, .453, .255, 0, 0, 40);
  drum(ice, 3.67, 3.693, .253);
  drum(steel, 3.693, 3.754, .224, .116);
  drum(cream, 3.754, 4.334, .117, .081);
  drum(crimson, 4.317, 4.363, .092, .113);
  drum(pearl, 4.363, 4.42, .113, .157);
  drum(ice, 4.42, 4.439, .161);
  drum(night, 4.439, 4.50, .157);
  drum(honey, 4.455, 4.486, .16);
  drum(steel, 4.50, 4.568, .158, .091);
  for (let k = 0; k < 9; k++) {
    const y = 4.568 + k * .089, radius = .084 - k * .007;
    drum(k % 2 ? crimson : white, y, y + .089, radius, radius - .005, 0, 0, 12);
  }
  drum(crimson, 5.369, 5.42, .022, .013, 0, 0, 10);
  part(new T.SphereGeometry(1, 10, 6), beacon, 0, 5.416, 0, .033, .033, .033);
  return city;
}
