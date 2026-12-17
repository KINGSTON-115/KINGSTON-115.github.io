import * as T from 'three';
import { mobiusPoint, mobiusSurface, trackPoint, runnerPoint, ribbonAngle, ribbonLight } from './mobius-geometry.mjs';

const lime = 0xd1ff54;
const ivory = 0xe1e7ce;
const dark = 0x263026;
const v = (x, y, z) => new T.Vector3(x, y, z);
const material = (color, options = {}) => new T.MeshStandardMaterial({ color, roughness: .4, metalness: .35, ...options });
function mesh(parent, geometry, surface, position = [0, 0, 0]) {
  const object = new T.Mesh(geometry, surface);
  object.position.set(...position);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}
const box = (p, size, m, pos) => mesh(p, new T.BoxGeometry(...size), m, pos);
const ball = (p, r, m, pos) => mesh(p, new T.SphereGeometry(r, 16, 12), m, pos);
const ring = (p, r, tube, m, pos) => mesh(p, new T.TorusGeometry(r, tube, 8, 96), m, pos);
function line(parent, points, color = lime, opacity = 1) {
  const object = new T.Line(new T.BufferGeometry().setFromPoints(points), new T.LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
  parent.add(object);
  return object;
}
function rod(parent, from, to, radius, surface) {
  const object = mesh(parent, new T.CylinderGeometry(radius, radius, from.distanceTo(to), 10), surface);
  object.position.copy(from).add(to).multiplyScalar(.5);
  object.quaternion.setFromUnitVectors(v(0, 1, 0), to.clone().sub(from).normalize());
  return object;
}
function texture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function stage(kind) {
  const scene = new T.Scene();
  const root = new T.Group();
  scene.add(root);
  const camera = new T.PerspectiveCamera(kind === 'hero' ? 37 : 36, 1, .1, 40);
  camera.position.set(...(kind === 'hero' ? [0, .1, 8.8] : [3.5, 2.7, 6.5]));
  camera.lookAt(0, 0, 0);
  scene.add(new T.HemisphereLight(0xf4ffdf, 0x18221e, 2));
  const key = new T.DirectionalLight(0xf7ffe6, 4.2);
  key.position.set(-3, 6, 5);
  key.castShadow = kind !== 'hero';
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 16 });
  key.shadow.normalBias = .035;
  key.shadow.bias = -.0005;
  scene.add(key);
  const rimColors = { pcb: 0xffbb73, knowledge: 0x81cfff, culture: 0xf9b082, drone: 0xffbe84, piano: 0xffca91, clock: 0xffcb8c, ship: 0xffbc73, laser: 0xffae4e };
  const rim = new T.DirectionalLight(rimColors[kind] ?? 0xb6f573, 3.5);
  rim.position.set(4, 2, -4);
  scene.add(rim);
  const fill = new T.DirectionalLight(kind === 'hero' ? ivory : 0x98bdcf, 1.3);
  fill.position.set(0, -1, 4);
  scene.add(fill);
  const radius = { hero: 2.5, signal: 2.1, pcb: 2.3, knowledge: 2.12, clock: 1.96, drone: 1.88, laser: 2.36, ship: 1.82, culture: 2.1, piano: 1.96, web: 2.45 }[kind];
  return { scene, root, camera, radius };
}

