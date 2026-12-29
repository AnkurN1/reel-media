// TREASURE ISLAND, PART 3 = FINALE (R. L. Stevenson, 1883, public domain; original cartoon designs): pirates charge the fort and run;
// Jim takes Ben Gunn's little boat, cuts the Hispaniola loose, hides her in a quiet bay; back at the fort the parrot squawks (pirates hold it);
// treasure hunt with Silver: the hole is empty; Ben Gunn had moved the gold to his cave; home with the gold, Silver slips away; THE END.
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, bow, arrow } from './props.js';
import { materials } from './materials.js';
import { fabricTexture, rng } from './textures.js';
import { lerp, easeOut, easeIn, easeInOut, range, clamp, cam, place, shake } from './anim.js';
import { ENV, L, TOTAL, CAPS } from './voenv.js';

export const DURATION = TOTAL;
export const CAPTIONS = CAPS;
export const FADES = [];

const FPS = 30;
const env = (who, T) => { const a = ENV[who]; if (!a) return 0; const f = Math.floor(T * FPS); return a[Math.max(0, Math.min(a.length - 1, f))] || 0; };

// ---------------------------------------------------------------- materials
let MM = null;
function mats() {
  if (MM) return MM;
  const M = materials();
  const fab = fabricTexture(5);
  const wood = M.wood.clone(); wood.color = new THREE.Color(0xb98a5e);
  const woodDark = M.woodDark.clone(); woodDark.color = new THREE.Color(0x6a4a30);
  MM = {
    M, wood, woodDark,
    sea: new THREE.MeshStandardMaterial({ color: 0x0d4f7c, roughness: 0.22, metalness: 0.0, envMapIntensity: 0.5 }),
    seaStorm: new THREE.MeshStandardMaterial({ color: 0x0b2638, roughness: 0.25, metalness: 0.0, envMapIntensity: 0.3 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xe2c68e, roughness: 0.95, bumpMap: fab, bumpScale: 1.5 }),
    rock: new THREE.MeshStandardMaterial({ color: 0x7a736a, roughness: 0.95, bumpMap: fab, bumpScale: 4, flatShading: true }),
    rockDark: new THREE.MeshStandardMaterial({ color: 0x4a443e, roughness: 1, bumpMap: fab, bumpScale: 4, flatShading: true }),
    sail: null,
    red: new THREE.MeshStandardMaterial({ color: 0xa8322a, roughness: 0.6 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x2a5aa8, roughness: 0.6 }),
    gold: new THREE.MeshPhysicalMaterial({ color: 0xe0b040, metalness: 1, roughness: 0.28, clearcoat: 0.5 }),
    wool: new THREE.MeshStandardMaterial({ color: 0xf0ece2, roughness: 1, bumpMap: fab, bumpScale: 6 }),
    black: new THREE.MeshStandardMaterial({ color: 0x1d1a18, roughness: 0.7 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.4 }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x2b9fd0, roughness: 0.06, metalness: 0.0, clearcoat: 1, transparent: true, opacity: 0.9, emissive: 0x08324a, emissiveIntensity: 0.6 }),
    waterEye: new THREE.MeshBasicMaterial({ color: 0xdff8ff, toneMapped: false }),
    tentacle: new THREE.MeshStandardMaterial({ color: 0x8a3fc0, roughness: 0.45, envMapIntensity: 0.4 }),
    bolt: new THREE.MeshBasicMaterial({ color: 0xe6f2ff, toneMapped: false }),
  };
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#efe4cc'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#a8322a'; for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 64, 512);
  g.fillStyle = '#1d1a18'; g.beginPath(); g.arc(256, 256, 84, 0, 7); g.fill();
  g.fillStyle = '#e0b040'; g.beginPath(); g.arc(256, 256, 62, 0, 7); g.fill();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.save(); g.translate(256, 256); g.rotate(a); g.fillRect(70, -8, 40, 16); g.restore(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  MM.sail = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide, bumpMap: fab, bumpScale: 1 });
  return MM;
}
const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); return m; };

// ---------------------------------------------------------------- environment helpers
function setSky(scene, kind) {
  const u = scene.userData.sky.material.uniforms;
  if (kind === 'storm') { u.top.value.set(0x252b3a); u.mid.value.set(0x3b4456); u.horizon.value.set(0x6a7486); u.floorC.value.set(0x3b4456); }
  else if (kind === 'dusk') { u.top.value.set(0x2b4a8e); u.mid.value.set(0x6a7aae); u.horizon.value.set(0xf0b080); u.floorC.value.set(0x6a7aae); }
  else if (kind === 'cave') { u.top.value.set(0x0c0a0a); u.mid.value.set(0x120e0c); u.horizon.value.set(0x1a1410); u.floorC.value.set(0x0c0a0a); }
}
function hideGround(scene) { scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; }); }
function dimLights(scene, k, tint) { scene.traverse(c => { if (c.isLight) { c.intensity *= k; if (tint && !c.isHemisphereLight) c.color.set(tint); } }); }
export const waveH = (x, z, T, amp) => amp * (Math.sin(x * 0.45 + T * 1.3) * 0.6 + Math.sin(z * 0.6 - T * 1.1) * 0.5 + Math.sin((x + z) * 1.3 + T * 2.2) * 0.18);
function makeSea(scene, { storm = false, size = 140, seg = 180, amp = 0.25 } = {}) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const base = Float32Array.from(g.attributes.position.array);
  const m = new THREE.Mesh(g, storm ? mats().seaStorm : mats().sea); m.receiveShadow = true; scene.add(m);
  m.update = (T, a = amp) => {
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) p[i + 1] = waveH(base[i], base[i + 2], T, a);
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  };
  m.update(0);
  return m;
}
function makeRain(n = 2200, box = [-6, 6, -1, 9, -4, 10]) {
  const r = rng(3), geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 6), seeds = [];
  for (let i = 0; i < n; i++) seeds.push([box[0] + r() * (box[1] - box[0]), r(), box[4] + r() * (box[5] - box[4])]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const ls = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xbfd4ee, transparent: true, opacity: 0.28 })); ls.frustumCulled = false;
  ls.update = (T) => {
    const H = box[3] - box[2];
    for (let i = 0; i < n; i++) { const [x, o, z] = seeds[i], y = box[3] - ((o * H + T * 11) % H); pos.set([x, y, z, x - 0.06, y - 0.45, z], i * 6); }
    geo.attributes.position.needsUpdate = true;
  };
  ls.update(0);
  return ls;
}
function makeBolt(seed, from, to) {
  const r = rng(seed), pts = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector3(lerp(from[0], to[0], u) + (i && i < 14 ? (r() - 0.5) * 2.2 : 0), lerp(from[1], to[1], u), lerp(from[2], to[2], u) + (r() - 0.5) * 0.6)); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 80, 0.09, 6, false);
  const m = new THREE.Mesh(g, mats().bolt); m.visible = false; return m;
}
const flashAt = (t, times) => { let f = 0; for (const a of times) { const d = t - a; if (d >= 0 && d < 0.35) f = Math.max(f, d < 0.06 ? 1 : d < 0.12 ? 0.3 : d < 0.18 ? 0.8 : (0.35 - d) / 0.17 * 0.5); } return f; };

// ---------------------------------------------------------------- props
function makeShip() {
  const MM = mats(), g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MM.wood, [0, 0.95, 0], [0, 0, 0], [3.3, 1.0, 1.05]));
  g.add(mesh(new THREE.TorusGeometry(1, 0.05, 8, 96), MM.woodDark, [0, 0.92, 0], [Math.PI / 2, 0, 0], [3.3, 1.05, 1]));
  g.add(mesh(new THREE.TorusGeometry(1, 0.035, 8, 96), MM.red, [0, 0.62, 0], [Math.PI / 2, 0, 0], [3.05, 0.86, 1]));
  g.add(mesh(new THREE.CircleGeometry(1, 64), MM.woodDark, [0, 0.9, 0], [-Math.PI / 2, 0, 0], [3.2, 1.0, 1]));
  for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.55, 0.11, 10, 32, Math.PI * 1.15), MM.woodDark, [s * 3.05, 1.45, 0], [0, s > 0 ? Math.PI : 0, Math.PI * 0.35]));
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.6, 16), MM.woodDark, [0.1, 3.2, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 12), MM.woodDark, [0.1, 4.55, 0], [Math.PI / 2, 0, 0]));
  const sg = new THREE.PlaneGeometry(3.2, 2.8, 24, 16);
  { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 3.2 + 0.5, v = p.getY(i) / 2.8 + 0.5; p.setZ(i, 0.45 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.15 + 0.85 * v))); } sg.computeVertexNormals(); }
  g.add(mesh(sg, MM.sail, [0.22, 3.1, 0], [0, -Math.PI / 2, 0]));
  const cols = [MM.red, MM.blue, MM.gold];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const x = -2.2 + i * 0.85, zz = s * 1.02 * Math.sqrt(Math.max(0.05, 1 - (x / 3.3) ** 2));
    g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24), cols[(i + (s > 0 ? 0 : 1)) % 3], [x, 0.98, zz], [Math.PI / 2, 0, 0]));
    g.add(mesh(new THREE.SphereGeometry(0.06, 12, 8), MM.gold, [x, 0.98, zz + s * 0.03]));
    g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 8), MM.woodDark, [x + 0.42, 0.55, zz + s * 0.8], [s * 1.0, 0, 0]));
  }
  for (const s of [-1, 1]) { g.add(mesh(new THREE.SphereGeometry(0.16, 16, 12), MM.white, [-2.85, 0.78, s * 0.52], [0, 0, 0], [0.4, 1, 1.4])); g.add(mesh(new THREE.SphereGeometry(0.08, 12, 8), MM.black, [-2.92, 0.78, s * 0.56], [0, 0, 0], [0.4, 1, 1])); }
  return shadow(g);
}
function makeHorse() {
  const MM = mats(), g = new THREE.Group(), w = MM.wood, d = MM.woodDark;
  g.add(mesh(new THREE.BoxGeometry(5.0, 0.35, 2.2), d, [0, 0.75, 0]));
  for (const x of [-1.9, 1.9]) for (const z of [-1.15, 1.15]) g.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 24), d, [x, 0.55, z], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.CapsuleGeometry(0.95, 2.6, 8, 24), w, [0, 3.6, 0], [0, 0, Math.PI / 2], [1, 1, 0.8]));
  for (const x of [-1.5, 1.5]) for (const z of [-0.55, 0.55]) g.add(mesh(new THREE.CylinderGeometry(0.24, 0.2, 2.6, 16), w, [x, 2.1, z]));
  g.add(mesh(new THREE.CapsuleGeometry(0.5, 1.7, 8, 16), w, [-1.95, 5.0, 0], [0, 0, -0.55]));
  g.add(mesh(new THREE.BoxGeometry(1.5, 0.65, 0.66), w, [-2.75, 6.0, 0], [0, 0, 0.35]));
  for (const z of [-0.2, 0.2]) g.add(mesh(new THREE.ConeGeometry(0.12, 0.45, 8), w, [-2.3, 6.55, z]));
  for (const z of [-0.34, 0.34]) g.add(mesh(new THREE.SphereGeometry(0.08, 12, 8), MM.black, [-3.05, 6.12, z]));
  for (let i = 0; i < 6; i++) g.add(mesh(new THREE.BoxGeometry(0.1, 0.3, 0.5), d, [-1.6 - i * 0.16, 5.4 + i * 0.12, 0], [0, 0, -0.5]));
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.6, 10), d, [2.4, 3.0, 0], [0, 0, -0.5]));
  for (let i = 0; i < 7; i++) g.add(mesh(new THREE.BoxGeometry(0.04, 1.6, 1.4), d, [-1.6 + i * 0.5, 3.6, 0]));
  return shadow(g);
}
function lumpyRock(r, seed, mat) {
  const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position, rr = rng(seed), o = [rr() * 10, rr() * 10, rr() * 10];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 1 + 0.18 * Math.sin(x * 2.1 / r + o[0]) * Math.sin(y * 2.7 / r + o[1]) + 0.1 * Math.sin(z * 4.3 / r + o[2]);
    p.setXYZ(i, x * n, y * n, z * n);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
function makeCave() {
  const MM = mats(), g = new THREE.Group();
  const add = (r, p, s, seed, dark) => { const m = lumpyRock(r, seed, dark ? MM.rockDark : MM.rock); m.position.set(...p); m.scale.set(...s); g.add(m); };
  add(3.2, [-4.6, 3.0, 2.0], [1, 1.3, 1.2], 1); add(3.2, [4.6, 3.0, 2.0], [1, 1.3, 1.2], 2);
  add(4.2, [0, 8.4, 2.4], [1.6, 0.8, 1.1], 3); add(3.0, [-8, 4, 3], [1.2, 1.6, 1], 4); add(3.0, [8, 4, 3], [1.2, 1.6, 1], 5);
  add(5.5, [0, 6, 9], [1.6, 1.4, 1], 6, true);
  for (let i = 0; i < 8; i++) add(0.5 + (i % 3) * 0.3, [-6 + i * 1.7, 0.2, -1.2 - (i % 2)], [1, 0.6, 1], 10 + i);
  g.add(mesh(new THREE.PlaneGeometry(8, 9), new THREE.MeshBasicMaterial({ color: 0x0a0807 }), [0, 4, 4.5]));
  return shadow(g);
}
function makeSheep(seed) {
  const MM = mats(), g = new THREE.Group(), r = rng(seed);
  for (let i = 0; i < 9; i++) g.add(mesh(new THREE.SphereGeometry(0.22 + r() * 0.06, 16, 12), MM.wool, [(r() - 0.5) * 0.5, 0.62 + (r() - 0.5) * 0.18, (r() - 0.5) * 0.3]));
  g.add(mesh(new THREE.SphereGeometry(0.14, 16, 12), MM.black, [-0.42, 0.72, 0], [0, 0, 0], [1.2, 1, 0.9]));
  for (const x of [-0.18, 0.18]) for (const z of [-0.12, 0.12]) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.45, 8), MM.black, [x, 0.25, z]));
  return shadow(g);
}
function makeFire() {
  const g = new THREE.Group(), MM = mats();
  for (let i = 0; i < 5; i++) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 8), MM.woodDark, [0, 0.08, 0], [Math.PI / 2 - 0.2, i * 1.25, 0]));
  const glows = [glowSprite(0xff8a30, 1.6), glowSprite(0xffd070, 0.8), glowSprite(0xff5020, 2.6)];
  glows.forEach((s, i) => { s.position.y = 0.35 + i * 0.1; g.add(s); });
  const light = new THREE.PointLight(0xff9040, 30, 14, 1.6); light.position.y = 0.8; light.castShadow = true; light.shadow.mapSize.set(512, 512); g.add(light);
  const sp = sparks(40, { speed: 0.9, spread: 0.6, gravity: 0.6, life: 1.4, color: [1, 0.6, 0.2], size: 0.05, dir: new THREE.Vector3(0, 1, 0) }); g.add(sp);
  g.update = (T) => {
    const f = 0.85 + 0.15 * Math.sin(T * 17) * Math.sin(T * 7.3 + 1);
    light.intensity = 30 * f; glows[0].scale.setScalar(1.6 * f); glows[2].material.opacity = 0.5 * f;
    sp.update(T % 1.4);
  };
  return g;
}
function makeTrident() {
  const MM = mats(), g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 10), MM.gold, [0, 1.2, 0]));
  g.add(mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), MM.gold, [0, 2.4, 0]));
  for (const x of [-0.25, 0, 0.25]) g.add(mesh(new THREE.ConeGeometry(0.05, 0.45, 8), MM.gold, [x, 2.65, 0]));
  return g;
}
function makeTentacle(seed, base, height) {
  const MM = mats(), r = rng(seed), ph = r() * 6, g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BufferGeometry(), MM.tentacle); m.castShadow = true; g.add(m);
  g.update = (T, rise) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, h = height * Math.max(0.02, rise); pts.push(new THREE.Vector3(base[0] + Math.sin(u * 3 + T * 1.6 + ph) * 0.6 * u, -1 + u * (h + 1), base[2] + Math.cos(u * 2.4 + T * 1.3 + ph) * 0.5 * u)); }
    m.geometry.dispose();
    const curve = new THREE.CatmullRomCurve3(pts), N = 48, R = 14;
    const tg = new THREE.TubeGeometry(curve, N, 1, R, false);
    const p = tg.attributes.position, n = tg.attributes.normal, fr = curve.computeFrenetFrames(N, false);
    for (let i = 0; i <= N; i++) {
      const u = i / N, c = curve.getPointAt(u), rad = 0.42 * (1 - u * 0.85);
      for (let j = 0; j <= R; j++) {
        const k = i * (R + 1) + j, v = (j / R) * Math.PI * 2, cs = Math.cos(v), sn = Math.sin(v);
        const nx = cs * fr.normals[i].x + sn * fr.binormals[i].x, ny = cs * fr.normals[i].y + sn * fr.binormals[i].y, nz = cs * fr.normals[i].z + sn * fr.binormals[i].z;
        p.setXYZ(k, c.x + nx * rad, c.y + ny * rad, c.z + nz * rad);
      }
    }
    tg.computeVertexNormals(); m.geometry = tg;
  };
  g.update(0, 0);
  return g;
}

