// toonkit: flat 2D cartoon characters (our own design) drawn on camera-facing cards, driven by the
// existing 3D skeleton, plus painted clouds. Style study: mromidev/claude-animated-shorts (MIT).
import * as THREE from 'three';
const INK = '#2a1a2e', PX = 300, TS = 0.8, X0 = -2.2, X1 = 2.2, Y0 = -1.0, Y1 = 3.2;   // joints in PX units, texture at PX*TS
const hex = (c, d) => c == null ? d : '#' + new THREE.Color(c).getHexString();
const dim = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const cards = new Map();
const tmp = new THREE.Vector3();

function makeCard(scene) {
  const cv = document.createElement('canvas'); cv.width = (X1 - X0) * PX * TS; cv.height = (Y1 - Y0) * PX * TS;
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
    if (e === 'shut') stroke(g, () => g.arc(x, ey - R * 0.04, R * 0.15, Math.PI * 0.12, Math.PI * 0.88), 11);
    else if (st.lid > 0.85 && e !== 'joy') stroke(g, () => { g.moveTo(x - R * 0.16, ey + R * 0.04); g.lineTo(x + R * 0.16, ey + R * 0.04); }, 11);
    else if (e === 'joy') stroke(g, () => g.arc(x, ey + R * 0.06, R * 0.15, Math.PI * 1.12, Math.PI * 1.88), 11);
    else {
      g.save(); g.translate(x, ey); g.scale(1, 1 - (st.lid || 0)); g.translate(-x, -ey);
      oval(g, x, ey, R * 0.19 * big, R * 0.23 * big, '#ffffff', 6);
      g.beginPath(); g.arc(x + turn * R * 0.07, ey + R * 0.02, R * (e === 'wow' ? 0.075 : 0.105), 0, 7); g.fillStyle = INK; g.fill();
      g.beginPath(); g.arc(x + turn * R * 0.07 - R * 0.035, ey - R * 0.03, R * 0.033, 0, 7); g.fillStyle = '#fff'; g.fill();
      g.restore();
    }
    const lift = e === 'wow' ? 0.14 : 0, slant = e === 'stern' ? s * -0.09 : e === 'sad' ? s * 0.09 : 0;
    stroke(g, () => { g.moveTo(x - R * 0.16, ey - R * (0.34 + lift - slant)); g.quadraticCurveTo(x, ey - R * (0.42 + lift), x + R * 0.16, ey - R * (0.34 + lift + slant)); }, 11, st.brow || INK);
  }
  stroke(g, () => { g.moveTo(fx + turn * R * 0.1, ey + R * 0.14); g.quadraticCurveTo(fx + turn * R * 0.1 + R * 0.1 * (turn < 0 ? -1 : 1), ey + R * 0.27, fx + turn * R * 0.1 - R * 0.02, ey + R * 0.29); }, 6);
  const my = R * 0.5;
  if (st.talk > 0.1) oval(g, fx, my + R * 0.05, R * (0.17 + st.talk * 0.04), R * (0.05 + st.talk * 0.18), '#7a2338', 7);
  else if (e === 'wow') oval(g, fx, my + R * 0.04, R * 0.14, R * 0.18, '#7a2338', 7);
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
  if (st.long) for (const s of [-1, 1]) shape(g, () => { g.moveTo(s * R * 0.7, -R * 0.7); g.bezierCurveTo(s * R * 1.35, -R * 0.4, s * R * 1.15, R * 0.8, s * R * 1.45, R * 1.45); g.bezierCurveTo(s * R * 1.05, R * 1.65, s * R * 0.75, R * 1.35, s * R * 0.72, R * 0.4); }, hair);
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
  if (st.hat === 'chef') { for (const [x, y, r] of [[-0.45, -1.5, 0.42], [0.45, -1.5, 0.42], [0, -1.72, 0.52]]) oval(g, x * R, y * R, r * R, r * R, '#ffffff'); shape(g, () => g.roundRect(-R * 0.62, -R * 1.42, R * 1.24, R * 0.55, 10), '#ffffff'); }
  if (st.hat === 'cap') { shape(g, () => { g.arc(0, -R * 0.68, R * 0.88, Math.PI, 0); }, st.capColor); oval(g, turn * R * 0.9 + R * 0.25, -R * 0.66, R * 0.68, R * 0.14, st.capColor); }
  if (st.hat === 'straw') { shape(g, () => g.arc(0, -R * 0.78, R * 0.7, Math.PI, 0), '#f0c85a'); oval(g, 0, -R * 0.74, R * 1.42, R * 0.23, '#f0c85a'); g.fillStyle = '#b5452f'; g.fillRect(-R * 0.69, -R * 1.02, R * 1.38, R * 0.15); }
  if (st.hat === 'tricorn') { shape(g, () => { g.moveTo(-R * 1.32, -R * 0.62); g.quadraticCurveTo(-R * 0.75, -R * 0.95, -R * 0.62, -R * 1.6); g.quadraticCurveTo(0, -R * 1.28, R * 0.62, -R * 1.6); g.quadraticCurveTo(R * 0.75, -R * 0.95, R * 1.32, -R * 0.62); g.quadraticCurveTo(0, -R * 0.92, -R * 1.32, -R * 0.62); }, '#2b2230'); stroke(g, () => { g.moveTo(-R * 1.15, -R * 0.7); g.quadraticCurveTo(0, -R * 0.98, R * 1.15, -R * 0.7); }, 8, '#e0b040'); }
  if (st.hat === 'bandana') { shape(g, () => g.arc(0, -R * 0.55, R * 0.98, Math.PI * 1.02, Math.PI * 1.98), st.capColor || '#c0392b'); oval(g, -R * 1.0, -R * 0.45, R * 0.2, R * 0.16, st.capColor || '#c0392b', 6); g.fillStyle = '#fff'; for (const [x, y] of [[-0.4, -1.05], [0.1, -1.2], [0.5, -0.95]]) { g.beginPath(); g.arc(x * R, y * R, R * 0.07, 0, 7); g.fill(); } }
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
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.cv.width, c.cv.height); g.setTransform(TS, 0, 0, TS, 0, 0);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const O = mid(J('lHip'), J('rHip')), T = mid(J('lSh'), J('rSh'));
  const th = Math.atan2(T[0] - O[0], O[1] - T[1]), co = Math.cos(-th), si = Math.sin(-th);
  g.translate(O[0], O[1]); g.rotate(th); g.translate(-O[0], -O[1]);
  const Ju = (n) => { const p = J(n), x = p[0] - O[0], y = p[1] - O[1]; return [O[0] + x * co - y * si, O[1] + x * si + y * co]; };
  const hipL = Ju('lHip'), hipR = Ju('rHip'), shL = Ju('lSh'), shR = Ju('rSh'), nk = Ju('neck');
  const spread = (a, b, m) => { const mx = (a[0] + b[0]) / 2; const half = Math.max(m, Math.abs(a[0] - b[0]) / 2); const s = a[0] < b[0] ? -1 : 1; return [[mx + s * half, a[1]], [mx - s * half, b[1]]]; };
  const [sl, sr] = spread(shL, shR, 46), [hl, hr] = spread(hipL, hipR, 34);
  const legs = [[hl, Ju('lKn'), Ju('lAn')], [hr, Ju('rKn'), Ju('rAn')]];
  legs.forEach((L, i) => { if (st.peg && i === 1) { limb(g, [L[0], L[1]], 40, st.pants); limb(g, [L[1], L[2]], 16, '#9a6a3a'); return; } limb(g, L, 40, st.pants); oval(g, L[2][0] + turn * 34, L[2][1] + 14, 44, 25, st.shoe, 8); });
  const armCol = st.sleeve || st.skin;
  const arm = (a, el, wr) => { limb(g, [a, el, wr], 34, armCol); limb(g, [a, [(a[0] * 1.4 + el[0] * 0.6) / 2, (a[1] * 1.4 + el[1] * 0.6) / 2]], 44, st.cloth); oval(g, wr[0], wr[1], 25, 25, st.skin, 7); };
  const L = [sl, Ju('lEl'), Ju('lWr')], R2 = [sr, Ju('rEl'), Ju('rWr')];
  const behind = turn > 0.25 ? L : turn < -0.25 ? R2 : null;
  if (behind) arm(...behind);
  const hy = (hl[1] + hr[1]) / 2, sy = (sl[1] + sr[1]) / 2, w = a => a[0];
  const [a, b] = w(sl) < w(sr) ? [sl, sr] : [sr, sl], [d, e] = w(hl) < w(hr) ? [hl, hr] : [hr, hl];
  const hem = hy + (st.dress ? 190 : 62);
  const torso = () => { g.moveTo(a[0] - 4, sy + 6); g.quadraticCurveTo((a[0] + b[0]) / 2, sy - 62, b[0] + 4, sy + 6); g.quadraticCurveTo(b[0] + 8, hy - 60, e[0] + (st.dress ? 78 : 40), hem); g.quadraticCurveTo((d[0] + e[0]) / 2, hem + 30, d[0] - (st.dress ? 78 : 40), hem); g.quadraticCurveTo(a[0] - 8, hy - 60, a[0] - 4, sy + 6); };
  shape(g, torso, st.cloth, 9);
  g.save(); g.beginPath(); torso(); g.clip(); g.fillStyle = 'rgba(30,10,70,0.22)'; g.fillRect((a[0] + b[0]) / 2 + 30 - turn * 40, sy - 200, 400, 700); g.restore();
  limb(g, [[d[0] - 14, hy - 8], [e[0] + 14, hy - 8]], 20, st.belt);
  for (const A of [L, R2]) if (A !== behind) arm(...A);
  const R = 72, hj = Ju('head');
  const tilt = Math.atan2(hj[0] - nk[0], Math.max(20, nk[1] - hj[1])) * 0.6;
  head(g, hj[0], nk[1] - R * 0.82, R, st, turn, back, tilt);
  c.tex.needsUpdate = true;
  c.mesh.position.copy(base); c.mesh.position.y += 0.34 * S * Math.abs(Math.sin(th));   // lying figures sit on the ground, not in it
  c.mesh.position.addScaledVector(toCam, 0.05 * Math.abs(Math.sin(th))); c.mesh.rotation.y = Math.atan2(toCam.x, toCam.z); c.mesh.scale.setScalar(S);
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
  '2f9fd0': { hat: 'cap', capColor: '#f0a020', expr: 'happy' },           // Milo (In This Town)
  'e07a2a': { hat: 'cap', capColor: '#3a6ad0', expr: 'happy' },           // Kit (In This Town ep 2)
  'f0ede4': { hat: 'chef', expr: 'happy' },                                // baker
  'c4558a': { long: true, dress: true, expr: 'happy' },
  '3aa08a': { long: true, dress: true, expr: 'happy' },                    // Calypso
  '5a9a3a': { expr: 'wow' },                                               // Jim Hawkins (Treasure Island)
  'b0507a': { long: true, dress: true, bun: true, expr: 'happy' },          // Jim's mother
  '3a4a6a': { hat: 'tricorn', expr: 'stern' },                             // Billy Bones, the old sailor
  '8a4a2a': { hat: 'tricorn', peg: true, expr: 'happy' },                  // Long John Silver
  'c0392b': { hat: 'bandana', capColor: '#2b2230', expr: 'stern' },        // pirate 1
  '4a4a55': { hat: 'bandana', capColor: '#c0392b', expr: 'stern' },        // pirate 2
  '1f2a44': { hat: 'top', expr: 'happy' },                                 // Doctor Livesey
  '7a2a6a': { expr: 'joy' },                                               // Squire Trelawney
  '24365e': { hat: 'tricorn', expr: 'stern' },                             // Captain Smollett
  '9a8058': { long: true, expr: 'wow' },                                   // Ben Gunn
};