// Geometry for both poses is built once. The GPU interpolates it while scrolling.
function hero(s, miniature = false) {
  const body = new T.Group(); s.root.add(body);
  const morphs = [];
  const lap = Math.PI * 2;
  function addMorph(object, target) {
    const geometry = object.geometry;
    geometry.morphAttributes.position = [new T.Float32BufferAttribute(target, 3)];
    if (geometry.index) {
      const flat = new T.BufferGeometry();
      flat.setAttribute('position', geometry.morphAttributes.position[0]);
      flat.setIndex(geometry.index);
      flat.computeVertexNormals();
      geometry.morphAttributes.normal = [flat.getAttribute('normal')];
      flat.dispose();
    }
    object.updateMorphTargets();
    morphs.push(object);
  }
  const segments = miniature ? 96 : 240, strips = miniature ? 6 : 16, halfRoad = .216;
  const { positions, indices } = mobiusSurface(segments, strips);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // Satin highlights cross the band on the bias. Interpolate the surface
  // inks with the geometry so that the road ends up matte and legible.
  const target = [], satin = [], asphalt = [];
  for (let i = 0; i <= segments; i++) {
    const u = ribbonAngle(i / segments);
    for (let j = 0; j <= strips; j++) {
      const w = 2 * j / strips - 1;
      target.push(...trackPoint(u, w * halfRoad));
      const light = ribbonLight(u, w) * (miniature ? 2 : 1);
      satin.push(light * .8, light, light * .72);
      asphalt.push(.034, .044, .027);
    }
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(satin, 3));
  geometry.morphAttributes.color = [new T.Float32BufferAttribute(asphalt, 3)];
  const pavement = mesh(body, geometry, material(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: .43, metalness: .48, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
  addMorph(pavement, target);

  // Separate the two halves of the continuous Möbius edge at the crossing.
  for (const side of [-1, 1]) {
    const ribbon = [], shoulder = [];
    for (let i = 0; i <= segments; i++) {
      const u = ribbonAngle(i / segments);
      ribbon.push(v(...mobiusPoint(u, side * .32)));
      shoulder.push(v(...trackPoint(u, side * halfRoad)));
    }
    // A uniform arc-length resampling would slide the rim off the surface
    // during the morph. Use the same angular samples as the surface vertices.
    function tube(points) {
      const curve = new T.CatmullRomCurve3(points);
      curve.getUtoTmapping = t => t;
      return new T.TubeGeometry(curve, segments, miniature ? .027 : .009, 5, false);
    }
    const edge = mesh(body, tube(ribbon), new T.MeshBasicMaterial({ color: lime, toneMapped: false }));
    const end = tube(shoulder);
    addMorph(edge, end.attributes.position.array);
    end.dispose();
  }
  const etching = [], dashes = [], marks = miniature ? 48 : 144;
  for (let i = 0; i < marks; i++) {
    const u = ribbonAngle(i / marks);
    etching.push(v(...mobiusPoint(u, -.31)), v(...mobiusPoint(u, .31)));
    for (const t of [u, u + lap / marks * .56]) {
      const [x, y, z] = trackPoint(t);
      dashes.push(x, y, z + .007);
    }
  }
  const ink = new T.LineBasicMaterial({ color: ivory, transparent: true, opacity: .32 });
  const markings = new T.LineSegments(new T.BufferGeometry().setFromPoints(etching), ink);
  body.add(markings); addMorph(markings, dashes);
  const pulse = ball(body, miniature ? .078 : .042, new T.MeshBasicMaterial({ color: 0xffffed, toneMapped: false }));
  const glow = texture(96, 96, ctx => {
    const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    gradient.addColorStop(0, '#f7ffb6'); gradient.addColorStop(.23, '#d1ff547a'); gradient.addColorStop(1, '#d1ff5400');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 96, 96);
  });
  const halo = new T.Sprite(new T.SpriteMaterial({ map: glow, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  pulse.add(halo); halo.scale.setScalar(.39);
  const trail = new T.BufferGeometry();
  const tail = new T.BufferAttribute(new Float32Array((miniature ? 12 : 40) * 3), 3).setUsage(T.DynamicDrawUsage);
  trail.setAttribute('position', tail);
  const colors = [];
  for (let i = 0; i < tail.count; i++) colors.push(.91, 1, .56, (1 - i / tail.count) ** 2);
  trail.setAttribute('color', new T.Float32BufferAttribute(colors, 4));
  const streak = new T.Line(trail, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }));
  streak.frustumCulled = false;
  body.add(streak);
  const orbit = ring(s.root, 2.28, miniature ? .013 : .004, new T.MeshBasicMaterial({ color: 0x97aa76, transparent: true, depthWrite: false }));
  orbit.rotation.set(.35, -.1, -.03); orbit.scale.y = .68;

  // Paint the kerbs and timing stripe on the road, so the overpass occludes them naturally.
  const paint = [];
  function patch(u0, u1, w0, w1) {
    const corner = (u, w) => { const [x, y, z] = trackPoint(u, w); return [x, y, z + .009]; };
    const a = corner(u0, w0), b = corner(u1, w0), c = corner(u1, w1), d = corner(u0, w1);
    paint.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  for (let i = 0; i < 96; i++) {
    const u = i / 96 * lap;
    if (Math.abs(Math.sin(u)) < .65) continue;
    const side = Math.sin(u) > 0 ? -1 : 1;
    patch(u, u + lap / 96 * .55, side * .181, side * .212);
  }
  for (let row = 0; row < 2; row++) for (let column = row; column < 8; column += 2) {
    patch(.23 + row * .018, .23 + (row + 1) * .018, -.20 + column * .05, -.15 + column * .05);
  }
  const paintGeometry = new T.BufferGeometry();
  paintGeometry.setAttribute('position', new T.Float32BufferAttribute(paint, 3));
  const paintInk = new T.MeshBasicMaterial({ color: 0xe2ebbd, side: T.DoubleSide, transparent: true, depthWrite: false });
  const roadPaint = mesh(body, paintGeometry, paintInk);
  const car = new T.Group(); body.add(car);
  const rubber = material(0x19201a), metal = material(0xbfc7ab), shell = material(lime, { metalness: .15 });
  box(car, [.28, .145, .043], rubber, [0, 0, .026]);
  box(car, [.235, .12, .045], shell, [-.006, 0, .064]);
  box(car, [.10, .088, .027], rubber, [-.022, 0, .102]);
  box(car, [.02, .18, .028], metal, [.13, 0, .073]);
  for (const x of [-.088, .095]) for (const y of [-.089, .089]) {
    box(car, [.095, .047, .066], rubber, [x, y, .038]);
    box(car, [.037, .049, .009], metal, [x, y, .074]);
  }
  box(car, [.03, .18, .014], rubber, [-.138, 0, .084]);
  for (const y of [-.039, .039]) box(car, [.057, .012, .012], metal, [.069, y, .096]);
  const scan = new T.Group(); body.add(scan);
  const sensorInk = new T.MeshBasicMaterial({ color: 0xe6ffac, toneMapped: false });
  for (let i = -4; i <= 4; i++) ball(scan, i === 0 ? .018 : .010, sensorInk, [0, i * .031, .028]);
  const cone = new T.BufferGeometry().setFromPoints([v(-.19, 0, .016), v(0, -.13, .016), v(0, .13, .016)]);
  mesh(scan, cone, new T.MeshBasicMaterial({ color: lime, transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false }));
  s.radius = 2.48;
  const heading = u => {
    const a = trackPoint(u), b = trackPoint(u + .001);
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  };
  return (t, progress = 0) => {
    const p = progress * progress * (3 - 2 * progress);
    for (const object of morphs) object.morphTargetInfluences[0] = p;
    ink.opacity = .28 + .68 * T.MathUtils.smoothstep(p, .48, 1);
    body.rotation.set((.12 + Math.sin(t * .17) * .12) * (1 - p), (-.12 + Math.sin(t * .13) * .26) * (1 - p), Math.sin(t * .11) * .045 * (1 - p));
    body.position.y = Math.sin(t * .6) * .035 * (1 - p);
    orbit.material.opacity = .42 * (1 - T.MathUtils.smoothstep(p, .25, .88));
    orbit.scale.y = .68 + p * .15;
    const u = .14 + t * .53;
    const reveal = T.MathUtils.smoothstep(p, .67, .96);
    pulse.position.set(...runnerPoint(u, p));
    pulse.position.z += .018;
    pulse.scale.setScalar(1 - reveal);
    pulse.visible = streak.visible = reveal < 1;
    if (streak.visible) {
      streak.material.opacity = 1 - reveal;
      for (let i = 0; i < tail.count; i++) {
        const [x, y, z] = runnerPoint(u - i * .014, p);
        tail.setXYZ(i, x, y, z + .018);
      }
      tail.needsUpdate = true;
    }
    roadPaint.visible = p > .75;
    paintInk.opacity = T.MathUtils.smoothstep(p, .75, .96);
    car.visible = reveal > 0;
    car.position.copy(pulse.position);
    car.scale.setScalar(reveal * 1.43);
    car.rotation.z = heading(u);
    scan.visible = p > .9;
    if (scan.visible) {
      scan.scale.setScalar(T.MathUtils.smoothstep(p, .9, 1) * 1.43);
      const [x, y] = trackPoint(u + .002), [cx, cy] = trackPoint(u);
      const speed = Math.hypot(x - cx, y - cy) / .002;
      const ahead = u + .36 / speed;
      scan.position.set(...trackPoint(ahead)); scan.position.z += .025;
      scan.rotation.z = heading(ahead);
    }
  };
}

function signal(s) {
  s.camera.position.set(3.4, 2, 7.2); s.camera.lookAt(0, 0, 0);
  const glow = material(lime, { emissive: lime, emissiveIntensity: .5, roughness: .3 });
  const response = (x, damping) => .45 - 1.45 * Math.exp(-x * damping) * Math.cos(x * 3.7);
  const curves = [];
  for (let layer = 0; layer < 3; layer++) {
    const z = -.85 + layer * .85;
    const grid = new T.Group(); s.root.add(grid);
    for (let i = 0; i < 6; i++) line(grid, [v(-2 + i * .8, -1.1, z), v(-2 + i * .8, 1.1, z)], 0xc2dfa2, .24);
    for (let i = 0; i < 4; i++) line(grid, [v(-2, -1.1 + i * .7, z), v(2, -1.1 + i * .7, z)], 0xc2dfa2, .24);
    const points = Array.from({ length: 100 }, (_, i) => { const x = i / 99 * 4; return v(x - 2, response(x, [.45, .9, 2.2][layer]), z); });
    const curve = new T.CatmullRomCurve3(points);
    curves.push(curve);
    mesh(s.root, new T.TubeGeometry(curve, 100, layer === 2 ? .024 : .013, 6, false), layer === 2 ? glow : material(layer === 1 ? 0xc5dda8 : 0x8da087));
    line(s.root, [v(-2, .45, z), v(2, .45, z)], 0xe4eed0, .3);
  }
  rod(s.root, v(-2, -1.1, -.85), v(-2, -1.1, .85), .014, glow);
  const cursor = ball(s.root, .075, glow);
  const halo = ring(s.root, .15, .012, glow);
  return t => {
    const point = curves[2].getPoint((t * .1 + .44) % 1);
    cursor.position.copy(point); halo.position.copy(point);
    halo.scale.setScalar(1 + Math.sin(t * 3) * .14);
    s.root.rotation.y = Math.sin(t * .35) * .09;
  };
}

function clock(s) {
  s.camera.position.set(3.2, 1.6, 6.6); s.camera.lookAt(0, 0, 0);
  const object = new T.Group(); s.root.add(object);
  const casing = mesh(object, new T.CylinderGeometry(1.12, 1.12, .5, 64), material(0x898591, { metalness: .74, roughness: .28 }), [0, 0, 0]);
  casing.rotation.x = Math.PI / 2;
  const face = texture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0d1526'; ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.fillStyle = '#bda784'; ctx.font = '17px monospace'; ctx.fillText('NEXUS / CONNECTED', 256, 153);
    ctx.fillStyle = '#ffdc9e'; ctx.font = 'bold 107px monospace'; ctx.fillText('09:41', 256, 277);
    ctx.fillStyle = '#a7b99a'; ctx.font = '13px monospace'; ctx.fillText('MAKE TIME FOR IDEAS.', 256, 325);
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; ctx.beginPath(); ctx.arc(256 + Math.cos(a) * 228, 256 + Math.sin(a) * 228, i % 5 ? 1 : 3, 0, 7); ctx.fill(); }
  });
  mesh(object, new T.CircleGeometry(1.045, 64), new T.MeshBasicMaterial({ map: face }), [0, 0, .258]);
  ring(object, 1.066, .035, material(0xe6c88f), [0, 0, .27]);
  box(object, [.35, .45, .26], material(dark), [0, -1.05, -.1]);
  box(object, [1.15, .1, .65], material(0x857560), [0, -1.22, -.06]);
  const bars = Array.from({ length: 15 }, (_, i) => box(object, [.026, .16, .018], material(0xffb962, { emissive: 0xffac62, emissiveIntensity: .6 }), [(i - 7) * .052, -.57, .28]));
  const orbit = ring(s.root, 1.65, .007, material(0xbe9968)); orbit.rotation.x = .9;
  return t => {
    object.rotation.y = -.15 + Math.sin(t * .42) * .25;
    object.rotation.x = Math.sin(t * .3) * .06;
    bars.forEach((bar, i) => { bar.scale.y = .3 + (Math.sin(t * 2.2 + i * .65) + 1) * .55; });
    orbit.rotation.z = t * .1;
  };
}