// ---------------------------------------------------------------- people + poses
const ODY_OPTS = { cloth: 0xa8322a, hair: 0x2a1a10, beard: true, limbSkin: true, belt: 0xc9a040 };
const CREW_OPTS = [
  { cloth: 0x3f6f9a, hair: 0x3a2a20, beard: true, limbSkin: true, belt: 0x5a3a22, skin: 0xc99067 },
  { cloth: 0x4f7f5a, hair: 0x1a1414, limbSkin: true, belt: 0x5a3a22 },
  { cloth: 0xc98a3a, hair: 0x7a4a2a, beard: true, limbSkin: true, belt: 0x5a3a22, skin: 0xe8b48a },
];
const ody = () => makeHuman('greek', ODY_OPTS);
const crew = (i) => makeHuman('greek', CREW_OPTS[i % 3]);
const idle = (t, k = 1) => Math.sin(t * 1.6) * 0.012 * k;
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
function stand(h, t, extra = {}) { const p = { ...STAND, ...extra }; p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0]; h.setPose(p); }
function walk(h, t, speed = 1, extra = {}) {
  const a = Math.sin(t * 5.5 * speed), b = Math.abs(Math.cos(t * 5.5 * speed));
  h.setPose({ ...STAND, lHip: [a * 0.5, 0, 0.05], rHip: [-a * 0.5, 0, -0.05], lKn: [Math.max(0, -a) * 0.8, 0, 0], rKn: [Math.max(0, a) * 0.8, 0, 0],
    lSh: [-a * 0.45, 0, 0.14], rSh: [a * 0.45, 0, -0.14], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0], drop: -0.03 * b, chest: [0.06, 0, 0], ...extra });
}
function tiptoe(h, t, extra = {}) {
  const a = Math.sin(t * 3.2);
  h.setPose({ ...STAND, lHip: [a * 0.35 - 0.25, 0, 0.05], rHip: [-a * 0.35 - 0.25, 0, -0.05], lKn: [0.5 + Math.max(0, -a) * 0.5, 0, 0], rKn: [0.5 + Math.max(0, a) * 0.5, 0, 0],
    lSh: [-0.6, 0, 0.5], rSh: [-0.6, 0, -0.5], lEl: [-1.3, 0, 0], rEl: [-1.3, 0, 0], chest: [0.35, 0, 0], neck: [0.1, 0, 0], drop: -0.12, ...extra });
}
const WAVE = (t) => ({ rSh: [-2.6, 0, -0.3 + Math.sin(t * 9) * 0.25], rEl: [-0.4, 0, 0] });
const SCARED = { lSh: [-0.4, 0, 0.9], rSh: [-0.4, 0, -0.9], lEl: [-1.6, 0, 0], rEl: [-1.6, 0, 0], chest: [-0.12, 0, 0], neck: [-0.15, 0, 0] };
function blink(h, t, seed = 0, closed = 0) {
  const ph = ((t + seed * 1.7) % 3.3), b = closed > 0 ? closed : ph < 0.12 ? 1 - Math.abs(ph - 0.06) / 0.06 : 0;
  for (const s of [-1, 1]) { const lid = h.parts['lid' + s]; if (lid) lid.rotation.x = Math.max(lid.rotation.x, 0.25 + b * 1.45); }
}
function talk(h, who, T, extra = 0) { h.setMouth(Math.min(1, env(who, T) * 0.9 + extra)); }

// ---------------------------------------------------------------- shared sets
function seaScene(makeStage, { storm = false, sky = null } = {}) {
  const scene = makeStage({ shadowSize: 7, sunDir: [-6, 10, -4], sun: storm ? 1.1 : 2.4 });
  hideGround(scene); setSky(scene, sky || (storm ? 'storm' : null));
  if (storm) dimLights(scene, 0.55, 0xb8c8e8);
  const sea = makeSea(scene, { storm, amp: storm ? 0.55 : 0.18 });
  const ship = makeShip(); scene.add(ship);
  return { scene, sea, ship };
}
function bobShip(ship, T, amp, x = 0, z = 0, yaw = 0) {
  ship.position.set(x, waveH(x, z, T, amp) - 0.35, z);
  ship.rotation.set(amp * 0.35 * Math.sin(T * 1.2 + 0.5), yaw, amp * 0.25 * Math.sin(T * 1.0 + 1.3));
}
function onDeck(ship, list, yaw) { list.forEach((h, i) => { h.root.position.set(-0.6 + i * 0.9, 0.9, (i - 1) * 0.35); h.root.rotation.y = yaw; ship.add(h.root); }); }
function caveOutside(makeStage) {
  const scene = makeStage({ shadowSize: 12, sunDir: [-8, 12, -6], sun: 2.6 });
  hideGround(scene);
  const sea = makeSea(scene, { amp: 0.12, size: 160 });
  const beach = mesh(new THREE.CylinderGeometry(26, 28, 1, 64), mats().sand, [0, 0.05, 6]); beach.receiveShadow = true; scene.add(beach);
  const cave = makeCave(); cave.position.set(0, 0.5, 10); scene.add(cave);
  return { scene, sea, cave };
}
function caveInside(makeStage) {
  const scene = makeStage({ shadowSize: 8, sunDir: [-2, 8, -10], sun: 0.25 });
  hideGround(scene); setSky(scene, 'cave'); dimLights(scene, 0.12);
  const MM = mats();
  const floor = mesh(new THREE.PlaneGeometry(40, 40), MM.rockDark, [0, 0, 0], [-Math.PI / 2, 0, 0]); floor.receiveShadow = true; scene.add(floor);
  for (let i = 0; i < 9; i++) { const r = lumpyRock(3 + (i % 3), 30 + i, i % 2 ? MM.rock : MM.rockDark); const a = (i / 9) * Math.PI * 1.3 + 0.9; r.position.set(Math.cos(a) * 9, 2.5, Math.sin(a) * 9 + 2); r.scale.set(1, 1.6, 1); scene.add(shadow(r)); }
  const roof = lumpyRock(10, 50, MM.rockDark); roof.position.set(0, 13, 3); roof.scale.set(1.2, 0.5, 1.2); scene.add(roof);
  const fire = makeFire(); fire.position.set(-1.6, 0, 3.2); scene.add(fire);
  for (let i = 0; i < 4; i++) { const s = makeSheep(60 + i); s.position.set(2.2 + (i % 2) * 1.1, 0, 3.5 + i * 0.7); s.rotation.y = 0.5 + i; scene.add(s); }
  const exit = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshBasicMaterial({ color: 0xcfe8ff, toneMapped: false })); exit.position.set(0, 2.6, -9.5); scene.add(exit);
  const eg = glowSprite(0xbfe0ff, 9); eg.position.set(0, 2.6, -9.3); eg.material.opacity = 0.5; scene.add(eg);
  return { scene, fire };
}
function cyclops() {
  const h = makeHuman('greek', { cloth: 0x6a4a2a, skin: 0xb8b87a, hair: 0x2a1e14, beard: true, limbSkin: true, belt: 0x3a2a1a, oneEye: true });
  h.root.scale.setScalar(3.2); return h;
}
const SIT = { lHip: [-1.45, 0, 0.25], rHip: [-1.45, 0, -0.25], lKn: [1.55, 0, 0], rKn: [1.55, 0, 0], lSh: [-0.2, 0, 0.3], rSh: [-0.2, 0, -0.3], lEl: [-0.6, 0, 0], rEl: [-0.6, 0, 0], drop: -0.5 };
function poseidon() {
  const MM = mats(), h = makeHuman('greek', { beard: true, limbSkin: true });
  h.root.traverse(c => { if (c.isMesh) { const eye = c.material.isMeshPhysicalMaterial && c.material.clearcoat === 1 && (c.geometry.parameters?.radius ?? 1) < 0.02; c.material = eye ? MM.waterEye : MM.water; c.castShadow = false; } });
  const crown = new THREE.Group();
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; crown.add(mesh(new THREE.ConeGeometry(0.018, 0.08, 6), MM.gold, [Math.cos(a) * 0.085, 0.24, Math.sin(a) * 0.085])); }
  crown.add(mesh(new THREE.TorusGeometry(0.088, 0.012, 8, 32), MM.gold, [0, 0.205, 0], [Math.PI / 2, 0, 0]));
  h.j.head.add(crown);
  const tri = makeTrident(); tri.scale.setScalar(0.55); tri.position.set(0, -0.12, 0.02); tri.rotation.x = -Math.PI / 2; h.j.rWr.add(tri);
  h.root.scale.setScalar(14);
  return h;
}
const headPos = (scene, h) => { scene.updateMatrixWorld(true); return h.j.head.getWorldPosition(new THREE.Vector3()); };