export function styleFor(opts, extra = {}) {
  const cloth = hex(opts.cloth, '#3a7ac0'), skin = hex(opts.skin, '#f6c9a0');
  return { cloth, skin, hair: hex(opts.hair, '#4a2e1e'), belt: hex(opts.belt, '#e0b040'), beard: !!opts.beard,
    sleeve: opts.limbSkin === false ? cloth : null, pants: opts.limbSkin === false ? dim(cloth, 0.55) : skin, shoe: '#6b4530', ...extra };
}

// who feels what, and from when (seconds); keyed by project then cloth colour
const M = '2f4f8a', N = '8a5fc0', B = '2fae6a', O = 'a8322a', CA = '3aa08a', P = '2a6a9a', BG = '7a6a58', S1 = '3f6f9a', S2 = '4f7f5a', S3 = 'c9a040';
const all = (keys, e) => Object.fromEntries(keys.map(k => [k, e]));
const TOWN = [M, N, B], SUIT = [S1, S2, S3];
const MI = '2f9fd0', BK = 'f0ede4', EX = ['3f6f9a', '4f7f5a', 'c9a040', 'c4558a'], FOLK = [BK, N, ...EX];
export const BEATS = {
  ti3: [[0, {'8a4a2a': 'stern', 'c0392b': 'stern', '4a4a55': 'stern', '24365e': 'wow'}], [2.4, {'5a9a3a': 'stern'}], [7.3, {'8a4a2a': 'stern', 'c0392b': 'joy', '4a4a55': 'joy'}], [10.0, {'24365e': 'joy', '1f2a44': 'joy', '7a2a6a': 'joy', 'c0392b': 'wow', '4a4a55': 'wow', '8a4a2a': 'wow'}], [13.1, {'5a9a3a': 'stern'}], [20.5, {'5a9a3a': 'joy'}], [22.1, {'5a9a3a': 'happy'}], [23.9, {'5a9a3a': 'joy'}], [26.9, {'5a9a3a': 'stern'}], [30.1, {'5a9a3a': 'wow', '8a4a2a': 'stern', 'c0392b': 'stern'}], [31.9, {'8a4a2a': 'joy', '5a9a3a': 'sad', '4a4a55': 'joy'}], [37.5, {'8a4a2a': 'happy', 'c0392b': 'stern', '4a4a55': 'stern', '5a9a3a': 'stern'}], [40.2, {'8a4a2a': 'wow', 'c0392b': 'wow', '4a4a55': 'wow', '5a9a3a': 'wow'}], [41.9, {'9a8058': 'joy', '5a9a3a': 'joy', '1f2a44': 'wow'}], [45.6, {'5a9a3a': 'joy', '24365e': 'joy', '9a8058': 'joy', '1f2a44': 'happy'}], [48.7, {'8a4a2a': 'joy'}], [53.0, {'7a2a6a': 'joy', '5a9a3a': 'joy', '9a8058': 'happy', '24365e': 'happy'}]],
  ti1: [[0, { '5a9a3a': 'wow', '8a4a2a': 'stern', 'c0392b': 'stern' }], [5.4, { '3a4a6a': 'stern', '5a9a3a': 'happy', 'b0507a': 'happy' }], [9.5, { '5a9a3a': 'joy' }], [13.9, { '3a4a6a': 'stern', '5a9a3a': 'wow' }],
    [16.9, { '3a4a6a': 'wow' }], [18.5, { '3a4a6a': 'sad' }], [21.8, { '5a9a3a': 'sad', 'b0507a': 'sad' }], [22.6, { '5a9a3a': 'wow', 'b0507a': 'wow' }], [25.2, { '5a9a3a': 'wow' }], [28.3, { '5a9a3a': 'joy' }],
    [31.0, { '5a9a3a': 'wow', 'c0392b': 'stern', '4a4a55': 'stern' }], [34.6, { '5a9a3a': 'happy', '1f2a44': 'wow', '7a2a6a': 'joy' }], [37.1, { '8a4a2a': 'joy', '5a9a3a': 'joy' }], [43.4, { '5a9a3a': 'happy' }],
    [49.1, { '8a4a2a': 'stern', 'c0392b': 'joy', '4a4a55': 'joy' }], [52.5, { '5a9a3a': 'wow' }]],
  ti2: [[0, { '5a9a3a': 'wow', '9a8058': 'stern' }], [4.2, { '5a9a3a': 'stern', '24365e': 'stern', '7a2a6a': 'wow', '1f2a44': 'stern' }], [12.0, { '24365e': 'stern', '5a9a3a': 'happy' }],
    [15.0, { '8a4a2a': 'happy', 'c0392b': 'stern', '4a4a55': 'stern', '5a9a3a': 'stern' }], [22.1, { '5a9a3a': 'wow' }], [27.5, { '5a9a3a': 'wow', '9a8058': 'wow' }], [30.8, { '9a8058': 'joy', '5a9a3a': 'happy' }],
    [33.0, { '9a8058': 'happy' }], [35.4, { '9a8058': 'joy', '5a9a3a': 'joy' }], [38.8, { '24365e': 'stern', '1f2a44': 'happy', '7a2a6a': 'joy' }], [45.2, { 'c0392b': 'joy', '4a4a55': 'joy' }],
    [48.5, { '24365e': 'wow', '1f2a44': 'wow', '7a2a6a': 'wow' }], [50.5, { '8a4a2a': 'stern', 'c0392b': 'stern', '4a4a55': 'stern' }]],
  moon1: [[0, { 'e0573a': 'happy' }], [2.0, { 'e0573a': 'wow' }], [8.1, { 'e0573a': 'wow' }], [9.6, { 'e0573a': 'happy' }], [23.4, { 'e0573a': 'stern' }], [25.0, { 'e0573a': 'joy' }], [36.1, { 'e0573a': 'joy' }]],
  q1lily: [[0, { '7a5a3a': 'happy' }], [3.3, { '7a5a3a': 'wow' }], [6.0, { '7a5a3a': 'joy' }], [8.6, { '7a5a3a': 'wow' }], [10.6, { '7a5a3a': 'stern' }], [12.1, { '7a5a3a': 'happy' }], [20.7, { '7a5a3a': 'joy' }]],
  qsnail: [[0, { '7a5a3a': 'happy' }], [2.6, { '7a5a3a': 'wow' }], [5.5, { '7a5a3a': 'joy' }], [7.9, { '7a5a3a': 'wow' }], [10.0, { '7a5a3a': 'stern' }], [12.2, { '7a5a3a': 'happy' }], [21.1, { '7a5a3a': 'joy' }]],
  ans5: [[0, { '7a5a3a': 'happy' }], [2.5, { '7a5a3a': 'wow' }], [7.8, { '7a5a3a': 'stern' }], [11.4, { '7a5a3a': 'joy' }], [12.5, { '7a5a3a': 'happy' }], [21.0, { '7a5a3a': 'wow' }], [32.4, { '7a5a3a': 'joy' }]],
  ans4: [[0, { '7a5a3a': 'happy' }], [2.5, { '7a5a3a': 'wow' }], [10.6, { '7a5a3a': 'stern' }], [13.9, { '7a5a3a': 'joy' }], [15.0, { '7a5a3a': 'happy' }], [24.3, { '7a5a3a': 'wow' }], [35.4, { '7a5a3a': 'joy' }]],
  ans3: [[0, { '7a5a3a': 'happy' }], [2.5, { '7a5a3a': 'wow' }], [8.5, { '7a5a3a': 'stern' }], [12.1, { '7a5a3a': 'joy' }], [13.1, { '7a5a3a': 'happy' }], [18.6, { '7a5a3a': 'joy' }]],
  ans2: [[0, { '7a5a3a': 'happy' }], [8.6, { '7a5a3a': 'stern' }], [11.8, { '7a5a3a': 'joy' }], [15.4, { '7a5a3a': 'happy' }], [28.2, { '7a5a3a': 'joy' }]],
  town2: [[0, { e07a2a: 'happy', [M]: 'happy', ...all(FOLK, 'joy') }], [0.5, { '3f6f9a': 'sad' }], [2.4, { '3f6f9a': 'wow' }], [4.6, { e07a2a: 'happy' }], [7.2, { e07a2a: 'sad' }],
    [10.1, { [BK]: 'sad' }], [13.2, { [BK]: 'wow' }], [14.2, { [N]: 'stern' }], [17.2, { [N]: 'wow', e07a2a: 'joy' }], [19.9, { ...all(FOLK, 'joy'), e07a2a: 'happy' }],
    [25.8, { [M]: 'stern' }], [32.3, { [M]: 'wow', ...all(FOLK, 'wow') }], [35.6, { e07a2a: 'wow', [M]: 'sad' }], [37.8, all(FOLK, 'sad')], [41.0, { e07a2a: 'stern' }],
    [43.0, { e07a2a: 'happy' }], [44.8, { [M]: 'joy', e07a2a: 'joy', ...all(FOLK, 'joy') }], [48.8, { [M]: 'stern' }], [51.7, { e07a2a: 'wow', [M]: 'wow' }], [52.9, { e07a2a: 'joy', [M]: 'happy' }]],
  town1: [[0, { [MI]: 'happy', [M]: 'happy', ...all(FOLK, 'joy') }], [3.1, { [MI]: 'sad' }], [9.8, { [MI]: 'wow', [BK]: 'joy' }], [13.4, { [MI]: 'happy', [N]: 'joy' }],
    [16.3, all(FOLK, 'joy')], [19.5, { [MI]: 'sad' }], [23.2, { [MI]: 'wow', [M]: 'joy' }], [28.6, { [M]: 'wow', ...all(FOLK, 'wow') }], [33.5, { [MI]: 'stern' }],
    [37, { [MI]: 'joy', [M]: 'joy', ...all(FOLK, 'joy') }], [39.3, { [M]: 'sad', [MI]: 'happy' }], [43.3, { [M]: 'joy' }], [45.4, { [MI]: 'stern', [M]: 'wow', ...all(FOLK, 'wow') }], [47.2, { [MI]: 'joy' }]],
  tiny3: [[0, { [M]: 'wow', [N]: 'happy', [B]: 'happy' }], [5, all(TOWN, 'wow')], [9.4, { [N]: 'sad' }], [11.6, { [B]: 'joy', [N]: 'happy' }],
    [13.9, { [B]: 'happy', [M]: 'happy' }], [16.7, { [B]: 'joy' }], [18.4, all(TOWN, 'wow')], [23.4, all(TOWN, 'joy')], [26.8, { [M]: 'wow' }],
    [28.7, { [M]: 'joy' }], [30.5, all(TOWN, 'happy')], [33, all(TOWN, 'joy')]],
  ody3: [[0, { [O]: 'shut', [CA]: 'happy', [P]: 'sad', [BG]: 'stern', ...all(SUIT, 'stern') }], [3, { [O]: 'sad' }], [8.4, { [CA]: 'sad' }], [11.6, { [O]: 'joy', [CA]: 'happy' }],
    [15, { [O]: 'happy' }], [18.8, all(SUIT, 'joy')], [23.7, { [O]: 'wow' }], [30.4, all(SUIT, 'happy')], [36.7, all(SUIT, 'wow')], [38, all(SUIT, 'sad')],
    [39.5, { [BG]: 'happy', [O]: 'stern' }], [42.4, all(SUIT, 'wow')], [43.6, { [O]: 'joy', [P]: 'wow' }], [45.1, { [P]: 'joy' }], [50, { [O]: 'joy', [P]: 'joy' }]],
};
function exprAt(proj, key, t) { let e; for (const [at, map] of BEATS[proj] || []) if (at <= t && map[key]) e = map[key]; return e; }
function lidAt(seed, t) { const P = 2.1 + (seed % 17) / 17 * 1.4, u = (t + (seed % 101) / 37) % P; return u < 0.17 ? Math.sin(u / 0.17 * Math.PI) : 0; }

