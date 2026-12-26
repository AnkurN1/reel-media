// toonkit: flat 2D cartoon characters (our own design) drawn on camera-facing cards, driven by the
// existing 3D skeleton, plus painted clouds. Style study: mromidev/claude-animated-shorts (MIT).
import * as THREE from 'three';
const INK = '#2a1a2e', PX = 300, X0 = -1.2, X1 = 1.2, Y0 = -0.15, Y1 = 2.75;
const hex = (c, d) => c == null ? d : '#' + new THREE.Color(c).getHexString();
const dim = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const cards = new Map();
const tmp = new THREE.Vector3();

function makeCard(scene) {
  const cv = document.createElement('canvas'); cv.width = (X1 - X0) * PX; cv.height = (Y1 - Y0) * PX;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(X1 - X0, Y1 - Y0); geo.translate((X0 + X1) / 2, (Y0 + Y1) / 2, 0);
  // brightened so it survives the ACES tone map of the output pass
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(1.45, 1.45, 1.45) });
  const mesh = new THREE.Mesh(geo, mat); mesh.userData.card = tex;
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), new THREE.MeshBasicMaterial({ color: 0x1b2450, transparent: true, opacity: 0.28, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.scale.y = 0.55; blob.userData.noink = true;
  scene.add(mesh, blob);
  return { cv, g: cv.getContext('2d'), tex, mesh, blob };
}

// thick limb with ink outline
function limb(g, pts, w, fill) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  const path = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); };
  path(); g.strokeStyle = INK; g.lineWidth = w + 13; g.stroke();
  path(); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
}
function shape(g, fn, fill, lw = 8) { g.beginPath(); fn(); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
const oval = (g, x, y, rx, ry, fill, lw) => shape(g, () => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), fill, lw);
function stroke(g, fn, w, c = INK) { g.beginPath(); fn(); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); }

function face(g, R, st, turn) {
  const fx = turn * R * 0.42, ex = R * 0.36, ey = -R * 0.02, e = st.expr || 'happy';
  for (const s of [-1, 1]) {
    const x = fx + s * ex * (1 - Math.abs(turn) * 0.18), big = e === 'wow' ? 1.18 : 1;
    if (e === 'joy') stroke(g, () => g.arc(x, ey + R * 0.06, R * 0.15, Math.PI * 1.12, Math.PI * 1.88), 11);
    else {
      oval(g, x, ey, R * 0.19 * big, R * 0.23 * big, '#ffffff', 6);
      g.beginPath(); g.arc(x + turn * R * 0.07, ey + R * 0.02, R * (e === 'wow' ? 0.075 : 0.105), 0, 7); g.fillStyle = INK; g.fill();
      g.beginPath(); g.arc(x + turn * R * 0.07 - R * 0.035, ey - R * 0.03, R * 0.033, 0, 7); g.fillStyle = '#fff'; g.fill();
    }
    const lift = e === 'wow' ? 0.14 : 0, slant = e === 'stern' ? s * -0.09 : e === 'sad' ? s * 0.09 : 0;
    stroke(g, () => { g.moveTo(x - R * 0.16, ey - R * (0.34 + lift - slant)); g.quadraticCurveTo(x, ey - R * (0.42 + lift), x + R * 0.16, ey - R * (0.34 + lift + slant)); }, 11, st.brow || INK);
  }
  stroke(g, () => { g.moveTo(fx + turn * R * 0.1, ey + R * 0.14); g.quadraticCurveTo(fx + turn * R * 0.1 + R * 0.1 * (turn < 0 ? -1 : 1), ey + R * 0.27, fx + turn * R * 0.1 - R * 0.02, ey + R * 0.29); }, 6);
  const my = R * 0.5;
  if (e === 'wow') oval(g, fx, my + R * 0.04, R * 0.14, R * 0.18, '#7a2338', 7);
  else if (e === 'stern') stroke(g, () => { g.moveTo(fx - R * 0.18, my + R * 0.04); g.quadraticCurveTo(fx, my - R * 0.06, fx + R * 0.18, my + R * 0.04); }, 8);
  else if (e === 'sad') stroke(g, () => { g.moveTo(fx - R * 0.14, my + R * 0.08); g.quadraticCurveTo(fx, my - R * 0.06, fx + R * 0.14, my + R * 0.08); }, 8);
  else {
    shape(g, () => { g.moveTo(fx - R * 0.27, my - R * 0.05); g.quadraticCurveTo(fx, my + R * 0.36, fx + R * 0.27, my - R * 0.05); g.quadraticCurveTo(fx, my + R * 0.03, fx - R * 0.27, my - R * 0.05); }, '#7a2338', 7);
    if (st.blush !== false) for (const s of [-1, 1]) { g.fillStyle = 'rgba(240,90,90,0.35)'; g.beginPath(); g.ellipse(fx + s * R * 0.62, R * 0.3, R * 0.14, R * 0.09, 0, 0, 7); g.fill(); }
  }
}