// ================================================================= PART 2 additions
const MAT2 = {};
function m2() {
  if (MAT2.leather) return MAT2;
  const fab = fabricTexture(5);
  Object.assign(MAT2, {
    leather: new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.75, bumpMap: fab, bumpScale: 3 }),
    rope: new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.9, bumpMap: fab, bumpScale: 4 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x5f9e47, roughness: 1, bumpMap: fab, bumpScale: 3, flatShading: true }),
    pink: new THREE.MeshStandardMaterial({ color: 0xf2a0a8, roughness: 0.6 }),
    pinkD: new THREE.MeshStandardMaterial({ color: 0xd9707e, roughness: 0.6 }),
    wax: new THREE.MeshStandardMaterial({ color: 0xf2d04a, roughness: 0.4, emissive: 0x6a5010, emissiveIntensity: 0.4 }),
    herb: new THREE.MeshStandardMaterial({ color: 0x4fc060, emissive: 0x2a8a3a, emissiveIntensity: 1.2 }),
    flower: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.5 }),
    scylla: new THREE.MeshStandardMaterial({ color: 0x4f7a6a, roughness: 0.45, envMapIntensity: 0.4 }),
    eyeY: new THREE.MeshBasicMaterial({ color: 0xffe060, toneMapped: false }),
    tooth: new THREE.MeshStandardMaterial({ color: 0xf6f1e4, roughness: 0.3 }),
    cow: new THREE.MeshStandardMaterial({ color: 0xf2c060, roughness: 0.5, metalness: 0.2, emissive: 0x8a5a10, emissiveIntensity: 0.5 }),
    table: new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: 0.7 }),
    marble: new THREE.MeshStandardMaterial({ color: 0xf1ece2, roughness: 0.5 }),
  });
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(256, 256, 10, 256, 256, 256); gr.addColorStop(0, '#02101c'); gr.addColorStop(0.35, '#0a3550'); gr.addColorStop(1, '#2a7aa0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(230,245,255,0.85)'; g.lineWidth = 7;
  for (let k = 0; k < 6; k++) { g.beginPath(); for (let a = 0; a < 9; a += 0.05) { const r = 18 + a * 26, th = a + k * Math.PI / 3; const x = 256 + Math.cos(th) * r, y = 256 + Math.sin(th) * r; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  MAT2.whirl = new THREE.MeshStandardMaterial({ map: t, roughness: 0.2, transparent: true });
  const nv = document.createElement('canvas'); nv.width = 128; nv.height = 128; const n = nv.getContext('2d');
  n.fillStyle = '#ffd860'; n.font = 'bold 110px serif'; n.textAlign = 'center'; n.textBaseline = 'middle'; n.fillText('\u266A', 64, 70);
  const nt = new THREE.CanvasTexture(nv); nt.colorSpace = THREE.SRGBColorSpace;
  MAT2.note = new THREE.SpriteMaterial({ map: nt, transparent: true, toneMapped: false, depthWrite: false });
  return MAT2;
}
function makeIthaca() { const g = new THREE.Group(); const r = lumpyRock(9, 81, m2().grass); r.scale.set(2.2, 0.55, 1.3); g.add(r); const r2 = lumpyRock(5, 82, mats().rock); r2.position.set(-6, 1, 2); r2.scale.set(1.2, 0.9, 1); g.add(r2); return g; }
function makeBag() {
  const M2 = m2(), g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  body.add(mesh(new THREE.SphereGeometry(0.32, 32, 24), M2.leather, [0, 0.3, 0], [0, 0, 0], [1, 0.9, 1]));
  const neck = mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.16, 20), M2.leather, [0, 0.62, 0]); body.add(neck);
  body.add(mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 24), mats().gold, [0, 0.6, 0], [Math.PI / 2, 0, 0]));
  const top = mesh(new THREE.ConeGeometry(0.11, 0.14, 16), M2.leather, [0, 0.76, 0]); body.add(top);
  const glow = glowSprite(0x9fd8ff, 1.2); glow.position.y = 0.35; glow.material.opacity = 0; g.add(glow);
  g.set = (puff, open) => { const s = 1 + puff; body.scale.set(s, s * (1 + 0.05 * Math.sin(puff * 40)), s); top.visible = open < 0.5; glow.material.opacity = Math.min(0.9, puff * 2 + open); };
  g.set(0, 0); return shadow(g);
}
function makePig() {
  const M2 = m2(), g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(0.32, 24, 16), M2.pink, [0, 0.42, 0], [0, 0, 0], [0.95, 0.85, 1.25]));
  const hd = new THREE.Group(); hd.position.set(0, 0.55, 0.36); g.add(hd);
  hd.add(mesh(new THREE.SphereGeometry(0.2, 24, 16), M2.pink));
  hd.add(mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.08, 20), M2.pinkD, [0, -0.03, 0.2], [Math.PI / 2, 0, 0]));
  for (const s of [-1, 1]) { hd.add(mesh(new THREE.SphereGeometry(0.015, 8, 6), mats().black, [s * 0.03, -0.03, 0.245])); hd.add(mesh(new THREE.ConeGeometry(0.07, 0.13, 4), M2.pinkD, [s * 0.12, 0.17, 0.02], [0.3, 0, s * -0.4])); hd.add(mesh(new THREE.SphereGeometry(0.03, 12, 8), mats().black, [s * 0.08, 0.06, 0.17])); }
  for (const x of [-0.16, 0.16]) for (const z of [-0.22, 0.22]) g.add(mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.22, 10), M2.pink, [x, 0.11, z]));
  g.add(mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 16, Math.PI * 1.6), M2.pinkD, [0, 0.5, -0.4]));
  g.hd = hd; return shadow(g);
}
function makeHerb() { const M2 = m2(), g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.16, 6), M2.herb, [0, 0.08, 0])); for (let i = 0; i < 4; i++) g.add(mesh(new THREE.SphereGeometry(0.025, 10, 6), M2.herb, [Math.cos(i * 1.6) * 0.025, 0.06 + i * 0.022, Math.sin(i * 1.6) * 0.025], [0, 0, 0], [1.4, 0.35, 0.8])); g.add(mesh(new THREE.SphereGeometry(0.022, 12, 8), M2.flower, [0, 0.17, 0])); const gl = glowSprite(0x9fffb0, 0.5); gl.position.y = 0.15; g.add(gl); return g; }
function makeCirce() {
  const h = makeHuman('greek', { cloth: 0x6a2a8a, hair: 0x1a1010, limbSkin: true, belt: 0xe0b040, skin: 0xeec09a });
  const M = mats();
  const hair = M.M.hair.clone(); hair.color.set(0x1a1010);
  h.j.head.add(shadow(mesh(new THREE.SphereGeometry(0.07, 20, 14), hair, [0, 0.1, -0.08])));
  h.j.head.add(shadow(mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 32), M.gold, [0, 0.09, 0], [Math.PI / 2 + 0.25, 0, 0])));
  const staff = new THREE.Group(); staff.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 1.5, 10), M.gold, [0, 0.35, 0])); const gem = glowSprite(0xd080ff, 0.6); gem.position.y = 1.1; staff.add(gem); staff.add(mesh(new THREE.SphereGeometry(0.04, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe8b0ff, toneMapped: false }), [0, 1.1, 0]));
  staff.rotation.x = -Math.PI / 2; staff.position.set(0, -0.1, 0.02); h.j.rWr.add(staff); h.gem = gem;
  return h;
}
function makeSiren(i) {
  const h = makeHuman('greek', { cloth: [0x2a9a8a, 0x3a7ac0, 0x8a4ab0][i % 3], hair: [0xe0b050, 0xa0402a, 0x1a1010][i % 3], limbSkin: true, belt: 0xe0b040, skin: 0xe8c0a0 });
  const hair = mats().M.hair.clone(); hair.color.set([0xe0b050, 0xa0402a, 0x1a1010][i % 3]);
  h.j.head.add(shadow(mesh(new THREE.SphereGeometry(0.11, 20, 14), hair, [0, 0.0, -0.06], [0, 0, 0], [1.05, 1.15, 0.9])));
  return h;
}
function makeNotes(n, seed) {
  const g = new THREE.Group(), r = rng(seed), list = [];
  for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(m2().note.clone()); sp.scale.setScalar(0.6); g.add(sp); list.push([r() * 3, (r() - 0.5) * 2, (r() - 0.5) * 2, 0.5 + r() * 0.6]); }
  g.update = (T) => { g.children.forEach((sp, i) => { const [ph, dx, dz, sc] = list[i]; const u = ((T * 0.45 + ph) % 3) / 3; sp.position.set(dx + Math.sin(T * 2 + ph) * 0.4 + u * 3, u * 4.5, dz); sp.material.opacity = Math.sin(u * Math.PI); sp.scale.setScalar(sc); }); };
  return g;
}
function makeNeck(seed, base, height) {   // Scylla: a long neck with a toothy head
  const M2 = m2(), r = rng(seed), ph = r() * 6, g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BufferGeometry(), M2.scylla); m.castShadow = true; g.add(m);
  const head = new THREE.Group(); g.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.55, 24, 16), M2.scylla, [0, 0, 0.2], [0, 0, 0], [0.9, 0.75, 1.4]));
  for (const s of [-1, 1]) head.add(mesh(new THREE.SphereGeometry(0.11, 12, 8), M2.eyeY, [s * 0.3, 0.2, 0.55]));
  for (let k = 0; k < 6; k++) head.add(mesh(new THREE.ConeGeometry(0.05, 0.18, 6), M2.tooth, [-0.25 + k * 0.1, -0.3, 0.75], [Math.PI, 0, 0]));
  shadow(head);
  g.update = (T, rise) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, h = height * Math.max(0.05, rise); pts.push(new THREE.Vector3(base[0] + Math.sin(u * 2.5 + T * 1.4 + ph) * 0.9 * u, base[1] + u * h, base[2] + Math.cos(u * 2 + T * 1.1 + ph) * 0.7 * u - u * u * 2.0)); }
    m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.32, 12, false);
    head.position.copy(pts[10]); head.lookAt(pts[10].clone().add(new THREE.Vector3(Math.sin(T + ph) * 0.5, -0.4, -1)));
  };
  g.update(0, 0); return g;
}
function makeCow() {
  const M2 = m2(), g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.55, 0.5, 1.1), M2.cow, [0, 0.75, 0])); g.add(mesh(new THREE.BoxGeometry(0.36, 0.36, 0.42), M2.cow, [0, 0.95, 0.68]));
  for (const s of [-1, 1]) g.add(mesh(new THREE.ConeGeometry(0.04, 0.22, 8), mats().white, [s * 0.18, 1.2, 0.62], [0, 0, s * -0.9]));
  for (const x of [-0.2, 0.2]) for (const z of [-0.4, 0.4]) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 10), M2.cow, [x, 0.27, z]));
  const gl = glowSprite(0xffd060, 2.0); gl.position.y = 0.8; gl.material.opacity = 0.35; g.add(gl);
  return shadow(g);
}
function addWax(h) { for (const s of [-1, 1]) h.j.head.add(mesh(new THREE.SphereGeometry(0.03, 12, 8), m2().wax, [s * 0.105, 0.0, 0.0])); }
const ROW = (T, ph = 0) => { const a = Math.sin(T * 3.2 + ph); return { lSh: [-1.2 + a * 0.5, 0, 0.25], rSh: [-1.2 + a * 0.5, 0, -0.25], lEl: [-0.5 - a * 0.3, 0, 0], rEl: [-0.5 - a * 0.3, 0, 0], chest: [0.25 + a * 0.15, 0, 0], ...SIT }; };
const ROWP = (T, ph) => { const r = ROW(T, ph); const a = Math.sin(T * 3.2 + ph); return { ...SIT, lSh: [-1.2 + a * 0.5, 0, 0.25], rSh: [-1.2 + a * 0.5, 0, -0.25], lEl: [-0.5 - a * 0.3, 0, 0], rEl: [-0.5 - a * 0.3, 0, 0], chest: [0.25 + a * 0.15, 0, 0] }; };
const SLEEP = { ...SIT, chest: [0.25, 0, 0.1], neck: [0.15, 0, 0.35], head: [0.05, 0, 0.25], lSh: [0.2, 0, 0.3], rSh: [0.2, 0, -0.3], lEl: [-1.2, 0, 0], rEl: [-1.2, 0, 0] };
const REACH = (t) => ({ rSh: [-1.3, 0, -0.2], rEl: [-0.3 - 0.2 * Math.sin(t * 4), 0, 0], lSh: [-0.6, 0, 0.4], lEl: [-0.9, 0, 0], chest: [0.05, 0, 0], neck: [-0.1, 0, 0] });
const STRAIN = (T) => ({ lSh: [0.25, 0, 0.12], rSh: [0.25, 0, -0.12], lEl: [-0.1, 0, 0], rEl: [-0.1, 0, 0], chest: [0.12 + 0.08 * Math.sin(T * 5), 0.15 * Math.sin(T * 3.3), 0], neck: [-0.05, 0.25 * Math.sin(T * 3.3), 0] });
const CHEER2 = (t) => ({ lSh: [-2.7, 0, 0.35 + Math.sin(t * 8) * 0.15], rSh: [-2.7, 0, -0.35 - Math.sin(t * 8) * 0.15], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0], chest: [-0.12, 0, 0] });
// key times
const OPEN = L[3] + 0.2, PIGS = L[4] + 4.4, UNPIG = L[6] + 2.4, STRIKE = L[9] + 7.6;