// how far a camera must move back so no cartoon head is taller than ~27 % of the frame (close-ups were framed for mannequins)
export function neededBack(scene, camera) {
  scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  let back = 0;
  const k = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  for (const { h } of (globalThis.__humans || [])) {
    let p = h.root, vis = true; while (p && p !== scene) { vis = vis && p.visible; p = p.parent; }
    if (!p || !vis) continue;
    const w = h.j.head.getWorldPosition(new THREE.Vector3()), v = w.clone().project(camera);
    if (Math.abs(v.x) > 0.75 || Math.abs(v.y) > 1.02 || v.z > 1) continue;
    const d = -w.clone().applyMatrix4(camera.matrixWorldInverse).z;
    back = Math.max(back, 0.5 * h.root.scale.x / (0.27 * k) - d);
  }
  return back;
}
// dolly: fixed pull-back for the shot plus a slow push-in over its length
export function dolly(camera, back, p, focus) {
  const q = Math.min(1, Math.max(0, p)), push = Math.min(focus || 6, 9) * 0.055 * q * q * (3 - 2 * q);
  camera.position.addScaledVector(camera.getWorldDirection(new THREE.Vector3()), push - back);
  camera.updateMatrixWorld(true);
}

export function applyToon(scene, camera, t, proj) {
  scene.updateMatrixWorld(true);
  paintGround(scene);
  for (const { h, opts } of (globalThis.__humans || [])) {
    let p = h.root; while (p && p !== scene) p = p.parent;
    if (!p) continue;
    let c = cards.get(h);
    if (!c) { c = makeCard(scene); cards.set(h, c); h.root.traverse(o => { if (o.isMesh && o.userData.body) o.visible = false; }); h.j.head.traverse(o => { if (o.isMesh) o.visible = false; }); }
    let vis = true; for (let q = h.root; q; q = q.parent) vis = vis && q.visible;
    c.mesh.visible = c.blob.visible = vis;
    if (!vis) continue;
    const key = hex(opts.cloth, '').slice(1), st = styleFor(opts, CAST[key]);
    st.expr = exprAt(proj, key, t) || st.expr;
    st.talk = h.mouthV || 0;
    st.lid = lidAt(parseInt(key || '1', 16), t);
    draw(c, h, st, camera);
  }
}