function drone(s) {
  const object = new T.Group(); s.root.add(object);
  const graphite = material(0x313a42), metal = material(0xadbbc4), accent = material(lime, { emissive: lime, emissiveIntensity: .4 });
  box(object, [.65, .26, 1.05], metal);
  box(object, [.47, .08, .7], graphite, [0, .17, 0]);
  box(object, [.08, .015, .4], accent, [0, .218, 0]);
  const lens = ball(object, .165, graphite, [0, -.12, .58]); lens.scale.z = .72;
  ring(object, .096, .014, metal, [0, -.12, .677]);
  ball(object, .066, material(0x1d5362, { roughness: .12 }), [0, -.12, .68]);
  for (const x of [-.24, .24]) box(object, [.095, .037, .026], accent, [x, .05, .53]);
  const rotors = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    rod(object, v(0, 0, 0), v(x * 1.1, 0, z * .95), .065, graphite);
    mesh(object, new T.CylinderGeometry(.13, .12, .25, 16), metal, [x * 1.1, .07, z * .95]);
    const guard = ring(object, .55, .019, metal, [x * 1.1, .12, z * .95]); guard.rotation.x = Math.PI / 2;
    const rotor = new T.Group(); rotor.position.set(x * 1.1, .23, z * .95); object.add(rotor);
    const blade = box(rotor, [.94, .022, .11], material(0xc1ccd6)); blade.rotation.y = .22;
    box(rotor, [.11, .022, .94], material(0x70889d));
    ball(rotor, .07, graphite); rotors.push(rotor);
    rod(object, v(x * .3, -.1, z * .38), v(x * .48, -.55, z * .42), .025, metal);
  }
  return t => {
    object.position.y = .21 + Math.sin(t * .9) * .12;
    object.rotation.set(Math.sin(t * .6) * .06, -.35 + Math.sin(t * .32) * .2, Math.cos(t * .55) * .07);
    rotors.forEach((rotor, i) => { rotor.rotation.y = t * (i % 2 ? 6 : -6); });
  };
}