// shared ship deck set (sunny), used by the bag shots
function deckSet(makeStage, { storm = false } = {}) {
  const { scene, sea, ship } = seaScene(makeStage, { storm });
  const ith = makeIthaca(); ith.position.set(-25, -1.5, 70); scene.add(ith);
  const o = ody(); o.root.position.set(1.6, 0.9, 0.25); o.root.rotation.y = -1.9; ship.add(o.root);
  const C = [crew(0), crew(1), crew(2)];
  C.forEach((h, i) => { h.root.position.set(-0.9 + i * 0.55, 0.9, [-0.45, 0.45, -0.1][i]); h.root.rotation.y = [0.6, 2.6, 1.5][i]; ship.add(h.root); });
  const bag = makeBag(); bag.position.set(-0.4, 0.9, 0.0); ship.add(bag);
  const wind = sparks(260, { speed: 9, spread: 1.4, gravity: 0, life: 1.6, color: [0.75, 0.9, 1.0], size: 0.3, seed: 41, dir: new THREE.Vector3(0, 1, 0) }); bag.add(wind); wind.position.y = 0.7;
  function update(T) {
    sea.update(T, storm ? 0.7 : 0.15); bobShip(ship, T, storm ? 0.7 : 0.15, 0, 2, 0);
    stand(o, T, SLEEP); blink(o, T, 0, 1); o.setMouth(0.1 + 0.05 * Math.sin(T * 1.5));
    const opened = T >= OPEN;
    C.forEach((h, i) => { if (opened) { stand(h, T + i, SCARED); h.setMouth(0.8); } else if (i === 0 && T > L[2] - 0.3) { stand(h, T, REACH(T)); talk(h, 'crew', T); } else { stand(h, T + i, { neck: [0.35, 0, 0], chest: [0.2, 0, 0], lSh: [-0.5, 0, 0.3], rSh: [-0.5, 0, -0.3], lEl: [-1.4, 0, 0], rEl: [-1.4, 0, 0] }); h.setMouth(0.15 + 0.15 * Math.max(0, Math.sin(T * 4 + i * 2))); } blink(h, T, i); });
    const puff = T < OPEN ? 0.04 * Math.max(0, Math.sin(T * 3)) + (T > L[1] ? 0.06 * Math.max(0, Math.sin(T * 9)) : 0) : 0.25 * Math.exp(-(T - OPEN) * 3);
    bag.set(puff, opened ? 1 : 0); wind.update(T - OPEN);
  }
  return { scene, sea, ship, o, C, bag, update };
}
function circeSet(makeStage) {
  const scene = makeStage({ shadowSize: 6, sunDir: [-4, 9, -6], sun: 2.2 });
  hideGround(scene); setSky(scene, 'dusk');
  const M2 = m2();
  const floor = mesh(new THREE.CylinderGeometry(9, 9, 0.3, 48), M2.marble, [0, -0.15, 2]); floor.receiveShadow = true; scene.add(floor);
  for (let i = 0; i < 6; i++) { const a = -0.3 + i * 0.75; scene.add(shadow(mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.5, 20), M2.marble, [Math.sin(a) * 6.5, 2.25, 2 + Math.cos(a) * 6.5]))); }
  for (const [x, z] of [[-7, 9], [7, 9], [-9, 3], [9, 4]]) { const t = lumpyRock(1.6, 90 + x, M2.grass); t.position.set(x, 1.4, z); scene.add(t); }
  const table = new THREE.Group(); table.add(mesh(new THREE.BoxGeometry(2.4, 0.08, 1.0), M2.table, [0, 0.75, 0])); for (const x of [-1.05, 1.05]) for (const z of [-0.4, 0.4]) table.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 8), M2.table, [x, 0.37, z]));
  for (let i = 0; i < 5; i++) table.add(mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.14, 12), mats().gold, [-0.9 + i * 0.45, 0.86, 0.15 * (i % 2 ? 1 : -1)]));
  table.position.set(0, 0, 2.4); scene.add(shadow(table));
  const ci = makeCirce(); ci.root.position.set(0, 0, 3.6); ci.root.rotation.y = Math.PI; scene.add(ci.root);
  const C = [crew(0), crew(1), crew(2)]; const CP = [[-0.8, 1.3], [0.0, 1.2], [0.8, 1.3]];
  C.forEach((h, i) => { h.root.position.set(CP[i][0], 0, CP[i][1]); h.root.rotation.y = 0; scene.add(h.root); });
  const pigs = C.map((h, i) => { const p = makePig(); p.position.set(CP[i][0], 0, CP[i][1] + 0.1); p.rotation.y = [0.5, -0.2, -0.6][i]; scene.add(p); return p; });
  const o = ody(); o.root.position.set(-1.9, 0, 0.6); o.root.rotation.y = 0.7; scene.add(o.root);
  const herb = makeHerb(); herb.position.set(0, -0.06, 0.03); herb.rotation.x = Math.PI; o.j.rWr.add(herb);
  const poof = sparks(150, { speed: 2.2, spread: 2, gravity: 0.5, life: 1.0, color: [0.85, 0.6, 1.0], size: 0.4, seed: 51, dir: new THREE.Vector3(0, 1, 0) }); poof.position.set(0, 0.8, 1.3); scene.add(poof);
  const poof2 = sparks(150, { speed: 2.2, spread: 2, gravity: 0.5, life: 1.0, color: [0.7, 1.0, 0.75], size: 0.4, seed: 52, dir: new THREE.Vector3(0, 1, 0) }); poof2.position.set(0, 0.8, 1.3); scene.add(poof2);
  function update(T) {
    const pig = T >= PIGS && T < UNPIG;
    C.forEach((h, i) => { h.root.visible = !pig; if (T >= UNPIG) stand(h, T + i, CHEER2(T + i)); else stand(h, T + i, { lSh: [-0.6, 0, 0.3], rSh: [-0.6, 0, -0.3], lEl: [-1.0, 0, 0], rEl: [-1.0, 0, 0], neck: [0.1, 0.2 * Math.sin(T + i), 0] }); h.setMouth(T >= UNPIG ? 0.6 : 0.2 + 0.2 * Math.max(0, Math.sin(T * 5 + i))); blink(h, T, i); });
    pigs.forEach((p, i) => { p.visible = pig; const hop = Math.max(0, Math.sin(T * 6 + i * 2)) * 0.05; p.position.y = hop; p.hd.rotation.set(0.15 * Math.sin(T * 3 + i), 0.3 * Math.sin(T * 2 + i), 0); });
    const casting = T >= PIGS - 1.0 && T < PIGS + 0.5;
    stand(ci, T, casting || (T >= L[6] && T < UNPIG) ? { rSh: [-2.2, 0, -0.3], rEl: [-0.2, 0, 0], chest: [-0.05, 0, 0] } : { rSh: [-0.6, 0, -0.2], rEl: [-0.6, 0, 0], lSh: [-0.3, 0, 0.3], lEl: [-1.2, 0, 0] });
    ci.setMouth(casting ? 0.4 : 0.15); blink(ci, T, 4); ci.gem.scale.setScalar(0.6 + (casting ? 0.6 * Math.abs(Math.sin(T * 10)) : 0.1 * Math.sin(T * 3)));
    const brave = T >= L[6] - 0.2;
    o.root.visible = T >= L[6] - 0.2;
    stand(o, T, brave ? { rSh: [-1.6, 0, -0.1], rEl: [-0.25, 0, 0], chest: [-0.06, 0, 0], neck: [0, 0.3, 0] } : {}); o.setMouth(0.1); blink(o, T, 1);
    poof.update(T - PIGS); poof2.update(T - UNPIG);
  }
  return { scene, ci, C, pigs, o, update };
}
function sirenSet(makeStage) {
  const { scene, sea, ship } = seaScene(makeStage, {});
  setSky(scene, 'dusk');
  const rocks = [], S = [];
  for (let i = 0; i < 3; i++) { const r = lumpyRock(1.6, 100 + i, mats().rock); r.position.set(-4 + i * 3.2, -0.3, 9 + (i % 2) * 1.5); scene.add(shadow(r)); rocks.push(r); const s = makeSiren(i); s.root.position.set(r.position.x, 1.45, r.position.z); s.root.rotation.y = Math.PI + (i - 1) * 0.3; scene.add(s.root); S.push(s); }
  const notes = makeNotes(14, 7); notes.position.set(-5, 1.5, 9); scene.add(notes);
  const o = ody(); o.root.position.set(0.42, 0.9, 0); o.root.rotation.y = Math.PI / 2; ship.add(o.root);
  for (const y of [1.0, 1.4]) ship.add(mesh(new THREE.TorusGeometry(0.21, 0.025, 8, 24), m2().rope, [0.3, 0.9 + y, 0], [Math.PI / 2, 0, 0], [1.3, 1, 1]));
  const C = [crew(0), crew(1), crew(2)]; C.forEach((h, i) => { addWax(h); h.root.position.set(-2.0 + i * 0.8, 0.9, (i % 2 ? 0.35 : -0.35)); h.root.rotation.y = -Math.PI / 2; ship.add(h.root); });
  function update(T) {
    sea.update(T, 0.15); bobShip(ship, T, 0.15, 1.5 - (T - L[7]) * 0.5, 2, Math.PI);
    S.forEach((s, i) => { stand(s, T + i, { ...SIT, drop: -0.35, lSh: [-1.0, 0, 0.6 + 0.2 * Math.sin(T * 2 + i)], rSh: [-1.0, 0, -0.6 - 0.2 * Math.sin(T * 2 + i)], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0], neck: [-0.1, 0.2 * Math.sin(T + i), 0] }); s.setMouth(0.35 + 0.25 * Math.sin(T * 6 + i)); blink(s, T, i); });
    notes.update(T);
    const yell = T >= L[8] - 0.1 && T < L[9];
    stand(o, T, STRAIN(T * (yell ? 1.6 : 0.6))); talk(o, 'odys', T, 0.05); blink(o, T, 2);
    C.forEach((h, i) => { stand(h, T, ROWP(T, i * 0.3)); h.setMouth(0); blink(h, T, i + 3); });
  }
  return { scene, ship, o, C, S, update };
}
const hp = (scene, h) => headPos(scene, h);
function frontCam(scene, h, dist, side = 0, dy = 0) {   // a point in front of h's face (dist), shifted sideways (side) and up (dy)
  const hd = headPos(scene, h), q = h.root.getWorldQuaternion(new THREE.Quaternion());
  const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q); f.y = 0; f.normalize(); const sd = new THREE.Vector3(f.z, 0, -f.x);
  return { pos: [hd.x + f.x * dist + sd.x * side, hd.y + dy, hd.z + f.z * dist + sd.z * side], hd };
}


