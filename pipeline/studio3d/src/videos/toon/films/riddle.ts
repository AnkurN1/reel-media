// "The Two Doors": a classic liar/truth-teller riddle. Wall with two doors on z = 8 facing the plaza (-z);
// guards beside each door, the traveler walks in from -z. Times are seconds of voice (data/riddle.json).
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, Cam, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, smooth, clamp01, q, talkAt, Voice } from "../base";
import { Stage, CamInfo, person, blob, lidAt, Who } from "../cast";
import { soldier, Outfit, Expr, FrontOpts, MouthK } from "../toon";
import { fxCroc, fxCoins, fxChest, fxThink } from "../critters";
import { Batch, boxGeo, V, lam } from "../build";
import { ctex, stoneHD } from "../paint";
import VO from "./data/riddle.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;

const WALL_Z = 8, DOOR_W = 1.6, DOOR_H = 2.7, DL = -2, DR = 2;
const GL: V3 = [-3.2, D0, 7.25], GR: V3 = [3.2, D0, 7.25];
const OPEN_T = 35.3;

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 109, light: "day" },     // establishing: wall, two doors, two guards
  { id: 2, a: 109, b: 154, light: "day" },   // crocodile insert
  { id: 3, a: 154, b: 280, light: "day" },   // truth guard / liar guard
  { id: 4, a: 280, b: 333, light: "day" },   // traveler walks in: one question
  { id: 5, a: 333, b: 374, light: "day" },   // "Just one? No problem."
  { id: 6, a: 374, b: 438, light: "day" },   // "Choose wisely"
  { id: 7, a: 438, b: 583, light: "day" },   // eaten -> pause: what would you ask?
  { id: 8, a: 583, b: 680, light: "day" },   // the question
  { id: 9, a: 680, b: 744, light: "day" },   // "the left door"
  { id: 10, a: 744, b: 801, light: "day" },  // "I'll take the right one"
  { id: 11, a: 801, b: 1062, light: "day" }, // explanation
  { id: 12, a: 1062, b: 1085, light: "day" }, // TREASURE
  { id: 13, a: 1085, b: TOTAL, light: "day" }, // CTA pull back
];
const XFADE: Record<number, number> = {};