function laser(s) {
  const green = material(0x74954a), metal = material(0xac936b), accent = material(lime, { emissive: lime, emissiveIntensity: .65 });
  for (const z of [-.77, 0, .77]) {
    box(s.root, [4.1, .15, .68], material(0x3b4720), [0, -1.04, z]);
    box(s.root, [4.1, .018, .015], material(0xc69955), [0, -1, z + .34]);
  }
  for (let i = 0; i < 15; i++) {
    const x = (i % 5 - 2) * .75, z = (Math.floor(i / 5) - 1) * .77;
    rod(s.root, v(x, -.96, z), v(x, -.52, z), .015, green);
    for (const side of [-1, 1]) { const leaf = ball(s.root, 1, green, [x + side * .11, -.68, z]); leaf.scale.set(.19, .065, .09); leaf.rotation.z = side * .55; }
  }
  for (const x of [-1.85, 1.85]) box(s.root, [.08, 1.8, .1], metal, [x, -.05, -.95]);
  box(s.root, [3.8, .08, .12], metal, [0, .86, -.95]);
  const head = new T.Group(); s.root.add(head);
  box(head, [.42, .28, .35], material(dark));
  box(head, [.46, .15, .39], material(0xdf9e43), [0, .08, 0]);
  box(head, [.12, .035, .02], accent, [0, -.07, .18]);
  mesh(head, new T.CylinderGeometry(.075, .075, .2, 16), material(dark), [0, -.2, 0]);
  const beam = rod(s.root, v(0, 0, 0), v(0, 1, 0), .009, accent);
  beam.castShadow = false;
  const target = ring(s.root, .24, .016, accent); target.rotation.x = -Math.PI / 2;
  const from = v(), to = v(), axis = v(0, 1, 0), direction = v();
  return t => {
    const x = Math.sin(t * .45) * 1.5;
    head.position.set(x, .7, -.95);
    from.set(x, .46, -.95); to.set(x, -.93, .2 + Math.sin(t * .6) * .5);
    beam.position.copy(from).add(to).multiplyScalar(.5);
    beam.scale.y = from.distanceTo(to);
    beam.quaternion.setFromUnitVectors(axis, direction.copy(to).sub(from).normalize());
    target.position.copy(to); target.position.y += .03;
  };
}