// ================================================================= TREASURE ISLAND sets
const canvasTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), cv); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const popK = (T, t0, d = 0.35) => { const u = clamp((T - t0) / d); if (u <= 0) return 0.001; const x = u - 1; return Math.max(0.001, 1 + 2.7 * x * x * x + 1.7 * x * x); };
function flatCard(w, h, draw, basic = true) { const tex = canvasTex(Math.round(w * 400), Math.round(h * 400), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.8, side: THREE.DoubleSide })); m.rotation.y = Math.PI; return m; }
let TM;
function tmats() {
  if (TM) return TM; const fab = fabricTexture(5);
  TM = { grass: new THREE.MeshStandardMaterial({ color: 0x6fb54f, roughness: 1, bumpMap: fab, bumpScale: 3 }), wall: new THREE.MeshStandardMaterial({ color: 0xf2e6cc, roughness: 0.9 }),
    roof: new THREE.MeshStandardMaterial({ color: 0x8a3a2a, roughness: 0.8 }), beam: new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.85 }),
    win: new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb040, emissiveIntensity: 1.4 }), barrel: new THREE.MeshStandardMaterial({ color: 0xa8743a, roughness: 0.8, bumpMap: fab, bumpScale: 2 }),
    hoop: new THREE.MeshStandardMaterial({ color: 0x3a3a40, metalness: 0.6, roughness: 0.4 }), apple: new THREE.MeshStandardMaterial({ color: 0xd8282e, roughness: 0.45, emissive: 0x400808, emissiveIntensity: 0.3 }),
    chest: new THREE.MeshStandardMaterial({ color: 0x6a4228, roughness: 0.8, bumpMap: fab, bumpScale: 2 }), gold: new THREE.MeshPhysicalMaterial({ color: 0xe0b040, metalness: 1, roughness: 0.3, clearcoat: 0.5 }),
    parrotG: new THREE.MeshStandardMaterial({ color: 0x2fae4a, roughness: 0.6 }), parrotR: new THREE.MeshStandardMaterial({ color: 0xe0302a, roughness: 0.6 }), beak: new THREE.MeshStandardMaterial({ color: 0xf0c040, roughness: 0.5 }),
    lantern: new THREE.MeshStandardMaterial({ color: 0xffd070, emissive: 0xffa030, emissiveIntensity: 2 }) };
  return TM;
}
const JIM = { cloth: 0x5a9a3a, hair: 0x7a4a22, limbSkin: true, belt: 0x5a3a22, skin: 0xf0c49a };
const MUM = { cloth: 0xb0507a, hair: 0x5a3a22, limbSkin: true, belt: 0xf0e0c0 };
const BILLY = { cloth: 0x3a4a6a, hair: 0x9a9a9a, beard: true, limbSkin: false, belt: 0x5a3a22, skin: 0xd8a07a };
const SILVER = { cloth: 0x8a4a2a, hair: 0x3a2a1a, beard: true, limbSkin: false, belt: 0xc9a040, skin: 0xe0a882 };
const PIR = [{ cloth: 0xc0392b, hair: 0x1a1414, beard: true, limbSkin: true, belt: 0x2b2230 }, { cloth: 0x4a4a55, hair: 0x5a3a22, limbSkin: true, belt: 0x8a5a2a }];
const DOC = { cloth: 0x1f2a44, hair: 0x6a6a6a, limbSkin: false, belt: 0x2b2230 }, SQ = { cloth: 0x7a2a6a, hair: 0xd8c080, limbSkin: false, belt: 0xe0b040 };
const H = (o, s = 1) => { const h = makeHuman('greek', o); h.root.scale.setScalar(s); return h; };
function makeBarrel() { const M = tmats(), g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.82, 28, 1, true), M.barrel, [0, 0.41, 0])); g.add(mesh(new THREE.CircleGeometry(0.42, 28), M.barrel, [0, 0.02, 0], [-Math.PI / 2, 0, 0]));
  for (const y of [0.1, 0.41, 0.72]) g.add(mesh(new THREE.TorusGeometry(0.43, 0.025, 8, 40), M.hoop, [0, y, 0], [Math.PI / 2, 0, 0]));
  const r = rng(6); for (let i = 0; i < 16; i++) { const a = r() * 6.3, rr = r() * 0.3; g.add(mesh(new THREE.SphereGeometry(0.085, 12, 8), M.apple, [Math.cos(a) * rr, 0.76 + r() * 0.05, Math.sin(a) * rr])); }
  return shadow(g); }
function makeChest() { const M = tmats(), g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.9, 0.42, 0.5), M.chest, [0, 0.21, 0])); for (const x of [-0.3, 0.3]) g.add(mesh(new THREE.BoxGeometry(0.06, 0.43, 0.51), M.gold, [x, 0.215, 0]));
  const lid = new THREE.Group(); lid.position.set(0, 0.42, 0.25); g.add(lid); lid.add(mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.9, 20, 1, false, 0, Math.PI), M.chest, [0, 0, -0.25], [0, 0, Math.PI / 2]));
  const glow = glowSprite(0xffd070, 1.6); glow.position.set(0, 0.5, 0); glow.material.opacity = 0; g.add(glow); g.userData = { lid, glow }; return shadow(g); }
function makeParrot() { const M = tmats(), g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(0.07, 12, 8), M.parrotG, [0, 0, 0], [0, 0, 0], [0.9, 1.3, 0.9])); g.add(mesh(new THREE.SphereGeometry(0.05, 12, 8), M.parrotR, [0, 0.1, -0.02]));
  g.add(mesh(new THREE.ConeGeometry(0.02, 0.05, 8), M.beak, [0, 0.09, -0.07], [-Math.PI / 2, 0, 0])); g.add(mesh(new THREE.ConeGeometry(0.03, 0.14, 8), M.parrotG, [0, -0.12, 0.05], [0.5, 0, 0])); return g; }
function mapCard() { return flatCard(1.6, 1.15, (g, cv) => { const W = cv.width, Hh = cv.height; g.fillStyle = '#f0dca8'; g.beginPath(); g.moveTo(20, 30); g.lineTo(W - 30, 14); g.lineTo(W - 14, Hh - 30); g.lineTo(30, Hh - 14); g.closePath(); g.fill(); g.lineWidth = 10; g.strokeStyle = '#8a5a2a'; g.stroke();
  g.fillStyle = '#7fb85a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 8; g.beginPath(); g.moveTo(W * 0.25, Hh * 0.35); g.bezierCurveTo(W * 0.35, Hh * 0.12, W * 0.62, Hh * 0.2, W * 0.7, Hh * 0.3); g.bezierCurveTo(W * 0.85, Hh * 0.42, W * 0.78, Hh * 0.75, W * 0.6, Hh * 0.78); g.bezierCurveTo(W * 0.45, Hh * 0.85, W * 0.2, Hh * 0.8, W * 0.22, Hh * 0.6); g.closePath(); g.fill(); g.stroke();
  g.setLineDash([16, 14]); g.beginPath(); g.moveTo(W * 0.3, Hh * 0.7); g.quadraticCurveTo(W * 0.45, Hh * 0.4, W * 0.62, Hh * 0.45); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#d8202a'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * 0.6, Hh * 0.38); g.lineTo(W * 0.68, Hh * 0.52); g.moveTo(W * 0.68, Hh * 0.38); g.lineTo(W * 0.6, Hh * 0.52); g.stroke();
  g.fillStyle = '#3a2a1a'; g.font = 'bold 54px serif'; g.textAlign = 'center'; g.fillText("CAPTAIN FLINT'S", W / 2, Hh * 0.9); g.fillText('TREASURE ISLAND', W / 2, Hh * 0.12 + 20); }, false); }