// ---------------- cameras ----------------
const eyeL: V3 = [GL[0], 1.72, GL[2]], eyeR: V3 = [GR[0], 1.72, GR[2]];
const trav = (t: number): V3 => {
  if (t < 9.3) return [0, D0, -14];
  if (t < 11.1) return [0, D0, -4 + 7.2 * smooth((t - 9.3) / 1.8)];
  if (t < 25.8) return [0, D0, 3.2];
  const u = smooth((t - 25.8) / 1.6);
  return [1.75 * u, D0, 3.2 + 3.3 * u];
};
const C1 = (f: number) => dolly([0, 2.3, -12.5], [0, 2.0, WALL_Z], pushK(f, 0, 0.0024), { fov: 44 });
const C2 = (f: number) => dolly([-0.55, 0.85, 5.3], [-1.55, 0.7, WALL_Z], pushK(f, 109, 0.003, 0.006, 20), { fov: 38, roll: 0.04 });
const C3a = (f: number) => dolly([-2.45, 1.78, 4.4], eyeL, pushK(f, 154, 0.002), { fov: 34 });
const C3b = (f: number) => dolly([2.45, 1.78, 4.4], eyeR, pushK(f, 222, 0.002), { fov: 34, roll: -0.03 });
const C4 = (f: number) => dolly([0.9, 1.5, 6.6], [0, 1.3, -0.5], pushK(f, 280, 0.002), { fov: 40 });
const C5 = (f: number) => dolly([0.55, 1.62, 5.8], [0, 1.58, 3.2], pushK(f, 333, 0.002, 0.005, 20), { fov: 34 });
const C6 = (f: number) => dolly([-2.05, 1.85, 4.9], eyeL, pushK(f, 374, 0.002), { fov: 32, roll: 0.03 });
const C7a = (f: number) => dolly([-0.5, 0.85, 5.4], [-1.55, 0.7, WALL_Z], pushK(f, 438, 0.003, 0.006, 20), { fov: 36 });
const C7b = (f: number) => dolly([0, 1.7, -2.6], [0, 1.55, 3.2], pushK(f, 475, 0.0022), { fov: 40 });
const C8 = (f: number) => dolly([-2.75, 1.72, 6.3], [0, 1.52, 3.2], pushK(f, 583, 0.0018), { fov: 38 });
const C9 = (f: number) => dolly([-2.0, 1.85, 4.85], eyeL, pushK(f, 680, 0.002, 0.006, 25), { fov: 32, roll: -0.03 });
const C10 = (f: number) => dolly([0.9, 1.6, 0.4], [0.5, 1.45, 3.8], pushK(f, 744, 0.002), { fov: 38 });
const C11a = (f: number) => dolly([0, 2.2, -2.8], [0, 1.8, 7.4], pushK(f, 801, 0.0015), { fov: 42 });
const C11b = (f: number) => dolly([2.3, 1.78, 4.6], eyeR, pushK(f, 855, 0.002), { fov: 34 });
const C11c = (f: number) => dolly([-2.3, 1.78, 4.6], eyeL, pushK(f, 906, 0.002), { fov: 34 });
const C11d = (f: number) => dolly([-0.5, 0.85, 5.4], [-1.55, 0.7, WALL_Z], pushK(f, 954, 0.003, 0.006, 20), { fov: 36 });
const C11e = (f: number) => dolly([0.3, 1.6, 4.0], [1.9, 1.45, WALL_Z], pushK(f, 1008, 0.002), { fov: 40 });
const C12 = (f: number) => dolly([0.2, 1.5, 4.3], [2.0, 1.4, WALL_Z], pushK(f, 1062, 0.002, 0.008, 22), { fov: 42 });
const C13a = (f: number) => dolly([0.2, 1.5, 4.3], [2.0, 1.4, WALL_Z], pushK(f, 1062, 0.002), { fov: 42 });
const C13b = (f: number) => dolly([-0.5, 4.2, -6.5], [0, 1.6, WALL_Z - 0.5], pushK(f, 1140, 0.0012), { fov: 44 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: C1 }],
  2: [{ f: 109, s: C2 }],
  3: [{ f: 154, s: C3a }, { f: 222, dur: 26, s: C3b }],
  4: [{ f: 280, s: C4 }],
  5: [{ f: 333, s: C5 }],
  6: [{ f: 374, s: C6 }],
  7: [{ f: 438, s: C7a }, { f: 475, cut: true, s: C7b }],
  8: [{ f: 583, s: C8 }],
  9: [{ f: 680, s: C9 }],
  10: [{ f: 744, s: C10 }],
  11: [{ f: 801, s: C11a }, { f: 855, cut: true, s: C11b }, { f: 906, dur: 26, s: C11c }, { f: 954, cut: true, s: C11d }, { f: 1008, cut: true, s: C11e }],
  12: [{ f: 1062, s: C12 }],
  13: [{ f: 1085, s: C13a }, { f: 1140, dur: 100, s: C13b }],
};
const KICKS: [number, number][] = [[4.15, 0.7], [15.0, 0.7], [32.4, 0.6], [OPEN_T + 0.1, 1.2]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const travEye = (f: number): V3 => { const p = trav(T(f)); return [p[0], 1.55, p[2]]; };
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 109, cInf: 13 }, { f: 154, cInf: 13, focus: () => eyeL }, { f: 222, dur: 26, cInf: 13, focus: () => eyeR },
  { f: 280, cInf: 10, focus: travEye }, { f: 333, cInf: 14, focus: travEye }, { f: 374, cInf: 14, focus: () => eyeL },
  { f: 438, cInf: 13 }, { f: 475, cInf: 8, focus: travEye }, { f: 583, cInf: 12, focus: travEye }, { f: 680, cInf: 14, focus: () => eyeL },
  { f: 744, cInf: 11, focus: travEye }, { f: 801, cInf: 0 }, { f: 855, cInf: 13, focus: () => eyeR }, { f: 906, dur: 26, cInf: 13, focus: () => eyeL },
  { f: 954, cInf: 13 }, { f: 1008, cInf: 8 }, { f: 1062, cInf: 6 }, { f: 1140, dur: 100, cInf: 0 },
];