function ship(s) {
  // Flatten the viewing angle so the hull sits on the printed waterline.
  s.camera.position.set(4, 1.66, 6.5);
  const boat = new T.Group(); s.root.add(boat);
  const enamel = material(0xf2e6c5), trim = material(0xc87028), glass = material(0x133442, { metalness: .68 });
  const hull = new T.Shape();
  hull.moveTo(0, 1.35); hull.bezierCurveTo(.55, .8, .57, -.7, .38, -1.05);
  hull.lineTo(-.38, -1.05); hull.bezierCurveTo(-.57, -.7, -.55, .8, 0, 1.35);
  const deck = (height, depth, size, surface) => {
    const part = mesh(boat, new T.ExtrudeGeometry(hull, { depth, bevelSegments: 2, bevelSize: .025, bevelThickness: .02 }), surface, [0, height, 0]);
    part.rotation.x = -Math.PI / 2; part.scale.set(size, size, 1);
  };
  deck(0, .16, .96, glass); deck(.16, .14, 1, enamel); deck(.21, .035, 1.03, trim);
  box(boat, [.68, .18, .96], enamel, [0, .38, -.15]);
  box(boat, [.64, .19, .89], glass, [0, .55, -.15]);
  box(boat, [.73, .06, .98], trim, [0, .68, -.15]);
  for (const sign of [-1, 1]) {
    for (const z of [-.58, -.08, .28]) box(boat, [.025, .22, .03], enamel, [sign * .32, .55, z]);
    rod(boat, v(sign * .36, .32, .76), v(sign * .36, .47, .76), .013, enamel);
    rod(boat, v(sign * .36, .47, .76), v(0, .47, 1.24), .013, enamel);
    box(boat, [.135, .035, .22], glass, [sign * .2, .74, -.35]);
  }
  rod(boat, v(0, .31, 1.24), v(0, .47, 1.24), .013, enamel);
  rod(boat, v(0, .68, .12), v(0, 1.16, .12), .018, enamel);
  mesh(boat, new T.CylinderGeometry(.12, .12, .055, 16), enamel, [0, .95, .12]);
  ball(boat, .046, material(0xffab47, { emissive: 0xff9813, emissiveIntensity: 1 }), [0, 1.16, .12]);
  // Soft contact with the lake. Break up the shadow with a few cuts of gold
  // instead of placing the model on a solid disc or drawing a second scene.
  const reflection = texture(256, 384, (ctx, w, h) => {
    ctx.translate(w / 2, h / 2); ctx.scale(w / 2, h / 2);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(.36, '#061529e8'); shade.addColorStop(1, '#06152900');
    ctx.fillStyle = shade; ctx.fillRect(-1, -1, 2, 2);
    ctx.fillStyle = '#ffcb774d';
    for (let j = 0; j < 38; j++) ctx.fillRect(.42 + Math.sin(j * 24) * .19, j / 24 - .86, .19, .016);
  });
  const shadow = mesh(boat, new T.PlaneGeometry(2.14, 3.64), new T.MeshBasicMaterial({ map: reflection, transparent: true, depthWrite: false }), [.05, -.025, 0]);
  shadow.rotation.x = -Math.PI / 2; shadow.castShadow = false;
  const ripples = Array.from({ length: 5 }, (_, i) => {
    const wave = ring(s.root, 1 + i * .25, .006, new T.MeshBasicMaterial({ color: 0xffecb8, transparent: true, opacity: .9 - .16 * i }));
    wave.rotation.x = -Math.PI / 2; wave.position.y = -.63;
    return wave;
  });
  return t => {
    boat.position.y = -.63 + Math.sin(t * .8) * .026;
    boat.rotation.set(Math.sin(t * .75) * .027, -.53 + Math.sin(t * .25) * .12, Math.cos(t * .9) * .035);
    ripples.forEach((r, i) => r.scale.setScalar(1 + Math.sin(t * .7 - i) * .045));
  };
}

function culture(s) {
  s.camera.position.set(2.9, 1.7, 6.8); s.camera.lookAt(0, 0, 0);
  const pattern = texture(768, 512, (ctx, w, h) => {
    ctx.fillStyle = '#711f29'; ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 3;
    for (let row = 0; row < 5; row++) for (let col = 0; col < 8; col++) {
      const x = col * 96 + 48, y = row * 102 + 51;
      ctx.strokeStyle = (row + col) % 2 ? '#dba575' : '#edddbb';
      for (const r of [34, 24, 10]) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.stroke(); }
    }
    // Contrasting bands at the selvedges and finer thread between motifs.
    for (const y of [12, h - 12]) {
      ctx.fillStyle = '#341629'; ctx.fillRect(0, y - 12, w, 24);
      ctx.strokeStyle = '#f5cb82'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, y - 9); ctx.lineTo(w, y - 9);
      ctx.moveTo(0, y + 9); ctx.lineTo(w, y + 9); ctx.stroke();
      for (let i = 12; i < w; i += 24) {
        ctx.save(); ctx.translate(i, y); ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-5, -5, 10, 10); ctx.restore();
      }
    }
    ctx.fillStyle = '#fac385';
    for (let x = 12; x < w; x += 24) for (let y = 102; y < h - 24; y += 102) ctx.fillRect(x, y, 8, 3);
    ctx.strokeStyle = '#eac6a433'; ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 4) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  });
  const geometry = new T.PlaneGeometry(3.6, 2.2, 48, 24);
  const base = geometry.attributes.position.array.slice();
  const cloth = mesh(s.root, geometry, material(0xffffff, { map: pattern, side: T.DoubleSide, roughness: .9, metalness: 0 }));
  cloth.position.y = .05;
  s.fabric = cloth.material;
  rod(s.root, v(-2.03, 1.3, 0), v(2.03, 1.3, 0), .025, material(0xd4ab80));
  for (const x of [-1.6, -.8, 0, .8, 1.6]) rod(s.root, v(x, 1.11, 0), v(x, 1.3, 0), .022, material(ivory));
  for (const sign of [-1, 1]) ball(s.root, .052, material(0xe5b175), [sign * 2.03, 1.3, 0]);
  const shape = new T.Shape(); shape.moveTo(0, .5); shape.lineTo(.5, 0); shape.lineTo(0, -.5); shape.lineTo(-.5, 0); shape.closePath();
  const pendant = mesh(s.root, new T.ExtrudeGeometry(shape, { depth: .06, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }), material(0xd89c6d), [0, -.15, .65]);
  const inset = box(pendant, [.4, .4, .02], material(0x743c2d), [0, 0, .09]); inset.rotation.z = Math.PI / 4;
  box(pendant, [.13, .13, .02], material(ivory), [0, 0, .11]).rotation.z = Math.PI / 4;
  return t => {
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1];
      p.setZ(i, Math.sin(x * 4 + t * .65) * .13 * (1.3 - y) + Math.cos(x * 1.3) * .16);
    }
    p.needsUpdate = true; geometry.computeVertexNormals();
    pendant.rotation.y = Math.sin(t * .5) * .25;
    pendant.position.y = -.15 + Math.sin(t * .8) * .06;
  };
}