function spotCard() { return flatCard(0.5, 0.5, (g, cv) => { g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(cv.width / 2, cv.height / 2, cv.width / 2 - 6, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#8a7a5a'; g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(cv.width / 2, cv.height / 2, cv.width * 0.26, 0, 7); g.fill(); }, false); }
function titleCard(a, b, col = '#e0b040') { return flatCard(3.2, 1.1, (g, cv) => { g.fillStyle = 'rgba(20,18,30,0.8)'; g.beginPath(); g.roundRect(8, 8, cv.width - 16, cv.height - 16, 60); g.fill(); g.lineWidth = 12; g.strokeStyle = col; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = col; let fs = 150; g.font = `bold ${fs}px serif`; while (g.measureText(a).width > cv.width * 0.86) { fs -= 4; g.font = `bold ${fs}px serif`; } g.fillText(a, cv.width / 2, cv.height * 0.4); g.fillStyle = '#fff'; g.font = 'bold 80px sans-serif'; g.fillText(b, cv.width / 2, cv.height * 0.76); }); }
function makeInn() { const M = tmats(), g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(5, 2.8, 3), M.wall, [0, 1.4, 0])); const roof = mesh(new THREE.CylinderGeometry(0.01, 2.4, 1.6, 4, 1), M.roof, [0, 3.6, 0], [0, Math.PI / 4, 0], [1.5, 1, 0.9]); g.add(roof);
  for (const x of [-2.45, 2.45]) g.add(mesh(new THREE.BoxGeometry(0.16, 2.8, 0.16), M.beam, [x, 1.4, -1.5])); g.add(mesh(new THREE.BoxGeometry(5.1, 0.16, 0.16), M.beam, [0, 2.8, -1.5]));
  g.add(mesh(new THREE.BoxGeometry(0.9, 1.7, 0.06), M.beam, [0, 0.85, -1.52])); for (const x of [-1.6, 1.6]) { g.add(mesh(new THREE.BoxGeometry(0.8, 0.7, 0.05), M.win, [x, 1.6, -1.52])); g.add(mesh(new THREE.BoxGeometry(0.9, 0.08, 0.08), M.beam, [x, 1.6, -1.55])); }
  g.add(mesh(new THREE.BoxGeometry(0.5, 1.2, 0.5), M.beam, [1.8, 3.6, 0.6]));
  const sp = new THREE.Group(); sp.position.set(3.2, 0, -2.0); g.add(sp); sp.add(mesh(new THREE.BoxGeometry(0.12, 2.6, 0.12), M.beam, [0, 1.3, 0])); sp.add(mesh(new THREE.BoxGeometry(1.1, 0.07, 0.07), M.beam, [-0.5, 2.5, 0]));
  const sign = flatCard(1.3, 0.75, (c, cv) => { c.fillStyle = '#2a4a7a'; c.beginPath(); c.roundRect(6, 6, cv.width - 12, cv.height - 12, 30); c.fill(); c.lineWidth = 12; c.strokeStyle = '#e0b040'; c.stroke(); c.fillStyle = '#f4e4b0'; c.textAlign = 'center'; c.font = 'bold 74px serif'; c.fillText('ADMIRAL', cv.width / 2, 120); c.fillText('BENBOW', cv.width / 2, 210); c.font = 'bold 46px serif'; c.fillText('INN', cv.width / 2, 268); }, false);
  sign.position.set(-0.75, 2.05, 0); sp.add(sign); return shadow(g); }
const RAID = L[5] + 0.3;
function innSet(makeStage, { night = false } = {}) {
  const scene = makeStage({ shadowSize: 12, sunDir: [-8, 12, -6], sun: 2.5 }); hideGround(scene);
  if (night) { setSky(scene, 'dusk'); const u = scene.userData.sky.material.uniforms; u.top.value.set(0x0e1838); u.mid.value.set(0x26386a); u.horizon.value.set(0x5a5a8a); dimLights(scene, 0.4, 0x9fb0ff); }
  const sea = makeSea(scene, { amp: 0.1, size: 160 }); sea.position.y = -0.4;
  scene.add(mesh(new THREE.PlaneGeometry(44, 26), tmats().grass, [0, 0.0, 4], [-Math.PI / 2, 0, 0])); scene.children.at(-1).receiveShadow = true;
  const inn = makeInn(); inn.position.set(0, 0, 8); scene.add(inn);
  for (const [x, z, k] of [[-6, 9, 1.0], [6.5, 10, 1.1], [-8, 4, 0.9]]) { const t = new THREE.Group(); t.add(mesh(new THREE.CylinderGeometry(0.18 * k, 0.25 * k, 2.2 * k, 10), tmats().beam, [0, 1.1 * k, 0])); for (const [px, py, pz, r] of [[0, 2.9, 0, 1.2], [0.6, 2.5, 0.3, 0.8], [-0.6, 2.6, -0.2, 0.9]]) t.add(mesh(new THREE.IcosahedronGeometry(r * k, 2), mats().M.leaf || tmats().grass, [px * k, py * k, pz * k])); t.position.set(x, 0, z); scene.add(shadow(t)); }
  return { scene, sea, inn };
}
function deckNight(makeStage) {
  const { scene, sea, ship } = seaScene(makeStage, { sky: 'dusk' });
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0x0c1430); u.mid.value.set(0x1e2e5a); u.horizon.value.set(0x46507a); dimLights(scene, 0.45, 0xa0b0ff);
  const moon = glowSprite(0xf4f4ff, 7); moon.material.opacity = 0.9; moon.position.set(-14, 16, 40); scene.add(moon);
  const barrel = makeBarrel(); barrel.position.set(2.1, 0.9, 0.25); ship.add(barrel);
  const lamp = mesh(new THREE.SphereGeometry(0.1, 12, 8), tmats().lantern, [1.0, 2.1, 0.6]); ship.add(lamp); const lg = glowSprite(0xffc060, 1.8); lg.material.opacity = 0.6; lamp.add(lg);
  const pl = new THREE.PointLight(0xffb050, 6, 6); pl.position.set(1.0, 2.1, 0.6); ship.add(pl);
  return { scene, sea, ship, barrel };
}
function deckCam(c, ship, p, l) { ship.updateMatrixWorld(true); const P = ship.localToWorld(new THREE.Vector3(...p)), Lk = ship.localToWorld(new THREE.Vector3(...l)); place(c, P.toArray(), Lk.toArray()); }
function addParrot(h) { const p = makeParrot(); p.position.set(0.22, 0.34, 0); h.j.chest.add(p); return p; }

// --------------------------------------------------------------- part 2 sets
const CAPT = { cloth: 0x24365e, hair: 0x3a2a1a, limbSkin: false, belt: 0xe0b040 };
const BEN = { cloth: 0x9a8058, hair: 0xcfc6b4, beard: true, limbSkin: true, belt: 0x5a3a22, skin: 0xc8905a };
let IM;
function imats() {
  if (IM) return IM; const fab = fabricTexture(7);
  IM = { sand: new THREE.MeshStandardMaterial({ color: 0xf0d9a0, roughness: 1, bumpMap: fab, bumpScale: 2 }), jungle: new THREE.MeshStandardMaterial({ color: 0x5aa040, roughness: 1, bumpMap: fab, bumpScale: 3 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x8a6a42, roughness: 0.9, bumpMap: fab, bumpScale: 3 }), frond: new THREE.MeshStandardMaterial({ color: 0x3f9a3a, roughness: 0.8, side: THREE.DoubleSide }),
    frond2: new THREE.MeshStandardMaterial({ color: 0x5ab84a, roughness: 0.8, side: THREE.DoubleSide }), rock: new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.95, bumpMap: fab, bumpScale: 4 }),
    bush: new THREE.MeshStandardMaterial({ color: 0x4a8f3a, roughness: 0.9, bumpMap: fab, bumpScale: 4 }), log: new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.9, bumpMap: fab, bumpScale: 3 }),
    logDark: new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.9 }), iron: new THREE.MeshStandardMaterial({ color: 0x24222a, roughness: 0.4, metalness: 0.6 }) };
  return IM;
}
function palm(seed, h = 4) {
  const M = imats(), g = new THREE.Group(), r = rng(seed), lean = (r() - 0.5) * 0.5, segs = 7; let p = new THREE.Vector3();
  for (let i = 0; i < segs; i++) { const u = i / segs; const q = new THREE.Vector3(lean * h * u * u, h * (i + 1) / segs, 0); const m = mesh(new THREE.CylinderGeometry(0.11 - u * 0.03, 0.14 - u * 0.03, h / segs + 0.04, 10), M.trunk); m.position.copy(p).add(q).multiplyScalar(0.5); m.rotation.z = -Math.atan2(q.x - p.x, q.y - p.y); g.add(m); p = q; }
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + r(), f = new THREE.Group(); f.position.copy(p); f.rotation.y = a; const leaf = mesh(new THREE.SphereGeometry(1, 12, 6), k % 2 ? M.frond : M.frond2, [0.85, -0.25, 0], [0, 0, -0.45], [0.95, 0.06, 0.24]); f.add(leaf); g.add(f); }
  return shadow(g);
}
function rowboat() { const M = mats(), g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.wood, [0, 0.32, 0], [0, 0, 0], [1.25, 0.34, 0.5])); g.add(mesh(new THREE.TorusGeometry(1, 0.03, 6, 48), M.woodDark, [0, 0.31, 0], [Math.PI / 2, 0, 0], [1.25, 0.5, 1])); return shadow(g); }
function islandSet(makeStage, { fort = false } = {}) {
  const scene = makeStage({ shadowSize: 14, sunDir: [-8, 12, -6], sun: 2.5 }); hideGround(scene);
  const M = imats(), sea = makeSea(scene, { amp: 0.1, size: 180 }); sea.position.y = -0.3;
  scene.add(mesh(new THREE.CircleGeometry(26, 64), M.sand, [0, 0.0, 14], [-Math.PI / 2, 0, 0])); scene.children.at(-1).receiveShadow = true;
  scene.add(mesh(new THREE.CircleGeometry(19, 64), M.jungle, [0, 0.01, 18], [-Math.PI / 2, 0, 0])); scene.children.at(-1).receiveShadow = true;
  const r = rng(fort ? 22 : 11);
  for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 30, z = 1 + r() * 24; if (Math.abs(x) < 2.2 && z < 13) continue; if (fort && Math.abs(x) < 4.5 && z > 4 && z < 13) continue; const p = palm(i + 3, 3.2 + r() * 2.2); p.position.set(x, 0, z); p.rotation.y = r() * 6; scene.add(p); }
  for (let i = 0; i < 30; i++) { const x = (r() - 0.5) * 26, z = 1.5 + r() * 20; if (Math.abs(x) < 1.6 && z < 9) continue; if (fort && Math.abs(x) < 4.5 && z > 4 && z < 13) continue; const b = mesh(new THREE.IcosahedronGeometry(0.4 + r() * 0.5, 1), M.bush, [x, 0.25, z], [r(), r(), r()], [1, 0.7, 1]); scene.add(shadow(b)); }
  const rocks = new THREE.Group(); if (!fort) { for (const [x, z, s, k] of [[1.7, 8.6, 1.0, 1], [2.9, 9.2, 0.8, 2], [0.8, 9.6, 0.7, 3], [3.4, 8.0, 0.5, 4]]) { const rk = lumpyRock(s, 60 + k, M.rock); rk.position.set(x, s * 0.45, z); rk.scale.y = 0.85; rocks.add(shadow(rk)); } scene.add(rocks); }
  return { scene, sea, rocks };
}
function flagCard(kind) {
  return flatCard(1.0, 0.62, (g, cv) => { const W = cv.width, Hh = cv.height;
    if (kind === 'jolly') { g.fillStyle = '#111014'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(W / 2, Hh * 0.4, Hh * 0.2, 0, 7); g.fill(); g.fillRect(W / 2 - Hh * 0.12, Hh * 0.5, Hh * 0.24, Hh * 0.12);
      g.fillStyle = '#111014'; for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * Hh * 0.08, Hh * 0.38, Hh * 0.05, 0, 7); g.fill(); }
      g.strokeStyle = '#f4f0e6'; g.lineWidth = Hh * 0.07; g.lineCap = 'round'; g.beginPath(); g.moveTo(W / 2 - Hh * 0.32, Hh * 0.62); g.lineTo(W / 2 + Hh * 0.32, Hh * 0.9); g.moveTo(W / 2 + Hh * 0.32, Hh * 0.62); g.lineTo(W / 2 - Hh * 0.32, Hh * 0.9); g.stroke(); }
    else { g.fillStyle = '#1f3a8a'; g.fillRect(0, 0, W, Hh); g.lineCap = 'butt';
      g.strokeStyle = '#ffffff'; g.lineWidth = Hh * 0.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, Hh); g.moveTo(W, 0); g.lineTo(0, Hh); g.stroke();
      g.strokeStyle = '#c8202a'; g.lineWidth = Hh * 0.07; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, Hh); g.moveTo(W, 0); g.lineTo(0, Hh); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = Hh * 0.3; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, Hh); g.moveTo(0, Hh / 2); g.lineTo(W, Hh / 2); g.stroke();
      g.strokeStyle = '#c8202a'; g.lineWidth = Hh * 0.17; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, Hh); g.moveTo(0, Hh / 2); g.lineTo(W, Hh / 2); g.stroke(); }
  }, false);
}
function makeFort() {
  const M = imats(), g = new THREE.Group(), r = rng(9);
  for (let side = 0; side < 4; side++) for (let i = 0; i < 22; i++) { const u = i / 21 - 0.5; if (side === 0 && Math.abs(u) < 0.08) continue; const a = side * Math.PI / 2, x = Math.cos(a) * 2.8 + Math.sin(a) * u * 5.6, z = Math.sin(a) * 2.8 - Math.cos(a) * u * 5.6, hh = 1.35 + r() * 0.2;
    g.add(mesh(new THREE.CylinderGeometry(0.12, 0.13, hh, 8), M.log, [x, hh / 2, z])); g.add(mesh(new THREE.ConeGeometry(0.12, 0.2, 8), M.logDark, [x, hh + 0.1, z])); }
  g.add(mesh(new THREE.BoxGeometry(2.4, 1.5, 1.8), M.log, [0, 0.75, 1.0])); g.add(mesh(new THREE.BoxGeometry(2.7, 0.15, 2.1), M.logDark, [0, 1.55, 1.0], [0.0, 0, 0]));
  for (let i = 0; i < 6; i++) g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 8), M.logDark, [0, 0.15 + i * 0.25, 0.08], [0, 0, Math.PI / 2]));
  g.add(mesh(new THREE.BoxGeometry(0.55, 0.9, 0.05), M.logDark, [0.6, 0.45, 0.07]));
  g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.2, 8), M.logDark, [-0.9, 3.0, 1.0]));
  const fl = flagCard('union'); fl.position.set(-1.42, 4.25, 1.0); fl.scale.setScalar(1.0); g.add(fl); g.userData.flag = fl;
  return shadow(g);
}
function islandFar() { const g = new THREE.Group(); const r = lumpyRock(9, 81, imats().jungle); r.scale.set(2.2, 0.35, 1.2); g.add(r); const r2 = lumpyRock(4, 82, imats().rock); r2.position.set(-6, 1.5, 2); r2.scale.set(1, 1.2, 1); g.add(r2); const sd = mesh(new THREE.CylinderGeometry(21, 22, 0.4, 48), imats().sand, [0, 0.0, 0], [0, 0, 0], [1, 1, 0.58]); g.add(sd); for (let i = 0; i < 14; i++) { const p = palm(90 + i, 3 + (i % 3)); p.position.set(-12 + i * 1.8, 1.2, -2 + (i % 4) * 1.5); g.add(p); } return g; }
function smokePuff(n, seed) { return sparks(n, { speed: 1.4, spread: 1.2, gravity: 0.6, life: 1.8, color: [0.85, 0.85, 0.88], size: 0.5, seed, dir: new THREE.Vector3(0, 0.6, -1) }); }


// ================================================================= PART 3 (finale)
function coracle() { const M = mats(), g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(0.55, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.wood, [0, 0.28, 0], [0, 0, 0], [1, 0.55, 1])); g.add(mesh(new THREE.TorusGeometry(0.55, 0.035, 8, 40), M.woodDark, [0, 0.28, 0], [Math.PI / 2, 0, 0])); return shadow(g); }
function paddle() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), mats().woodDark, [0, 0, 0])); g.add(mesh(new THREE.BoxGeometry(0.12, 0.25, 0.02), mats().wood, [0, -0.5, 0])); return g; }
function spade() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 8), mats().woodDark, [0, -0.3, 0])); g.add(mesh(new THREE.BoxGeometry(0.16, 0.22, 0.02), imats().iron, [0, -0.85, 0])); return g; }
const holdIn = (h, obj, rx = 0) => { obj.rotation.x = rx; obj.position.set(0, -0.05, 0.02); h.j.rWr.add(obj); return obj; };
function goldPile(seed, n = 160, R = 1.0) {
  const g = new THREE.Group(), r = rng(seed), gold = tmats().gold;
  const geo = new THREE.CylinderGeometry(0.07, 0.07, 0.018, 14);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R, h = (1 - d / R) * R * 0.55; const m = new THREE.Mesh(geo, gold); m.position.set(Math.cos(a) * d, h * r() + 0.02, Math.sin(a) * d); m.rotation.set(r() * 3, r() * 3, r() * 3); g.add(m); }
  const gl = glowSprite(0xffd060, R * 3.2); gl.position.y = R * 0.4; gl.material.opacity = 0.45; g.add(gl);
  return g;
}
function nightify(scene) { const u = scene.userData.sky.material.uniforms; u.top.value.set(0x0c1430); u.mid.value.set(0x1e2e5a); u.horizon.value.set(0x46507a); u.floorC.value.set(0x1e2e5a); dimLights(scene, 0.45, 0xa0b0ff); const moon = glowSprite(0xf4f4ff, 7); moon.material.opacity = 0.9; moon.position.set(-14, 16, 40); scene.add(moon); }
const DUCK = { ...SCARED, chest: [0.3, 0, 0], drop: -0.15 };
const CLIMB = (T) => ({ lSh: [-2.4, 0, 0.5 + 0.2 * Math.sin(T * 6)], rSh: [-2.4, 0, -0.5 - 0.2 * Math.sin(T * 6 + 1)], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0], chest: [0.15, 0, 0] });
const DIG = (T, ph = 0) => { const a = Math.sin(T * 6 + ph); return { rSh: [-1.0 + a * 0.6, 0, -0.2], rEl: [-0.6 - a * 0.3, 0, 0], lSh: [-0.9 + a * 0.5, 0, 0.3], lEl: [-0.8, 0, 0], chest: [0.35 + a * 0.15, 0, 0] }; };