function head(g, x, y, R, st, turn, back, tilt) {
  g.save(); g.translate(x, y); g.rotate(tilt);
  const hair = st.hair, skin = st.skin;
  if (st.long) shape(g, () => { g.moveTo(-R * 1.05, -R * 0.3); g.quadraticCurveTo(-R * 1.35, R * 1.5, -R * 0.6, R * 1.6); g.lineTo(R * 0.6, R * 1.6); g.quadraticCurveTo(R * 1.35, R * 1.5, R * 1.05, -R * 0.3); g.arc(0, -R * 0.3, R * 1.05, 0, Math.PI, true); }, hair);
  if (st.bun) oval(g, -turn * R * 0.4, -R * 1.12, R * 0.38, R * 0.34, hair);
  for (const s of [-1, 1]) oval(g, s * R * 0.98 - turn * R * 0.15, R * 0.06, R * 0.17, R * 0.22, skin, 7);
  // head: soft rounded square, a little wider at the cheeks
  const hp = () => { g.moveTo(0, -R); g.bezierCurveTo(R * 0.72, -R, R, -R * 0.65, R, -R * 0.05); g.bezierCurveTo(R * 1.05, R * 0.7, R * 0.62, R * 0.98, 0, R * 0.98); g.bezierCurveTo(-R * 0.62, R * 0.98, -R * 1.05, R * 0.7, -R, -R * 0.05); g.bezierCurveTo(-R, -R * 0.65, -R * 0.72, -R, 0, -R); };
  shape(g, hp, back ? hair : skin, 9);
  if (!back) {
    if (st.beard) shape(g, () => { g.moveTo(-R * 0.97, R * 0.18); g.bezierCurveTo(-R * 0.9, R * 1.45, R * 0.9, R * 1.45, R * 0.97, R * 0.18); g.bezierCurveTo(R * 0.5, R * 0.52, R * 0.3 + turn * R * 0.4, R * 0.3, turn * R * 0.4, R * 0.34); g.bezierCurveTo(-R * 0.3 + turn * R * 0.4, R * 0.3, -R * 0.5, R * 0.52, -R * 0.97, R * 0.18); }, hair);
    face(g, R, st, turn);
    shape(g, () => { g.moveTo(-R * 1.01, -R * 0.18); g.bezierCurveTo(-R * 1.08, -R * 1.02, -R * 0.45, -R * 1.2, turn * R * 0.2, -R * 1.14); g.bezierCurveTo(R * 0.75, -R * 1.2, R * 1.1, -R * 0.85, R * 1.01, -R * 0.18); g.bezierCurveTo(R * 0.8, -R * 0.55, R * 0.55, -R * 0.66, R * 0.2 + turn * R * 0.3, -R * 0.52); g.bezierCurveTo(-R * 0.05, -R * 0.82, -R * 0.55, -R * 0.56, -R * 1.01, -R * 0.18); }, hair);
  }
  if (st.hat === 'top') { shape(g, () => g.roundRect(-R * 0.55, -R * 2.02, R * 1.1, R * 1.05, 14), '#2b2b34'); g.fillStyle = '#e0b040'; g.fillRect(-R * 0.54, -R * 1.22, R * 1.08, R * 0.16); oval(g, 0, -R * 0.99, R * 0.9, R * 0.15, '#2b2b34'); }
  if (st.hat === 'cap') { shape(g, () => { g.arc(0, -R * 0.68, R * 0.88, Math.PI, 0); }, st.capColor); oval(g, turn * R * 0.9 + R * 0.25, -R * 0.66, R * 0.68, R * 0.14, st.capColor); }
  if (st.hat === 'straw') { shape(g, () => g.arc(0, -R * 0.78, R * 0.7, Math.PI, 0), '#f0c85a'); oval(g, 0, -R * 0.74, R * 1.42, R * 0.23, '#f0c85a'); g.fillStyle = '#b5452f'; g.fillRect(-R * 0.69, -R * 1.02, R * 1.38, R * 0.15); }
  if (st.hat === 'crown') shape(g, () => { const y0 = -R * 0.88; g.moveTo(-R * 0.62, y0); g.lineTo(-R * 0.68, y0 - R * 0.55); g.lineTo(-R * 0.3, y0 - R * 0.25); g.lineTo(0, y0 - R * 0.66); g.lineTo(R * 0.3, y0 - R * 0.25); g.lineTo(R * 0.68, y0 - R * 0.55); g.lineTo(R * 0.62, y0); }, '#f4c430');
  g.restore();
}