function piano(s) {
  s.camera.position.set(3.3, 3.3, 6.2); s.camera.lookAt(0, -.15, 0);
  const object = new T.Group(); s.root.add(object);
  const wood = material(0x592c24), brass = material(0xe3a962);
  box(object, [3.9, .22, 1.95], wood, [0, -.25, 0]);
  box(object, [3.91, .018, 1.96], brass, [0, -.29, 0]);
  box(object, [3.79, .06, 1.87], material(0x221c21), [0, -.39, 0]);
  for (const x of [-1.89, 1.89]) {
    box(object, [.13, .21, 1.95], wood, [x, -.05, 0]);
    for (const z of [-.82, .81]) mesh(object, new T.CylinderGeometry(.022, .022, .01, 10), brass, [x, .058, z]);
  }
  box(object, [3.72, .06, .75], material(dark), [0, -.12, -.55]);
  const display = texture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#122014'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d1ff54'; ctx.lineWidth = 3; ctx.beginPath();
    for (let x = 0; x < w; x++) { const y = h / 2 + Math.sin(x * .06) * 36; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
  });
  const screen = mesh(object, new T.PlaneGeometry(1.35, .37), new T.MeshBasicMaterial({ map: display }), [-1.02, -.075, -.55]); screen.rotation.x = -Math.PI / 2;
  box(object, [1.42, .02, .45], brass, [-1.02, -.09, -.55]);
  const keys = Array.from({ length: 14 }, (_, i) => {
    const pivot = new T.Group(); object.add(pivot); pivot.position.set(-1.68 + i * .258, -.08, -.05);
    box(pivot, [.24, .12, .85], material(ivory), [0, 0, .425]); return pivot;
  });
  for (const i of [0, 1, 3, 4, 5, 7, 8, 10, 11, 12]) box(object, [.13, .13, .46], material(0x162018), [-1.55 + i * .258, .03, .18]);
  const bars = Array.from({ length: 10 }, (_, i) => box(object, [.05, .025, .23], material(lime, { emissive: lime, emissiveIntensity: .5 }), [i * .11, -.075, -.55]));
  for (const x of [1.35, 1.65]) mesh(object, new T.CylinderGeometry(.1, .11, .12, 20), material(0xdba36e), [x, -.015, -.55]);
  return t => {
    object.rotation.y = -.16 + Math.sin(t * .32) * .1;
    keys.forEach((key, i) => { const press = s.playKey == null ? Math.max(0, Math.sin(t * 2 - i * .8)) ** 12 : Number(s.playKey === i); key.rotation.x = press * .1; key.children[0].material.color.setHex(press > .4 ? lime : ivory); });
    bars.forEach((bar, i) => { bar.scale.z = .2 + (Math.sin(t * 2.6 + i * .8) + 1) * .5; });
  };
}