function tHook({ makeStage }) {   // inside the fort: pirates pop up over the log wall
  const S = islandSet(makeStage, { fort: true }), c = cam(52);
  const fort = makeFort(); fort.position.set(0, 0, 8.5); S.scene.add(fort);
  const P = [H(PIR[0]), H(SILVER), H(PIR[1])]; addParrot(P[1]); P.forEach(h => S.scene.add(h.root));
  const cap = H(CAPT); S.scene.add(cap.root); cap.root.position.set(-1.5, 0, 7.3); cap.root.rotation.y = Math.PI + 0.4;
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.1);
    P.forEach((h, i) => { const x = [-0.9, 0.25, 1.35][i], up = easeOut(range(T, 0.0 + i * 0.35, 0.8 + i * 0.35)); h.root.position.set(x, lerp(-0.5, 0.5, up) + 0.04 * Math.sin(T * 6 + i), 5.45); h.root.rotation.y = 0; stand(h, T + i, CLIMB(T + i)); h.setMouth(0.5 + 0.3 * Math.sin(T * 7 + i)); blink(h, T, i); });
    stand(cap, T, { rSh: [-1.6, 0, -0.2], rEl: [-0.2, 0, 0] }); cap.setMouth(0.5);
    const s = shake(T, 0.4); place(c, [0.4 + s[0], 2.35 + s[1], 8.5 - t * 0.12], [0.2, 1.9, 5.4]); return { bloom: 0.4 }; } };
}
function nightSea(makeStage) { const { scene, sea, ship } = seaScene(makeStage, { sky: 'dusk' }); nightify(scene); const lamp = mesh(new THREE.SphereGeometry(0.1, 12, 8), tmats().lantern, [1.0, 2.1, 0.6]); ship.add(lamp); const lg = glowSprite(0xffc060, 1.8); lg.material.opacity = 0.6; lamp.add(lg); return { scene, sea, ship }; }
function tJimBoat({ makeStage }) {   // night: Jim in the little boat, the pirate ship looming
  const S = nightSea(makeStage), c = cam(46);
  const boat = coracle(); S.scene.add(boat); const jim = H(JIM, 0.8); boat.add(jim.root); jim.root.position.set(0, 0.1, 0); jim.root.rotation.y = Math.PI;
  const pd = holdIn(jim, paddle(), 0.4);
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.15); bobShip(S.ship, T, 0.15, 3.5, 9, 0.3);
    boat.position.set(0.0, waveH(0, 2, T, 0.15) - 0.15, 2.0); boat.rotation.set(0.05 * Math.sin(T * 1.4), 0, 0.05 * Math.sin(T * 1.1));
    stand(jim, T, { ...SIT, rSh: [-1.0 + 0.5 * Math.sin(T * 3), 0, -0.3], rEl: [-0.6, 0, 0], neck: [0, 0.5, 0] }); jim.setMouth(0); blink(jim, T, 1);
    place(c, [-0.9 + t * 0.1, 1.15, -1.1], [0.9, 1.4, 4.5]); return { bloom: 0.6 }; } };
}
function tTitle3({ makeStage }) {
  const { scene, sea, ship } = seaScene(makeStage), c = cam(46);
  const lab = titleCard('TREASURE ISLAND', 'PART 3: THE FINALE'); scene.add(lab);
  return { scene, camera: c, update(t, T) { sea.update(T, 0.2); bobShip(ship, T, 0.2, 2 - t * 0.5, 4, 0.25);
    lab.position.set(0.5, 6.4, 3.5); lab.scale.setScalar(popK(T, L[1] + 0.05) * 1.7);
    place(c, [-4 + t * 0.6, 2.6, -8.5], [0.5, 3.0, 4]); return { bloom: 0.5 }; } };
}
function tCharge({ makeStage }) {   // the pirates charge up the beach
  const S = islandSet(makeStage, { fort: true }), c = cam(50);
  const fort = makeFort(); fort.position.set(0, 0, 8.5); S.scene.add(fort);
  const P = [H(SILVER), H(PIR[0]), H(PIR[1]), H(PIR[0]), H(PIR[1])]; addParrot(P[0]); P.forEach(h => S.scene.add(h.root));
  const X = [0, -1.1, 1.1, -2.0, 2.1], DZ = [0.9, 0, 0.2, -0.8, -0.6];
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.1);
    P.forEach((h, i) => { h.root.position.set(X[i], 0, -2.0 + DZ[i] + t * 0.9); h.root.rotation.y = 0; walk(h, T + i * 0.3, 1.8, i === 0 ? { rSh: [-2.6, 0, -0.3], rEl: [-0.3, 0, 0] } : { lSh: [-2.5, 0, 0.3], lEl: [-0.3, 0, 0] }); h.setMouth(0.6 + 0.3 * Math.sin(T * 8 + i)); blink(h, T, i); });
    place(c, [0.6, 1.9, 6.0 - t * 0.1], [0.0, 1.2, -1.0 + t * 0.9]); return { bloom: 0.4 }; } };
}
function tHold({ makeStage }) {   // the friends hold the fort; the pirates run
  const S = islandSet(makeStage, { fort: true }), c = cam(50);
  const fort = makeFort(); fort.position.set(0, 0, 8.5); S.scene.add(fort);
  const cap = H(CAPT), doc = H(DOC), sq = H(SQ); S.scene.add(cap.root, doc.root, sq.root);
  cap.root.position.set(-0.3, 0, 7.0); doc.root.position.set(0.6, 0, 7.4); sq.root.position.set(-1.1, 0, 7.5); for (const h of [cap, doc, sq]) h.root.rotation.y = Math.PI;
  const P = [H(PIR[0]), H(PIR[1]), H(SILVER)]; addParrot(P[2]); P.forEach(h => S.scene.add(h.root));
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.1);
    stand(cap, T, CHEER2(T)); stand(doc, T + 1, CHEER2(T + 1)); stand(sq, T + 2, CHEER2(T + 2)); for (const h of [cap, doc, sq]) h.setMouth(0.6);
    P.forEach((h, i) => { h.root.position.set([-1.0, 1.1, 0.1][i], 0, 3.6 - [0, 0.4, 1.0][i] - t * 1.0); h.root.rotation.y = Math.PI; walk(h, T + i, 2.2, { lSh: [-2.6, 0, 0.5], rSh: [-2.6, 0, -0.5], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0] }); h.setMouth(0.8); blink(h, T, i); });
    fort.userData.flag.rotation.y = Math.PI + Math.sin(T * 3) * 0.12;
    place(c, [1.2 - t * 0.15, 2.0, -0.4 - t * 0.2], [0, 1.5, 7.0]); return { bloom: 0.4 }; } };
}
function tPaddle({ makeStage }) {   // Jim paddles Ben Gunn's little boat to the ship
  const S = nightSea(makeStage), c = cam(48);
  const boat = coracle(); S.scene.add(boat); const jim = H(JIM, 0.8); boat.add(jim.root); jim.root.position.set(0, 0.1, 0); jim.root.rotation.y = -Math.PI / 2;
  holdIn(jim, paddle(), 0.4);
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.15); bobShip(S.ship, T, 0.15, -5.5, 8, 0.1);
    const x = 2.0 - t * 0.6; boat.position.set(x, waveH(x, 4, T, 0.15) - 0.15, 4.0); boat.rotation.set(0.05 * Math.sin(T * 1.4), 0.15 * Math.sin(T * 2), 0.05 * Math.sin(T * 1.1));
    stand(jim, T, { ...SIT, rSh: [-1.2 + 0.7 * Math.sin(T * 3.5), 0, -0.3], rEl: [-0.5, 0, 0], lSh: [-1.0 + 0.6 * Math.sin(T * 3.5), 0, 0.3], lEl: [-0.6, 0, 0] }); jim.setMouth(0); blink(jim, T, 1);
    place(c, [x - 0.1, 1.5, 0.4], [x - 0.3, 1.1, 5.0]); return { bloom: 0.6 }; } };
}
function tRope({ makeStage }) {   // the anchor rope is cut; the ship drifts free
  const S = nightSea(makeStage), c = cam(46);
  const boat = coracle(); S.scene.add(boat); const jim = H(JIM, 0.8); boat.add(jim.root); jim.root.position.set(0, 0.1, 0); jim.root.rotation.y = Math.PI;
  const CUT = L[3] + 1.1;
  const top = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), m2().rope), bot = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), m2().rope); S.scene.add(top, bot);
  const sp = sparks(70, { speed: 2.4, spread: 1.2, gravity: -4, life: 0.8, color: [1, 0.9, 0.6], size: 0.06, seed: 12, dir: new THREE.Vector3(0, 1, 0) }); S.scene.add(sp);
  const seg = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.15);
    const drift = T > CUT ? (T - CUT) * 0.9 : 0; bobShip(S.ship, T, 0.15, 3.6 + drift, 4.5, 0.0);
    boat.position.set(0.2, waveH(0, 2, T, 0.15) - 0.15, 2.2); boat.rotation.set(0.05 * Math.sin(T * 1.4), 0, 0.05 * Math.sin(T * 1.1));
    S.scene.updateMatrixWorld(true); const bow = S.ship.localToWorld(new THREE.Vector3(-3.0, 1.0, 0)), mid = new THREE.Vector3(-0.2, 1.35, 2.35), sea0 = new THREE.Vector3(-0.35, -1.0, 2.5);
    if (T < CUT) { seg(top, bow, mid); seg(bot, mid, sea0); } else { const k = Math.min(1, (T - CUT) * 2); seg(top, bow, bow.clone().lerp(mid, 1 - k * 0.6).add(new THREE.Vector3(0, -k * 1.2, 0))); seg(bot, mid.clone().lerp(sea0, k), sea0); }
    sp.position.copy(mid); sp.update(T - CUT);
    stand(jim, T, T < CUT ? { ...SIT, rSh: [-2.3, 0, -0.3], rEl: [-0.4 - 0.3 * Math.abs(Math.sin(T * 8)), 0, 0] } : { ...SIT, ...CHEER2(T) }); jim.setMouth(T > CUT ? 0.6 : 0.2); blink(jim, T, 2);
    place(c, [-1.4, 1.2, -1.2 + t * 0.08], [1.0, 1.3, 3.0]); return { bloom: 0.6 }; } };
}
function tBay({ makeStage }) {   // the ship hidden in a quiet bay; Jim at the rail
  const S = islandSet(makeStage), c = cam(48);
  const ship = makeShip(); S.scene.add(ship);
  const jim = H(JIM, 0.8); ship.add(jim.root); jim.root.position.set(0.9, 0.9, -0.5); jim.root.rotation.y = Math.PI;
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.08); bobShip(ship, T, 0.06, 1.5 - t * 0.25, -15.5, 0.0);
    stand(jim, T, T > L[4] + 1.6 ? WAVE(T) : { rSh: [-1.6, 0, -0.2], rEl: [-0.3, 0, 0] }); jim.setMouth(0.4 + 0.2 * Math.sin(T * 6)); blink(jim, T, 3);
    const bx = 1.5 - t * 0.25; place(c, [bx + 1.6, 2.5, -20.5 + t * 0.15], [bx + 0.7, 2.0, -15.5]); return { bloom: 0.5 }; } };
}
function fortNight(makeStage, open = false) {
  const S = islandSet(makeStage, { fort: true }); nightify(S.scene);
  const fort = makeFort(); fort.position.set(0, 0, 8.5); S.scene.add(fort); fort.userData.flag.visible = false;
  if (open) fort.children.forEach(m => { if (m.position.z < -2.5) m.visible = false; });
  const fire = makeFire(); fire.position.set(open ? 1.3 : 0.9, 0, open ? 7.3 : 6.6); S.scene.add(fire);
  return { ...S, fort, fire };
}
function tCreep({ makeStage }) {   // Jim creeps back to the fort in the dark
  const S = fortNight(makeStage), c = cam(48);
  const jim = H(JIM, 0.8); S.scene.add(jim.root);
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.1); S.fire.update(T);
    jim.root.position.set(-0.2, 0, 4.6 - t * 0.35); jim.root.rotation.y = Math.PI; tiptoe(jim, T, { neck: [0, 0.4 * Math.sin(T * 1.5), 0] }); jim.setMouth(0); blink(jim, T, 1);
    place(c, [0.4, 1.3, 0.6 - t * 0.25], [-0.1, 0.9, 4.2]); return { bloom: 0.6 }; } };
}
function tParrot({ makeStage }) {   // "Pieces of eight!" - Silver's parrot by the fire
  const S = fortNight(makeStage, true), c = cam(40);
  const sil = H(SILVER), jim = H(JIM, 0.8), p1 = H(PIR[0]); S.scene.add(sil.root, jim.root, p1.root); const par = addParrot(sil);
  sil.root.position.set(0.3, 0, 6.2); sil.root.rotation.y = Math.PI; p1.root.position.set(1.6, 0, 6.8); p1.root.rotation.y = Math.PI - 0.5; jim.root.position.set(-0.75, 0, 5.4); jim.root.rotation.y = Math.PI + 0.5;
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.1); S.fire.update(T);
    const sq = env('mochi', T); par.scale.setScalar(1 + sq * 0.5); par.rotation.set(0.3 * sq * Math.sin(T * 20), 0.4 * Math.sin(T * 3), 0); par.position.y = 0.34 + sq * 0.05;
    stand(sil, T, { lSh: [-0.4, 0, 0.3], lEl: [-1.2, 0, 0] }); sil.setMouth(0.1); stand(p1, T + 1); p1.setMouth(0); stand(jim, T, SCARED); jim.setMouth(0.7); blink(sil, T, 2); blink(p1, T, 4);
    place(c, [-0.35 + t * 0.05, 1.85, 3.1 + t * 0.12], [0.0, 1.55, 6.2]); return { bloom: 0.6 }; } };
}
function tGrin({ makeStage }) {   // Silver grins with the map; Jim comes along
  const S = islandSet(makeStage), c = cam(42);
  const sil = H(SILVER), jim = H(JIM, 0.8), p1 = H(PIR[1]); S.scene.add(sil.root, jim.root, p1.root); addParrot(sil);
  sil.root.position.set(0.2, 0, 6.6); sil.root.rotation.y = Math.PI; jim.root.position.set(-0.75, 0, 6.3); jim.root.rotation.y = Math.PI + 0.3; p1.root.position.set(1.2, 0, 7.2); p1.root.rotation.y = Math.PI - 0.3;
  const map = mapCard(); map.scale.setScalar(0.45); S.scene.add(map);
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.1);
    const show = easeOut(range(T, L[7] + 1.2, L[7] + 1.8));
    stand(sil, T, { rSh: [-1.4 * show - 0.2, 0, -0.3], rEl: [-0.5, 0, 0] }); sil.setMouth(0.15); stand(jim, T, { neck: [0.1, 0, 0] }); jim.setMouth(0); stand(p1, T + 2, CHEER2(T)); p1.setMouth(0.5); blink(jim, T, 1); blink(sil, T, 2);
    map.position.set(-0.05, lerp(0.4, 1.0, show), 6.1); map.rotation.set(0, Math.PI + 0.1 * Math.sin(T * 2), 0);
    place(c, [-0.1 + t * 0.08, 1.5, 3.2 + t * 0.1], [0.0, 1.35, 6.6]); return { bloom: 0.4 }; } };
}
function digSite(makeStage) {
  const S = islandSet(makeStage, { fort: true }); const MM = mats();
  const pit = mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ color: 0x1a120c }), [0, 0.03, 7.6], [-Math.PI / 2, 0, 0]); S.scene.add(pit);
  const rim = mesh(new THREE.TorusGeometry(0.9, 0.16, 10, 36), new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 1 }), [0, 0.05, 7.6], [Math.PI / 2, 0, 0], [1, 1, 0.6]); S.scene.add(shadow(rim));
  for (let i = 0; i < 4; i++) { const m = mesh(new THREE.SphereGeometry(0.45, 16, 10), rim.material, [Math.cos(i * 1.6) * 1.6, 0.05, 7.6 + Math.sin(i * 1.6) * 1.1], [0, 0, 0], [1, 0.45, 1]); S.scene.add(shadow(m)); }
  const X = new THREE.Group(); for (const s of [-1, 1]) X.add(mesh(new THREE.BoxGeometry(1.4, 0.02, 0.22), MM.red, [0, 0.04, 0], [0, s * 0.78, 0])); X.position.set(0, 0, 7.6); S.scene.add(X);
  return { ...S, pit, rim, X };
}
function tDig({ makeStage }) {   // follow the map to the X, and dig
  const S = digSite(makeStage), c = cam(48);
  const P = [H(SILVER), H(PIR[0]), H(PIR[1])]; addParrot(P[0]); P.forEach(h => S.scene.add(h.root)); const jim = H(JIM, 0.8); S.scene.add(jim.root);
  holdIn(P[1], spade(), 0.2); holdIn(P[2], spade(), 0.2);
  const dirt = sparks(90, { speed: 2.6, spread: 1.0, gravity: -6, life: 0.7, color: [0.55, 0.4, 0.25], size: 0.09, seed: 3, dir: new THREE.Vector3(0, 1, 0) }); dirt.position.set(0, 0.1, 7.6); S.scene.add(dirt);
  const D0 = L[8] + 1.2;
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.1);
    const dig = T > D0; S.pit.visible = S.rim.visible = false; S.X.visible = true;
    P[0].root.position.set(-1.25, 0, 8.4); P[0].root.rotation.y = Math.PI + 0.4; stand(P[0], T, { rSh: [-1.6, 0, -0.2], rEl: [-0.2, 0, 0] }); P[0].setMouth(0.3);
    [[P[1], -0.55, 7.0], [P[2], 0.7, 7.1]].forEach(([h, x, z], i) => { h.root.position.set(x, 0, dig ? z : z - 1.2 + (T - L[8]) * 1.0); h.root.rotation.y = Math.PI + (i ? -0.4 : 0.4); if (dig) stand(h, T, DIG(T, i * 1.5)); else walk(h, T + i, 1.3); h.setMouth(0.4); blink(h, T, i); });
    jim.root.position.set(1.4, 0, 8.4); jim.root.rotation.y = Math.PI - 0.4; stand(jim, T); jim.setMouth(0); blink(jim, T, 5);
    dirt.update((T - D0) % 0.7);
    place(c, [0.3, 2.7, 3.0 + t * 0.15], [0.0, 0.8, 7.6]); return { bloom: 0.4 }; } };
}
function tEmpty({ makeStage }) {   // the hole is EMPTY
  const S = digSite(makeStage), c = cam(46);
  const P = [H(SILVER), H(PIR[0]), H(PIR[1])]; addParrot(P[0]); P.forEach(h => S.scene.add(h.root)); const jim = H(JIM, 0.8); S.scene.add(jim.root);
  const lab = titleCard('EMPTY!', '', '#ff6a4a'); S.scene.add(lab);
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.1); S.X.visible = false;
    [[P[0], -0.9, 8.6], [P[1], 0.9, 8.6], [P[2], 1.4, 7.4], [jim, -1.4, 7.3]].forEach(([h, x, z], i) => { h.root.position.set(x, 0, z); h.root.rotation.y = Math.PI + (x > 0 ? -0.3 : 0.3); stand(h, T + i, i === 3 ? {} : SCARED); h.setMouth(i === 3 ? 0.2 : 0.8); blink(h, T, i); });
    lab.position.set(0, 2.9, 7.8); lab.scale.setScalar(popK(T, L[9] + 0.6) * 0.75);
    const s = shake(T, T > L[9] + 0.6 && T < L[9] + 1.0 ? 1.5 : 0.1);
    place(c, [0.0 + s[0], 3.4 + s[1], 4.2 + t * 0.2], [0, 0.6, 7.7]); return { bloom: 0.4 }; } };
}
function tCave({ makeStage }) {   // Ben Gunn's cave, full of gold
  const S = caveInside(makeStage), c = cam(48);
  const pile = goldPile(4, 220, 1.1); pile.position.set(0.9, 0, 4.6); S.scene.add(pile);
  const pile2 = goldPile(8, 120, 0.7); pile2.position.set(-0.4, 0, 5.6); S.scene.add(pile2);
  const ch = makeChest(); ch.position.set(1.9, 0, 5.4); ch.rotation.y = Math.PI + 0.4; ch.userData.lid.rotation.x = -1.2; ch.userData.glow.material.opacity = 0.8; S.scene.add(ch);
  const gl = new THREE.PointLight(0xffc060, 14, 9, 1.5); gl.position.set(0.9, 1.4, 4.0); S.scene.add(gl);
  const ben = H(BEN), jim = H(JIM, 0.8), doc = H(DOC); S.scene.add(ben.root, jim.root, doc.root);
  ben.root.position.set(0.0, 0, 3.4); ben.root.rotation.y = Math.PI; jim.root.position.set(-0.9, 0, 3.6); jim.root.rotation.y = Math.PI + 0.2; doc.root.position.set(1.0, 0, 3.2); doc.root.rotation.y = Math.PI - 0.2;
  const sp = sparks(80, { speed: 0.8, spread: 2.2, gravity: -0.4, life: 1.6, color: [1, 0.85, 0.4], size: 0.05, seed: 21, dir: new THREE.Vector3(0, 1, 0) }); sp.position.set(0.6, 0.5, 4.8); S.scene.add(sp);
  return { scene: S.scene, camera: c, update(t, T) { S.fire.update(T); sp.update(T % 1.6);
    stand(ben, T, { lSh: [-2.0, 0, 0.9], lEl: [-0.3, 0, 0], rSh: [-1.0, 0, -0.4], rEl: [-0.4, 0, 0] }); ben.setMouth(0.4 + 0.2 * Math.sin(T * 5));
    stand(jim, T, CHEER2(T)); jim.setMouth(0.6); stand(doc, T + 1, { neck: [0.1, 0, 0] }); doc.setMouth(0.4); blink(ben, T, 1); blink(doc, T, 3);
    place(c, [0.3 - t * 0.1, 1.5, -0.4 + t * 0.15], [0.3, 1.1, 4.0]); return { bloom: 0.8 }; } };
}
function tHome({ makeStage }) {   // sailing home with the gold at sunset
  const { scene, sea, ship } = seaScene(makeStage, { sky: 'dusk' }), c = cam(50);
  const jim = H(JIM, 0.8), cap = H(CAPT), ben = H(BEN), doc = H(DOC); [jim, cap, ben, doc].forEach((h, i) => { ship.add(h.root); h.root.position.set(-0.9 + i * 0.75, 0.9, -0.4 + (i % 2) * 0.2); h.root.rotation.y = Math.PI; });
  const ch = makeChest(); ch.position.set(0.1, 0.9, 0.55); ch.userData.lid.rotation.x = -1.2; ch.userData.glow.material.opacity = 0.9; ship.add(ch);
  return { scene, camera: c, update(t, T) { sea.update(T, 0.15); bobShip(ship, T, 0.15, 0, 2, 0);
    [jim, cap, ben, doc].forEach((h, i) => { stand(h, T + i, i % 2 ? WAVE(T + i) : CHEER2(T + i)); h.setMouth(0.5); blink(h, T, i); });
    deckCam(c, ship, [0.6 - t * 0.12, 2.6, -4.6 + t * 0.1], [0.0, 1.9, 0]); return { bloom: 0.6 }; } };
}
function tSilver({ makeStage }) {   // Silver rows away with one small bag
  const { scene, sea } = seaScene(makeStage, { sky: 'dusk' }), c = cam(46);
  scene.traverse(o => { if (o.isGroup && o.parent === scene && o.children.length > 30) o.visible = false; });
  const b = rowboat(); scene.add(b); const sil = H(SILVER); b.add(sil.root); sil.root.position.set(0.2, -0.35, 0); sil.root.rotation.y = Math.PI; addParrot(sil);
  const bag = makeBag(); bag.scale.setScalar(0.6); bag.position.set(-0.6, 0.2, 0); b.add(bag);
  return { scene, camera: c, update(t, T) { sea.update(T, 0.15);
    b.position.set(1.0 + t * 0.35, waveH(0, 0, T, 0.1) - 0.15, 3.0 + t * 0.4); b.rotation.set(0.04 * Math.sin(T * 1.3), Math.PI / 2 + 0.2, 0.04 * Math.sin(T));
    stand(sil, T, { lSh: [-1.1 + 0.5 * Math.sin(T * 3), 0, 0.25], rSh: [-1.1 + 0.5 * Math.sin(T * 3), 0, -0.25], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0] }); sil.setMouth(0.15); blink(sil, T, 2);
    bag.set(0.03 * Math.sin(T * 4), 0);
    place(c, [-0.6 + t * 0.2, 1.6, -0.6 + t * 0.3], [b.position.x, 0.9, b.position.z]); return { bloom: 0.5 }; } };
}
function tEnd3({ makeStage }) {   // THE END: everyone waves; which adventure next?
  const S = islandSet(makeStage), c = cam(48);
  const ppl = [H(SQ), H(JIM, 0.8), H(BEN), H(CAPT)]; ppl.forEach((h, i) => { S.scene.add(h.root); h.root.position.set(-1.35 + i * 0.9, 0, 6.6 + (i % 2) * 0.3); h.root.rotation.y = Math.PI; });
  const card = titleCard('THE END', 'which adventure next?', '#ffd23a'); S.scene.add(card);
  return { scene: S.scene, camera: c, update(t, T) { S.sea.update(T, 0.1);
    ppl.forEach((h, i) => { stand(h, T + i, WAVE(T + i * 0.4)); h.setMouth(i === 1 ? 0.5 : 0.3); blink(h, T, i); });
    card.position.set(0, 3.05, 6.4); card.scale.setScalar(popK(T, L[12] + 0.1, 0.4) * 0.8);
    place(c, [0.0, 1.8, 2.0 + t * 0.06], [0, 1.85, 6.6]); return { bloom: 0.5 }; } };
}
const T0 = [0, 2.4, L[1] - 0.1, L[1] + 2.9, L[1] + 5.6, L[2] - 0.1, L[3] - 0.1, L[4] - 0.1, L[5] - 0.1, L[6] - 0.1, L[7] - 0.1, L[8] - 0.1, L[9] - 0.1, L[10] - 0.1, L[11] - 0.1, L[11] + 3.0, L[12] - 0.1, TOTAL];
const FN = [tHook, tJimBoat, tTitle3, tCharge, tHold, tPaddle, tRope, tBay, tCreep, tParrot, tGrin, tDig, tEmpty, tCave, tHome, tSilver, tEnd3];
export const SHOTS = FN.map((build, i) => ({ start: T0[i], end: T0[i + 1], build }));