function draw(c, h, st, cam) {
  const g = c.g, root = h.root, S = root.getWorldScale(tmp).x;
  const base = root.getWorldPosition(new THREE.Vector3());
  const toCam = cam.position.clone().sub(base); toCam.y = 0; toCam.normalize();
  const right = new THREE.Vector3(toCam.z, 0, -toCam.x);
  const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion())); fwd.y = 0; fwd.normalize();
  const turn = THREE.MathUtils.clamp(fwd.dot(right), -1, 1) * 0.7, back = fwd.dot(toCam) < -0.25;
  const J = (n, dy = 0) => { const p = h.j[n].getWorldPosition(new THREE.Vector3()).sub(base).divideScalar(S); return [(p.dot(right) - X0) * PX, (Y1 - p.y - dy) * PX]; };
  g.clearRect(0, 0, c.cv.width, c.cv.height);
  const hipL = J('lHip'), hipR = J('rHip'), shL = J('lSh'), shR = J('rSh'), nk = J('neck');
  const spread = (a, b, m) => { const mx = (a[0] + b[0]) / 2; const half = Math.max(m, Math.abs(a[0] - b[0]) / 2); const s = a[0] < b[0] ? -1 : 1; return [[mx + s * half, a[1]], [mx - s * half, b[1]]]; };
  const [sl, sr] = spread(shL, shR, 46), [hl, hr] = spread(hipL, hipR, 34);
  const legs = [[hl, J('lKn'), J('lAn')], [hr, J('rKn'), J('rAn')]];
  for (const L of legs) { limb(g, L, 40, st.pants); oval(g, L[2][0] + turn * 34, L[2][1] + 14, 44, 25, st.shoe, 8); }
  const armCol = st.sleeve || st.skin;
  const arm = (a, el, wr) => { limb(g, [a, el, wr], 34, armCol); limb(g, [a, [(a[0] * 1.4 + el[0] * 0.6) / 2, (a[1] * 1.4 + el[1] * 0.6) / 2]], 44, st.cloth); oval(g, wr[0], wr[1], 25, 25, st.skin, 7); };
  const L = [sl, J('lEl'), J('lWr')], R2 = [sr, J('rEl'), J('rWr')];
  const behind = turn > 0.25 ? L : turn < -0.25 ? R2 : null;
  if (behind) arm(...behind);
  const hy = (hl[1] + hr[1]) / 2, sy = (sl[1] + sr[1]) / 2, w = a => a[0];
  const [a, b] = w(sl) < w(sr) ? [sl, sr] : [sr, sl], [d, e] = w(hl) < w(hr) ? [hl, hr] : [hr, hl];
  const hem = hy + (st.dress ? 190 : 62);
  const torso = () => { g.moveTo(a[0] - 4, sy + 6); g.quadraticCurveTo((a[0] + b[0]) / 2, sy - 62, b[0] + 4, sy + 6); g.quadraticCurveTo(b[0] + 8, hy - 60, e[0] + (st.dress ? 78 : 40), hem); g.quadraticCurveTo((d[0] + e[0]) / 2, hem + 30, d[0] - (st.dress ? 78 : 40), hem); g.quadraticCurveTo(a[0] - 8, hy - 60, a[0] - 4, sy + 6); };
  shape(g, torso, st.cloth, 9);
  g.save(); g.beginPath(); torso(); g.clip(); g.fillStyle = 'rgba(30,10,70,0.22)'; g.fillRect((a[0] + b[0]) / 2 + 30 - turn * 40, 0, 400, c.cv.height); g.restore();
  limb(g, [[d[0] - 14, hy - 8], [e[0] + 14, hy - 8]], 20, st.belt);
  for (const A of [L, R2]) if (A !== behind) arm(...A);
  const R = 72, hj = J('head');
  const tilt = Math.atan2(hj[0] - nk[0], Math.max(20, nk[1] - hj[1])) * 0.6;
  head(g, hj[0], nk[1] - R * 0.82, R, st, turn, back, tilt);
  c.tex.needsUpdate = true;
  c.mesh.position.copy(base); c.mesh.rotation.y = Math.atan2(toCam.x, toCam.z); c.mesh.scale.setScalar(S);
  c.blob.position.set(base.x, base.y + 0.015, base.z); c.blob.scale.set(S, S * 0.55, 1);
}