// The last browser contains a small working version of the opening scene.
// Paint the type once per language. The ribbon itself is real geometry.
function web(s) {
  s.camera.position.set(3.25, 2.1, 7); s.camera.lookAt(0, 0, 0);
  s.radius = 2.24;
  const panels = [];
  let face;
  for (let i = 0; i < 3; i++) {
    const panel = new T.Group(); s.root.add(panel);
    panel.position.set(-.2 + i * .16, .25 - i * .16, -.85 + i * .65);
    box(panel, [3.3, 2.05, .065], material(i === 2 ? 0x9db688 : 0x4d6548));
    const map = texture(768, 480, (ctx, w, h) => {
      ctx.fillStyle = i === 2 ? '#10110f' : '#233124'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#55604c'; ctx.fillRect(0, 42, w, 2);
      for (let j = 0; j < 3; j++) {
        ctx.beginPath(); ctx.arc(24 + j * 20, 22, 5, 0, 7);
        ctx.fillStyle = j ? '#91a67e' : '#d1ff54'; ctx.fill();
      }
      ctx.fillStyle = '#465241'; ctx.fillRect(262, 16, 244, 11);
      if (i < 2) return;
      ctx.save(); ctx.translate(42, 76); ctx.scale(.63, .63);
      ctx.lineWidth = 5; ctx.strokeStyle = '#d1ff54'; ctx.lineCap = 'round';
      document.querySelectorAll('.wordmark .signature path').forEach(path => ctx.stroke(new Path2D(path.getAttribute('d'))));
      ctx.restore();
      ctx.strokeStyle = '#475039'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(564, 251, 157, 0, 2 * Math.PI); ctx.stroke();
      ctx.fillStyle = '#9aa28f'; ctx.fillRect(43, 344, 249, 6); ctx.fillRect(43, 362, 189, 6);
      ctx.fillStyle = '#d1ff54'; ctx.fillRect(43, 396, 125, 42);
    });
    if (i === 2) face = map;
    mesh(panel, new T.PlaneGeometry(3.25, 2), new T.MeshBasicMaterial({ map, toneMapped: false }), [0, 0, .034]);
    panels.push(panel);
  }
  function paintTitle() {
    const ctx = face.image.getContext('2d');
    const en = document.documentElement.lang === 'en';
    ctx.fillStyle = '#10110f'; ctx.fillRect(28, 130, 360, 200);
    ctx.font = en ? '800 50px Syne, sans-serif' : 'bold 76px sans-serif';
    ctx.fillStyle = '#efefe7';
    ctx.fillText(en ? 'IDEAS' : '让想法', 38, en ? 182 : 210);
    if (en) ctx.fillText('INTO', 38, 244);
    else ctx.fillText('成为', 38, 300);
    ctx.fillStyle = '#d1ff54';
    ctx.fillText(en ? 'REALITY.' : '现实。', en ? 38 : 190, en ? 306 : 300, en ? 305 : 197);
    face.needsUpdate = true;
  }
  s.translate = paintTitle;
  paintTitle();
  const miniature = new T.Group(); panels[2].add(miniature);
  miniature.position.set(.87, .03, .38); miniature.scale.setScalar(.325);
  const animateRibbon = hero({ root: miniature }, true);
  miniature.traverse(o => { o.castShadow = false; });
  const chip = new T.Group(); s.root.add(chip); chip.position.set(-1.67, -.55, 1);
  box(chip, [.57, .57, .09], material(ivory));
  const label = texture(128, 128, ctx => { ctx.fillStyle = '#e1e7ce'; ctx.fillRect(0, 0, 128, 128); ctx.fillStyle = '#284324'; ctx.font = 'bold 44px monospace'; ctx.textAlign = 'center'; ctx.fillText('</>', 64, 80); });
  mesh(chip, new T.PlaneGeometry(.55, .55), new T.MeshBasicMaterial({ map: label }), [0, 0, .05]);
  return (t, progress = 0) => {
    panels.forEach((panel, i) => {
      panel.position.y = .25 - i * .16 + Math.sin(t * .55 + i * .9) * .055;
      panel.rotation.y = Math.sin(t * .3) * .07;
    });
    animateRibbon(t, progress);
    chip.position.y = -.55 + Math.sin(t * .8) * .1;
    chip.rotation.set(.05, Math.sin(t * .5) * .14, -.1);
  };
}

function pcb(s) {
  s.camera.position.set(3.5, 3.4, 6.2); s.camera.lookAt(0, 0, 0);
  const assembly = new T.Group(); s.root.add(assembly);
  const copper = material(0xe09d60, { metalness: .57, roughness: .32 });
  const solder = material(0xc4d2af, { metalness: .78 });
  const plastic = material(0x162019, { roughness: .65, metalness: .1 });
  const glow = new T.MeshBasicMaterial({ color: lime, toneMapped: false });
  const layers = [];
  for (let i = 0; i < 4; i++) {
    const layer = new T.Group(); assembly.add(layer); layers.push(layer);
    box(layer, [3.45, .055, 2.2], material([0x294334,0x875432,0xa16b42,0x285347][i]));
    // Concept routing only: no product topology or proprietary circuit is used.
    for (let route = 0; route < 5; route++) {
      const z = -.78 + route * .34;
      const points = [v(-1.4, .035, z), v(-.8 + (route % 2) * .15, .035, z), v(-.5, .035, z + .16), v(.75, .035, z + .16), v(1.35, .035, z - .06)];
      for (let j = 0; j < points.length - 1; j++) rod(layer, points[j], points[j + 1], .013, copper);
      for (const x of [-1.4, 1.35]) { const pad = ring(layer, .044, .013, solder, [x, .042, x < 0 ? z : z - .06]); pad.rotation.x = -Math.PI / 2; }
    }
    for (const x of [-1.55, 1.55]) for (const z of [-.94, .94]) {
      const hole = ring(layer, .065, .019, solder, [x, .035, z]); hole.rotation.x = -Math.PI / 2;
    }
  }
  const top = layers[3];
  box(top, [.86, .13, .82], plastic, [-.25, .1, -.02]);
  box(top, [.64, .007, .58], material(0x344332), [-.25, .17, -.02]);
  for (let i = 0; i < 8; i++) {
    for (const side of [-1, 1]) {
      box(top, [.18, .025, .045], solder, [-.25 + side * .5, .07, -.34 + i * .09]);
      box(top, [.045, .025, .18], solder, [-.57 + i * .09, .07, -.02 + side * .5]);
    }
  }
  // Terminal banks, passives and debug header make the module read as hardware.
  for (const x of [-1.26, 1.22]) for (let i = 0; i < 4; i++) {
    box(top, [.32, .27, .33], material(0x628568), [x, .17, -.6 + i * .38]);
    mesh(top, new T.CylinderGeometry(.06, .06, .015, 16), solder, [x, .315, -.6 + i * .38]);
    box(top, [.17, .095, .018], plastic, [x, .2, -.42 + i * .38]);
  }
  for (let i = 0; i < 6; i++) {
    box(top, [.13, .06, .07], i % 2 ? copper : plastic, [.15 + i * .13, .07, .77]);
    box(top, [.035, .15, .035], solder, [-.76 + i * .13, .16, -.88]);
  }
  const marking = texture(384, 64, (ctx, w, h) => {
    ctx.fillStyle = '#304b32'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#cddbb8'; ctx.font = '19px monospace'; ctx.fillText('ANALOG / 4-LAYER STUDY', 10, 40);
  });
  const label = mesh(top, new T.PlaneGeometry(1.25, .2), new T.MeshBasicMaterial({ map: marking }), [-.15, .038, .98]); label.rotation.x = -Math.PI / 2;
  const viaColumns = [];
  for (const x of [-1.55, 1.55]) for (const z of [-.94, .94]) {
    viaColumns.push(rod(assembly, v(x, -1, z), v(x, 1, z), .009, copper));
  }
  const pulse = ball(top, .042, glow);
  const trace = new T.CatmullRomCurve3([v(-1.4,.06,-.44),v(-.65,.06,-.44),v(-.5,.06,-.28),v(.75,.06,-.28),v(1.35,.06,-.5)]);
  return t => {
    const spacing = .27 + Math.sin(t * .42) * .055 + (s.explode ?? 0)*.4;
    layers.forEach((layer, i) => { layer.position.y = -.58 + i * spacing; });
    viaColumns.forEach(column => { column.position.y = -.58 + 1.5 * spacing; column.scale.y = (spacing * 3 + .05) / 2; });
    assembly.rotation.y = -.14 + Math.sin(t * .24) * .12;
    pulse.position.copy(trace.getPoint((t * .15 + .2) % 1));
  };
}