// ---------------- set: wall, doors, rooms ----------------
const doorTex = (col: string, key: string) => ctex(key, 256, 432, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 432);
  for (let x = 0; x < 256; x += 64) { g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x, 0, 4, 432); g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(x + 6, 0, 10, 432); }
  g.fillStyle = "#3a3340";
  for (const y of [70, 360]) { g.fillRect(0, y, 256, 22); for (let x = 20; x < 256; x += 46) { g.beginPath(); g.arc(x, y + 11, 6, 0, 7); g.fillStyle = "#c9c2b0"; g.fill(); g.fillStyle = "#3a3340"; } }
  g.beginPath(); g.arc(200, 230, 14, 0, 7); g.fillStyle = "#e8c45a"; g.fill();
});
let THINK = -1; // seconds into the thinking pause, -1 outside it
let leafL: THREE.Group, leafR: THREE.Group, goldRoom: THREE.Mesh;
const build = (root: THREE.Group, b: Batch) => {
  const st = lam("wallStone", () => ({ map: stoneHD("wallStone", ["#cdbfa9", "#c3b49d", "#d6c9b3", "#b9aa92"], "#968874") }));
  const cap = lam("copeHD2", () => ({ map: stoneHD("copeHD2", ["#e6dccd", "#ddd3c3", "#ece4d6", "#d6cbba"], "#aea293") }));
  const z0 = WALL_Z, z1 = WALL_Z + 0.9, H = 5.2;
  // wall pieces around the two openings
  for (const [x0, x1] of [[-7, DL - DOOR_W / 2], [DL + DOOR_W / 2, DR - DOOR_W / 2], [DR + DOOR_W / 2, 7]]) b.add(boxGeo(V(x0, D0, z0), V(x1, D0 + H, z1), 2), st);
  for (const xc of [DL, DR]) {
    b.add(boxGeo(V(xc - DOOR_W / 2, D0 + DOOR_H, z0), V(xc + DOOR_W / 2, D0 + H, z1), 2), st);
    // stone frame + keystone
    b.add(boxGeo(V(xc - DOOR_W / 2 - 0.22, D0 + DOOR_H, z0 - 0.12), V(xc + DOOR_W / 2 + 0.22, D0 + DOOR_H + 0.32, z0), 1), cap);
    for (const s of [-1, 1]) b.add(boxGeo(V(xc + s * (DOOR_W / 2 + 0.11) - 0.11, D0, z0 - 0.12), V(xc + s * (DOOR_W / 2 + 0.11) + 0.11, D0 + DOOR_H, z0), 1), cap);
    b.add(boxGeo(V(xc - 0.2, D0 + DOOR_H + 0.32, z0 - 0.16), V(xc + 0.2, D0 + DOOR_H + 0.72, z0), 1), cap);
    b.add(boxGeo(V(xc - DOOR_W / 2, D0, z0), V(xc + DOOR_W / 2, D0 + 0.04, z1 + 2.5), 1), cap); // threshold / room floor
  }
  b.add(boxGeo(V(-7.3, D0 + H, z0 - 0.15), V(7.3, D0 + H + 0.35, z1 + 0.15), 2), cap);
  // towers at both ends
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 7 - 1.1, D0, z0 - 0.4), V(s * 7 + 1.1, D0 + H + 2.2, z1 + 0.4), 2), st);
  // dark room behind the left door, glowing treasure room behind the right one
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W + 0.4, DOOR_H + 0.2), new THREE.MeshBasicMaterial({ color: "#1c1622" }));
  dark.position.set(DL, D0 + DOOR_H / 2, z1 + 1.2); dark.rotation.y = Math.PI; root.add(dark);
  const goldMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.12, 0.09, 0.06) });
  goldRoom = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W + 0.4, DOOR_H + 0.2), goldMat);
  goldRoom.position.set(DR, D0 + DOOR_H / 2, z1 + 1.2); goldRoom.rotation.y = Math.PI; root.add(goldRoom);
  // room side walls + ceiling (dark / gold-lit), so no sky shows through the doorways at an angle
  for (const [xc, mat] of [[DL, dark.material], [DR, goldMat]] as const) {
    for (const s of [-1, 1]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.1, DOOR_H + 0.3, 1.4), mat);
      w.position.set(xc + s * (DOOR_W / 2 + 0.15), D0 + (DOOR_H + 0.3) / 2, z1 + 0.6); root.add(w);
    }
    const c = new THREE.Mesh(new THREE.BoxGeometry(DOOR_W + 0.4, 0.1, 1.4), mat);
    c.position.set(xc, D0 + DOOR_H + 0.15, z1 + 0.6); root.add(c);
  }
  // door leaves, hinged on their outer edges
  const mk = (col: string, key: string, hingeX: number, sign: number) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(DOOR_W - 0.04, DOOR_H - 0.03, 0.1), lam(key, () => ({ map: doorTex(col, key) })));
    m.position.set(sign * (DOOR_W / 2 - 0.02), DOOR_H / 2, 0);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m); g.position.set(hingeX, D0, WALL_Z + 0.2);
    root.add(g);
    return g;
  };
  leafL = mk("#b8403a", "doorRed", DL - DOOR_W / 2, 1);
  leafR = mk("#3f6fb5", "doorBlue", DR + DOOR_W / 2, -1);
};
const crocOn = (t: number) => (t > 3.5 && t < 5.2) || (t > 14.5 && t < 16.2) || (t > 31.7 && t < 33.6) || t > 37.0;
const pose = (_id: number, t: number) => {
  const ajar = crocOn(t) ? 0.42 : 0;
  leafL.rotation.y = -ajar;
  const u = smooth((t - OPEN_T) / 0.45);
  leafR.rotation.y = 1.85 * u;
  const g = clamp01((t - OPEN_T) / 0.3);
  (goldRoom.material as THREE.MeshBasicMaterial).color.setRGB(0.12 + 3.6 * g, 0.09 + 2.7 * g, 0.06 + 0.9 * g);
};