// per-character extras, keyed by cloth colour (names follow the shot files)
export const CAST = {
  '2f4f8a': { hat: 'top', expr: 'wow' },                                   // Mayor
  '8a5fc0': { bun: true, dress: true, expr: 'happy' },                     // Nana
  '2fae6a': { hat: 'cap', capColor: '#f0a020', expr: 'joy' },              // Bo
  '7a5a3a': { hat: 'straw', expr: 'happy' },
  'e0573a': { hat: 'cap', capColor: '#2f8fd0', expr: 'wow' },              // curiosity hero
  'a8322a': { expr: 'happy' },                                             // Odysseus                               // farmer
  '6a2a8a': { expr: 'stern' },
  '2a6a9a': { long: true, hat: 'crown', dress: true, expr: 'happy' },      // Penelope
  '7a6a58': { expr: 'stern' },                                             // beggar
};

export function styleFor(opts, extra = {}) {
  const cloth = hex(opts.cloth, '#3a7ac0'), skin = hex(opts.skin, '#f6c9a0');
  return { cloth, skin, hair: hex(opts.hair, '#4a2e1e'), belt: hex(opts.belt, '#e0b040'), beard: !!opts.beard,
    sleeve: opts.limbSkin === false ? cloth : null, pants: opts.limbSkin === false ? dim(cloth, 0.55) : skin, shoe: '#6b4530', ...extra };
}

// close-ups were framed for small mannequin heads: dolly back so a cartoon head stays under ~30 % of the height
function reframe(scene, camera) {
  camera.updateMatrixWorld(true);
  let back = 0;
  const k = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  for (const { h } of (globalThis.__humans || [])) {
    let p = h.root; while (p && p !== scene) p = p.parent;
    if (!p) continue;
    const w = h.j.head.getWorldPosition(new THREE.Vector3()), v = w.clone().project(camera);
    if (Math.abs(v.x) > 0.9 || Math.abs(v.y) > 0.9 || v.z > 1) continue;
    const d = -w.clone().applyMatrix4(camera.matrixWorldInverse).z, size = 0.5 * h.root.scale.x;
    back = Math.max(back, size / (0.27 * k) - d);
  }
  if (back > 0) camera.position.addScaledVector(camera.getWorldDirection(new THREE.Vector3()), -back);
  camera.updateMatrixWorld(true);
}

export function applyToon(scene, camera) {
  scene.updateMatrixWorld(true);
  reframe(scene, camera);
  for (const { h, opts } of (globalThis.__humans || [])) {
    let p = h.root; while (p && p !== scene) p = p.parent;
    if (!p) continue;
    let c = cards.get(h);
    if (!c) { c = makeCard(scene); cards.set(h, c); h.root.traverse(o => { if (o.isMesh && o.userData.body) o.visible = false; }); h.j.head.traverse(o => { if (o.isMesh) o.visible = false; }); }
    let vis = true; for (let q = h.root; q; q = q.parent) vis = vis && q.visible;
    c.mesh.visible = c.blob.visible = vis;
    if (vis) draw(c, h, styleFor(opts, CAST[hex(opts.cloth, '').slice(1)]), camera);
  }
}

// flat painted clouds on the sky (never inked)
export function addClouds(scene, camera) {
  const top = scene.userData.sky?.material.uniforms?.top?.value;
  if (scene.userData.clouds || !top || top.r + top.g + top.b < 0.15) return;          // no clouds in space scene.userData.clouds = true;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  const puff = (dy, col) => { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of [[130, 160, 62], [215, 118, 88], [318, 132, 76], [392, 170, 52], [255, 175, 70]]) { g.moveTo(x + r, y + dy); g.arc(x, y + dy, r, 0, 7); } g.fill(); };
  puff(10, '#c9ddf6'); puff(-6, '#ffffff');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: new THREE.Color(1.3, 1.3, 1.3) });
  const dir = camera.getWorldDirection(new THREE.Vector3()); const yaw = Math.atan2(dir.x, dir.z);
  for (const [a, el, s] of [[-0.3, 0.27, 20], [0.24, 0.4, 14], [0.05, 0.14, 11], [1.3, 0.2, 18], [-1.4, 0.3, 16], [3.1, 0.25, 18]]) {
    const sp = new THREE.Sprite(mat); sp.position.set(Math.sin(yaw + a) * 70, Math.sin(el) * 70, Math.cos(yaw + a) * 70); sp.scale.set(s, s / 2, 1); sp.userData.noink = true; scene.userData.sky.add(sp);
  }
}