// brush mottling so big ground planes are not flat colour
let mottle;
function paintGround(scene) {
  if (scene.userData.painted) return; scene.userData.painted = true;
  if (!mottle) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512);
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 700; i++) { const x = r() * 512, y = r() * 512, v = 205 + Math.floor(r() * 45); g.fillStyle = `rgba(${v},${v},${v - 6},0.55)`; for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { g.beginPath(); g.ellipse(x + ox, y + oy, 6 + r() * 20, 3 + r() * 9, r() * 3, 0, 7); g.fill(); } }
    mottle = new THREE.CanvasTexture(cv); mottle.colorSpace = THREE.SRGBColorSpace; mottle.wrapS = mottle.wrapT = THREE.RepeatWrapping; mottle.repeat.set(4, 4); mottle.anisotropy = 4;
  }
  scene.traverse(o => {
    const m = o.material, q = o.geometry && o.geometry.parameters;
    if (!o.isMesh || !q || !m || m.map || !m.isMeshStandardMaterial) return;
    if ((q.radius >= 3 && o.geometry.type === 'CircleGeometry') || (q.width >= 6 && q.height >= 6 && o.geometry.type === 'PlaneGeometry')) { m.map = mottle; m.needsUpdate = true; }
  });
}

// flat painted clouds on the sky (never inked)
export function addClouds(scene, camera) {
  const top = scene.userData.sky?.material.uniforms?.top?.value;
  if (scene.userData.clouds || !top || top.r + top.g + top.b < 0.15) return;          // no clouds in space scene.userData.clouds = true;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  const puff = (dy, col) => { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of [[130, 160, 62], [215, 118, 88], [318, 132, 76], [392, 170, 52], [255, 175, 70]]) { g.moveTo(x + r, y + dy); g.arc(x, y + dy, r, 0, 7); } g.fill(); };
  puff(10, '#c9ddf6'); puff(-6, '#ffffff');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, alphaTest: 0.5, depthWrite: false, color: new THREE.Color(1.3, 1.3, 1.3) });
  const dir = camera.getWorldDirection(new THREE.Vector3()); const yaw = Math.atan2(dir.x, dir.z);
  for (const [a, el, s] of [[-0.3, 0.27, 20], [0.24, 0.4, 14], [1.3, 0.2, 18], [-1.4, 0.3, 16], [3.1, 0.25, 18]]) {
    const sp = new THREE.Sprite(mat); sp.position.set(Math.sin(yaw + a) * 70, Math.sin(el) * 70, Math.cos(yaw + a) * 70); sp.scale.set(s, s / 2, 1); sp.userData.noink = true; sp.renderOrder = -5; scene.userData.sky.add(sp);
  }
}
