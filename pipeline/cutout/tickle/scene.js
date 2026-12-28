import { animateFx, buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, wordAt, World } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';

const HERO = { id: 'hero', body: '#2f6fe0', pattern: ['collar', 'buttons'], hair: 'tuft', turn: 0.3 };
const PAL = { id: 'pal', body: PALETTE.outfitOrange, pattern: ['vest'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.4 };
const INK = PALETTE.ink;
const idx = (word, n = 0) => WORDS.map((w, i) => [w.w.toLowerCase().replace(/[^a-z']/g, ''), i]).filter(([w]) => w === word)[n][1];
const at = (i) => (s) => wordAt(WORDS, s, i);

function feather() {
  const g = new THREE.Group();
  const vane = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14).scale(0.42, 1.35, 0.12), new THREE.MeshLambertMaterial({ color: '#35d6c4' }));
  vane.position.y = 0.3;
  const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.66, 8), new THREE.MeshLambertMaterial({ color: '#ffffff' }));
  quill.position.set(0, 0.2, 0.03);
  g.add(vane, quill); return g;
}
function brain() {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: '#ff8fb4', emissive: '#7a2040', emissiveIntensity: 0.35 });
  for (const side of [-1, 1]) for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), m);
    b.position.set(side * (0.2 + 0.12 * Math.abs(Math.sin(a * 2))), Math.sin(a) * 0.27, Math.cos(a) * 0.3); b.castShadow = true; g.add(b);
  }
  return g;
}
const sign = (w, lines, pos, size = [1.7, 0.9]) => { const p = makePoster({ lines, w: size[0], h: size[1], post: false }); p.position.set(...pos); w.scene.add(p); return p; };
function room() { const w = new World(); buildRoom(w, { poolAt: [2.4, -0.6] }); return w; }
const move = (w, A, B, tm, dur) => { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: tm, ...A, ease: 'linear' }, { t: tm + dur, ...B }], { drift: [0.03, 0, -0.04], wobble: 0.14 }); };

const SHOTS = onWords(WORDS, [
  { word: 0, build(s) {
    const w = room();
    const h = w.addCard(new Card(HERO, { pose: 'lift', expr: 'smug' })).at(0, 0, 0.2);
    h.hold(feather(), { hand: 'lift', side: 'R', scale: 1.1 });
    h.motion.rock = 0.04; h.motion.rockHz = 2.4;
    h.swaps([{ t: at(idx('go'))(s), expr: 'happy' }, { t: at(idx('try'))(s), expr: 'surprised' }]);
    sign(w, [["CAN'T TICKLE", INK, 74], ['YOURSELF?', '#c81e1e', 90]], [0, 2.35, -0.7], [1.5, 0.68]);
    move(w, frameShot([h], { size: 'full', yaw: 0.1 }), frameShot([h], { size: 'medium', yaw: -0.2 }), at(idx('go'))(s) - 0.3, 1.1);
    return w; } },
  { word: idx('your'), build(s) {
    const w = room();
    const h = w.addCard(new Card(HERO, { pose: 'point', expr: 'neutral' })).at(-0.85, 0, 0.3);
    const b = brain(); b.position.set(0.55, 1.75, 0.2); w.scene.add(b);
    w.onUpdate((t) => { b.rotation.y = Math.sin(t * 1.4) * 0.5; b.position.y = 1.75 + Math.sin(t * 3) * 0.05; });
    h.swaps([{ t: at(idx('fingers'))(s), expr: 'smug' }]);
    move(w, frameShot([h, [0.55, 1.8, 0.2]], { size: 'full', yaw: 0.25 }), frameShot([h, [0.55, 1.8, 0.2]], { size: 'medium', yaw: -0.1 }), 0.8, 1.4);
    return w; } },
  { word: idx('so'), build(s) {
    const w = room();
    const b = brain(); b.position.set(0, 1.55, 0.2); b.scale.setScalar(1.35); w.scene.add(b);
    const h = w.addCard(new Card(HERO, { pose: 'shrug', expr: 'neutral' })).at(-1.15, 0, 0.6);
    sign(w, [['FEELING', INK, 80], ['TURNED DOWN', '#c81e1e', 70]], [0.1, 2.45, 0.1], [1.5, 0.66]);
    w.onUpdate((t) => { const k = Math.min(1, t / 1.2); b.scale.setScalar(1.35 - 0.6 * k); });
    move(w, frameShot([h, [0.3, 2.4, 0]], { size: 'full', yaw: -0.25 }), frameShot([h, [0.3, 2.4, 0]], { size: 'full', yaw: 0.1 }), 0.4, 1.2);
    return w; } },
  { word: idx('but'), build(s) {
    const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 2]] }); fitSun(d.sun, [0, 0], 12);
    const h = w.addCard(new Card(HERO, { pose: 'hips', expr: 'smug' })).at(-0.65, 0, 0.3);
    const p = w.addCard(new Card(PAL, { pose: 'walk', expr: 'smug' })).at(2.4, 0, -0.1);
    p.hold(feather(), { hand: 'walk', side: 'R' });
    const tg = at(idx('guess'))(s);
    w.onUpdate((t) => { const u = Math.min(1, t / Math.max(0.5, tg)); p.group.position.x = 2.4 - 1.75 * u * u * (3 - 2 * u); });
    p.swaps([{ t: tg, pose: 'point', expr: 'happy' }]);
    h.swaps([{ t: tg + 0.15, pose: 'stunned', expr: 'stunned' }]);
    move(w, frameShot([h, [1.3, 1.4, 0]], { size: 'full', yaw: -0.12, fov: 74 }), frameShot([h, [0.8, 1.5, 0]], { size: 'full', yaw: 0.12, fov: 70 }), at(idx('your', 2))(s) - 0.3, 1.2);
    return w; } },
  { word: idx('and'), build(s) {
    const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 2]] }); fitSun(d.sun, [0, 0], 12);
    const h = w.addCard(new Card(HERO, { pose: 'cheer', expr: 'shout' })).at(-0.55, 0, 0.3);
    const p = w.addCard(new Card(PAL, { pose: 'point', expr: 'happy' })).at(0.65, 0, 0.1);
    h.motion.rock = 0.12; h.motion.rockHz = 4;
    h.swaps([{ t: at(idx('tickle', 1))(s), expr: 'happy' }]);
    move(w, frameShot([h, p], { size: 'full', yaw: 0.15, fov: 76 }), frameShot([h, p], { size: 'full', yaw: -0.08, fov: 68 }), 0.3, 1.2);
    return w; } },
]);
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