// ---------------- cast ----------------
const GUARD_L: Outfit = soldier(1, { jacket: "#b8403a" });
const GUARD_R: Outfit = soldier(2, { jacket: "#3f6fb5", moustache: "#2a201a" });
const TRAV: Outfit = { jacket: "#e0a030", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#3a2a20", skin: "#f5c9a0" };
const mouthFor = (who: string, t: number, rest: MouthK): MouthK => {
  const a = talkAt(VV, who, t);
  return a < 0.18 ? rest : a < 0.55 ? "o" : "O";
};
const stand = (cam: CamInfo, out: Stage, w: Who, p: V3, fo: FrontOpts, sc = 1) => {
  out.places.push(person(cam, w, p[0], p[1], p[2], { side: false, mirror: false }, fo, {}, sc));
  blob(out, p[0], p[1], p[2], sc);
};
const stage = (id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  // guards: the left (red) one talks; the right (blue) one smirks while "lies" is said
  const lExpr: Expr = t > 22.6 && t < 24.5 ? "smile" : t > 35.4 ? "shock" : "stern";
  const rExpr: Expr = (t > 7.6 && t < 9.4) || (t > 27.6 && t < 30.2) ? "smile" : t > 35.4 ? "shock" : "stern";
  stand(cam, out, { i: 11, o: GUARD_L, okey: "gL" }, GL, { mode: "stand", expr: lExpr, mouth: mouthFor("guard", t, lExpr === "smile" ? "smirk" : "frown"), blink: lidAt(t, 11),
    wave: t > 23.4 && t < 24.6 ? q(Math.sin((t - 23.4) * 3), 20) : undefined, facing: 1 });
  stand(cam, out, { i: 12, o: GUARD_R, okey: "gR" }, GR, { mode: "stand", expr: rExpr, blink: lidAt(t, 12), facing: -1 });
  // traveler
  const p = trav(t);
  if (t > 9.25) {
    const walking = THINK < 0 && ((t > 9.3 && t < 11.1) || (t > 25.8 && t < 27.4));
    const tExpr: Expr = t > 35.4 ? "laugh" : t > 24.8 ? "grin" : t > 14.6 && t < 19.5 ? "nervous" : t > 11.1 && t < 12.3 ? "grin" : "neutral";
    const rest: MouthK = tExpr === "grin" ? "grin" : tExpr === "laugh" ? "laugh" : tExpr === "nervous" ? "wave" : "dash";
    stand(cam, out, { i: 21, o: TRAV, okey: "trav" }, p, {
      mode: walking ? "stroll" : "stand", phase: walking ? q((t * 1.4) % 1, 60) : 0, expr: tExpr,
      mouth: mouthFor("traveler", t, rest), blink: lidAt(THINK >= 0 ? t + THINK : t, 21),
      look: THINK >= 0 ? q(Math.sin(THINK * 2.2), 4) : t > 14.6 && t < 19.4 ? q(Math.sin(t * 2.4), 4) : 0,
      wave: t > 35.4 && t < 37.5 ? q(Math.sin(t * 9), 20) : undefined,
    });
  }
  if (THINK >= 0 && t > 9.25) {
    const u = q((THINK * 0.8) % 1, 24);
    out.fx.push({ key: `think${u}`, cw: 300, ch: 300, draw: (pp) => fxThink(pp, u), x: p[0], y: D0 + 2.45, z: p[2] - 0.05, w: 0.75, h: 0.75 });
  }
  // the crocodile in the left doorway
  if (crocOn(t)) {
    const chomp = q(0.5 + 0.5 * Math.sin(t * 9), 10), sad = t > 37;
    out.fx.push({ key: `croc${sad ? 0.15 : chomp}`, cw: 600, ch: 400, draw: (pp) => fxCroc(pp, sad ? 0.15 : chomp), x: DL + 0.55, y: D0 + 0.55, z: WALL_Z + 0.05, w: 1.15, h: 0.77 });
  }
  // treasure
  if (t > OPEN_T) {
    const u = clamp01((t - OPEN_T) / 1.2);
    if (u < 1) { const uq = q(u, 30); out.fx.push({ key: `coins${uq}`, cw: 600, ch: 600, draw: (pp) => fxCoins(pp, uq), x: DR, y: D0 + 1.5, z: WALL_Z - 0.3, w: 2.6, h: 2.6 }); }
    const op = q(clamp01((t - OPEN_T - 0.3) / 0.6), 10);
    out.fx.push({ key: `chest${op}`, cw: 600, ch: 500, draw: (pp) => fxChest(pp, op), x: DR, y: D0 + 0.42, z: WALL_Z + 1.0, w: 1.0, h: 0.83 });
  }
  void id;
  return out;
};

const houses: Film["houses"] = [];
for (const s of [-1, 1]) for (let k = 0; k < 5; k++) houses.push([s * 16, -16 + k * 8.5, s > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, [7, 9.8, 8.4][k % 3], k + (s > 0 ? 1 : 4)]);
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, -24, 0, 7, 8, [8.4, 7, 9.8][k % 3], k + 2]);
for (let k = 0; k < 4; k++) houses.push([-15 + k * 10, 24, Math.PI, 8, 8, 9.8, k + 5]); // rooftops behind the wall
const trees: Film["trees"] = [["tree_oak", -10.5, 10.5, 7.5], ["tree_fat", 10.5, 10.8, 7], ["tree-high-round", -12, 2, 8], ["tree_cone", 12, 1, 7.5],
  ["plant_bushLarge", -5.6, 7.2, 1.3], ["plant_bushLarge", 5.6, 7.2, 1.3], ["tree_oak", -9, -12, 7], ["tree_fat", 9, -13, 6.5]];