function knowledge(s) {
  s.camera.position.set(2.5, 1.8, 7); s.camera.lookAt(0, 0, 0);
  const cloud = new T.Group(); cloud.position.set(1.15, -.12, -.35); s.root.add(cloud);
  const shell = material(0x6388a2, { metalness: .62, roughness: .3 });
  const glow = new T.MeshBasicMaterial({ color: lime, toneMapped: false });
  for (let i = 0; i < 3; i++) {
    mesh(cloud, new T.CylinderGeometry(.64, .64, .28, 56), shell, [0, -.45 + i * .39, 0]);
    const rim = ring(cloud, .645, .012, i === 2 ? glow : material(0x86c6dc), [0, -.3 + i * .39, 0]); rim.rotation.x = Math.PI / 2;
  }
  const documents = [];
  for (let i = 0; i < 3; i++) {
    const doc = new T.Group(); s.root.add(doc); documents.push(doc);
    doc.position.set(-1.7 + i * .3, .28 - i * .15, -.55 + i * .27);
    box(doc, [.93, 1.26, .055], material(i === 2 ? 0xe4edf2 : 0x6487a2), [0,0,0]);
    box(doc, [.16, .19, .007], material(0x365870), [-.25,.38,.032]);
    for (let j = 0; j < 4; j++) box(doc, [.58 - j % 2 * .12, .025, .009], material(0x435b6d), [-j % 2 * .06, .13-j*.15, .034]);
    box(doc, [.29, .075, .009], material(0x6698b4), [-.14,-.43,.034]);
  }
  const gate = new T.Group(); gate.position.set(-.05, -.1, .6); s.root.add(gate);
  const shield = new T.Shape(); shield.moveTo(0,.57); shield.lineTo(.43,.37); shield.lineTo(.36,-.17); shield.quadraticCurveTo(.2,-.43,0,-.56); shield.quadraticCurveTo(-.2,-.43,-.36,-.17); shield.lineTo(-.43,.37); shield.closePath();
  mesh(gate, new T.ExtrudeGeometry(shield,{depth:.07,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2}), material(0x234051));
  rod(gate, v(-.2,0,.11), v(-.04,-.15,.11), .026, glow);
  rod(gate, v(-.04,-.15,.11), v(.23,.19,.11), .026, glow);
  const routes = [
    new T.CatmullRomCurve3([v(-1.2,-.5,.12),v(-.83,-.7,.5),v(-.2,-.72,.6),v(0,-.1,.6)]),
    new T.CatmullRomCurve3([v(.1,.18,.6),v(.55,.55,.35),v(1.15,.8,-.35)]),
    new T.CatmullRomCurve3([v(1.5,-.45,-.35),v(1.65,-.82,.1),v(.65,-.9,.8),v(.2,-.7,.65)])
  ];
  routes.forEach(curve => mesh(s.root, new T.TubeGeometry(curve, 48, .012, 6, false), material(0x79b2cb)));
  const packets = routes.map(() => ball(s.root, .045, glow));
  const delivery = new T.Group(); delivery.position.set(.88,-.81,1); s.root.add(delivery);
  box(delivery,[.58,.32,.07],material(0xa8c6d8));
  box(delivery,[.48,.21,.008],material(0x122335),[0,.015,.04]);
  rod(delivery,v(0,-.14,0),v(0,-.25,0),.035,shell); box(delivery,[.3,.03,.16],shell,[0,-.25,0]);
  return t => {
    documents.forEach((doc,i) => { doc.position.y = .28-i*.15+Math.sin(t*.65+i*.8)*.045; doc.rotation.y = -.15+Math.sin(t*.27)*.09; });
    gate.rotation.y = -.12+Math.sin(t*.4)*.14;
    cloud.position.y = -.12+Math.sin(t*.5)*.035;
    packets.forEach((packet,i) => packet.position.copy(routes[i].getPoint((t*.17+i*.3)%1)));
  };
}

const factories = { hero, signal, pcb, knowledge, clock, drone, laser, ship, culture, piano, web };
export function createModel(kind) {
  const model = stage(kind);
  model.animate = factories[kind](model);
  model.animate(0);
  model.cameraDirection = model.camera.position.clone().normalize();
  model.dispose = () => {
    const geometries = new Set(), materials = new Set(), textures = new Set();
    model.scene.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) for (const m of [object.material].flat()) { materials.add(m); if (m.map) textures.add(m.map); }
      object.shadow?.dispose();
    });
    geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose());
  };
  return model;
}