// ---------------- the thinking pause: story time freezes at P_F for D_F frames (countdown is burned in later) ----------------
export const P_F = 549, D_F = 192;
const inThink = (f: number) => f >= P_F && f < P_F + D_F;
const mapF = (f: number) => (f < P_F ? f : f < P_F + D_F ? P_F : f - D_F);
const dofS = dofFrom(DOF);
const K0 = pushK(P_F, 475, 0.0022);
export const RIDDLE: Film = {
  total: TOTAL + D_F,
  shots: SHOTS.map((s) => ({ ...s, a: s.a > P_F ? s.a + D_F : s.a, b: s.b > P_F ? s.b + D_F : s.b })),
  xfade: XFADE, flashAt: [Math.round(OPEN_T * FPS) + D_F],
  camAt: (id, f) => inThink(f) ? dolly([0, 1.7, -2.6], [0, 1.55, 3.2], K0 * Math.exp(-0.0028 * (f - P_F)), { fov: 40, roll: 0 }) as Cam : camAt(id, mapF(f)),
  dofAt: (f) => inThink(f) ? { cInf: 8, focus: () => travEye(P_F) } : dofS(mapF(f)),
  stage: (id, _t, f, cam) => { THINK = inThink(f) ? (f - P_F) / FPS : -1; const g = mapF(f); const o = stage(id, g / FPS, g, cam); THINK = -1; return o; },
  build, pose: (id, _t, f) => pose(id, mapF(f) / FPS), houses, trees,
  plaza: [-11, 11, -16, WALL_Z],
};
export const RIDDLE_FRAMES = TOTAL + D_F;
