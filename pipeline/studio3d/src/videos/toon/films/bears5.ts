// "Grandma Bear" (Part 5): the bears bring their biggest weapon, Grandma Bear. Part 4's real engagement decides the squad
// (data/bears5.json "num": +1 puppy per like, mech if comments, jet if shares). Grandma opens a basket of honey cookies,
// it snows, Christmas picnic; general: "Next time, I'm calling the Polar Bears." Times are seconds of voice.
// VISUAL_FX: festoon bulbs switch on (emissive + bloom), snow + cookie sparkle (curl-flow particles), alpha grass tufts,
// god rays in the golden picnic, procedural textures (paint.ts).
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, hh, q, smooth, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, custom, blob, lidAt } from "../cast";
import { bear, puppy, mech, fxIcon, fxX, fxPlan, fxBasket, fxBlanket, fxJet, BearOpts, PupOpts } from "../critters";
import { fxPuff, Pen } from "../toon";
import { boxGeo, V as V3n, lam } from "../build";
import { ctex } from "../paint";
import { Flow } from "../fx/particles";
import { GodRays } from "../fx/godrays";
import { Tufts } from "../fx/grass";
import { Festoon } from "../fx/festoon";
import VO from "./data/bears5.json";

const V: Voice = VO as unknown as Voice;
const NUM = (VO as unknown as { num: { likes: number; comments: number; shares: number; puppies: number } }).num;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const L = (i: number) => VO.lines[i].start;
const LF = (i: number) => Math.round(L(i) * FPS);
const BS = 1.15, GS = 1.45, PS = 0.34, CS = 0.42, MS = 1.25;
const GRAN_S = 1.32, GRAN_FUR = "#b4a79c", GRAN_BELLY = "#efe4d8";

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: LF(1), light: "day" },          // grandma bear leads the army (hook: the new threat on frame 0)
  { id: 2, a: LF(1), b: LF(2), light: "day" },      // general: show them who's boss
  { id: 3, a: LF(2), b: LF(3), light: "day" },      // you helped again: N likes
  { id: 4, a: LF(3), b: LF(4), light: "day" },      // N more puppies
  { id: 5, a: LF(4), b: LF(5), light: "day" },      // comments / shares
  { id: 6, a: LF(5), b: LF(6), light: "day" },      // grandma marches to the tiniest puppy
  { id: 7, a: LF(6), b: LF(7), light: "day" },      // basket: honey cookies
  { id: 8, a: LF(7), b: LF(8), light: "day" },      // general: you're supposed to fight
  { id: 9, a: LF(8), b: LF(9), light: "day" },      // thank you grandma
  { id: 10, a: LF(9), b: LF(10), light: "golden", sunAz: 150, sunEl: 26 },   // snow + christmas picnic, lights on
  { id: 11, a: LF(10), b: LF(11), light: "golden", sunAz: 150, sunEl: 30 },  // crane out: score
  { id: 12, a: LF(11), b: LF(12), light: "golden", sunAz: 150, sunEl: 26 },  // general: not you too
  { id: 13, a: LF(12), b: LF(13), light: "golden", sunAz: 150, sunEl: 22 },  // polar bear plan
  { id: 14, a: LF(13), b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },   // CTA
];
const XFADE: Record<number, number> = { 10: 10 };

// ---------------- army ----------------
const FILES = Array.from({ length: 10 }, (_, i) => -7.2 + i * 1.6);
const ROWS = 14, ROW_GAP = 1.75;
const STOP = L(2) - 0.4;
const front = (t: number) => (t < STOP ? 7 + 18 * (1 - smooth(t / STOP)) : 7);
const GEN_Z = (t: number) => (t < STOP ? front(t) - 2.2 : 4.6);
const GEN_X = -1.4;
const marchPh = (t: number) => ((t % 1) + 1) % 1;

// ---------------- squad: hero at the origin + 7 from parts 2-4 + NUM.likes new ones ----------------
const BASE: [number, number][] = [[0.3, 0.12], [-0.3, 0.12], [0.6, 0.28], [-0.6, 0.28], [0.88, 0.5], [0.42, 0.72], [-0.42, 0.72]];
const NEWN = Math.min(NUM.likes, 18);
const EXTRA: [number, number][] = [];
for (let k = 0; k < NEWN; k++) { const r = Math.floor(k / 6), i = k % 6; EXTRA.push([-1.0 + i * 0.4 + (r % 2) * 0.2, 0.98 + r * 0.26]); }
const SQUAD = [...BASE, ...EXTRA];
const POP_T = (k: number) => (k < BASE.length ? -9 : L(3) + 0.15 + (k - BASE.length) * Math.min(0.25, 1.1 / Math.max(1, NEWN)));
const CUB_HOME: V3 = [-1.0, D0, 0.5], CUB_FUR = "#d9a35f";
const GRAN_HOME: V3 = [0.1, D0, 2.05];
const GRAN_W0 = L(5) + 0.1, GRAN_W1 = L(6) - 0.2;
const granPos = (t: number): V3 => {
  if (t < STOP) return [1.4, D0, front(t) - 2.2];
  if (t < GRAN_W0) return [1.4, D0, 4.6];
  const u = smooth((t - GRAN_W0) / (GRAN_W1 - GRAN_W0));
  return [1.4 + (GRAN_HOME[0] - 1.4) * u, D0, 4.6 + (GRAN_HOME[2] - 4.6) * u];
};

// ---------------- cameras ----------------
const F = (f: number) => front(T(f));
const S1a = (f: number) => { const z = F(f) - 2.2; return dolly([0.2, 0.7, z - 3.6], [1.3, 1.75, z], pushK(f, 0, 0.0022), { fov: 44, roll: -0.03 }); };
const S1b = (f: number) => { const z = F(f); return dolly([7, 9, z - 16], [0, 0.5, z + 8], pushK(f, 60, 0.0016), { fov: 44 }); };
const S2a = (f: number) => dolly([GEN_X + 0.6, 1.95, 4.6 - 2.7], [GEN_X, 2.02, 4.6], pushK(f, LF(1), 0.002, 0.007, 25), { fov: 36, roll: -0.04 });
const SW = (f0: number, k = 0.0008) => (f: number) => dolly([0.1, 1.1, -2.7], [0.1, 0.42, 0.55], pushK(f, f0, k), { fov: 60 });
const S6a = (f: number) => dolly([1.4, 1.0, -1.4], [0.4, 0.8, 3.2], pushK(f, LF(5), 0.0012), { fov: 50 });
const S7a = (f: number) => dolly([-0.55, 1.45, GRAN_HOME[2] - 3.5], [-0.12, 1.5, GRAN_HOME[2]], pushK(f, LF(6), 0.0022, 0.006, 20), { fov: 42, roll: 0.03 });
const S8a = (f: number) => dolly([GEN_X - 0.6, 1.95, 4.6 - 2.7], [GEN_X, 2.02, 4.6], pushK(f, LF(7), 0.002, 0.009, 25), { fov: 36, roll: 0.04 });
const S9a = (f: number) => dolly([0.35, 0.42, -1.45], [0, 0.36, 0], pushK(f, LF(8), 0.0025), { fov: 38, roll: 0.02 });
const S10a = (f: number) => dolly([1.2, 1.3, -3.2], [0, 0.8, 2.0], pushK(f, LF(9), 0.0012), { fov: 56 });
const S11a = (f: number) => dolly([6, 8.5, -12.5], [0, 0.6, 5], pushK(f, LF(10), 0.0012), { fov: 44 });
const S12a = (f: number) => dolly([GEN_X + 0.6, 1.95, 4.6 - 2.7], [GEN_X, 2.0, 4.6], pushK(f, LF(11), 0.002, 0.008, 25), { fov: 36, roll: -0.04 });
const S13a = (f: number) => dolly([GEN_X + 0.9, 1.9, 4.6 - 2.9], [GEN_X - 0.15, 1.85, 4.6], pushK(f, LF(12), 0.0022), { fov: 38, roll: 0.03 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 60, cut: true, s: S1b }],
  2: [{ f: LF(1), s: S2a }],
  3: [{ f: LF(2), s: SW(LF(2)) }],
  4: [{ f: LF(3), s: SW(LF(3), 0.0012) }],
  5: [{ f: LF(4), s: SW(LF(4), 0.001) }],
  6: [{ f: LF(5), s: S6a }],
  7: [{ f: LF(6), s: S7a }],
  8: [{ f: LF(7), s: S8a }],
  9: [{ f: LF(8), s: S9a }],
  10: [{ f: LF(9), s: S10a }],
  11: [{ f: LF(10), s: S11a }],
  12: [{ f: LF(11), s: S12a }],
  13: [{ f: LF(12), s: S13a }],
  14: [{ f: LF(13), s: SW(LF(13)) }, { f: LF(14), dur: 20, s: SW(LF(14), 0.0015) }],
};
const steps = Array.from({ length: 8 }, (_, k) => [0.5 + k * 0.5, 0.3] as [number, number]);
const KICKS: [number, number][] = [...steps, [L(1) + 0.1, 0.6], [L(6) + 1.0, 0.5], [L(7) + 0.1, 0.8], [L(11) + 0.1, 0.7]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const pupEye = (): V3 => [0, D0 + 0.36, 0];
const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: () => [granPos(0)[0], 1.75, granPos(0)[2]] }, { f: 60, cInf: 0 },
  { f: LF(1), cInf: 12 }, { f: LF(2), cInf: 9, focus: () => [0, 0.4, 0.55] }, { f: LF(5), cInf: 7, focus: () => [0.6, 0.8, 3.0] },
  { f: LF(6), cInf: 14, focus: () => [GRAN_HOME[0], 1.3, GRAN_HOME[2]] }, { f: LF(7), cInf: 12 }, { f: LF(8), cInf: 15, focus: pupEye },
  { f: LF(9), cInf: 7, focus: () => [0, 0.6, 1.5] }, { f: LF(10), cInf: 0 }, { f: LF(11), cInf: 12 }, { f: LF(12), cInf: 12 },
  { f: LF(13), cInf: 9, focus: () => [0, 0.4, 0.55] },
];

// ---------------- props ----------------
const fxCookie = (p: Pen) => {
  p.ell(100, 100, 86, 86, "#d9a05a", 9);
  for (const [x, y] of [[70, 70], [125, 80], [95, 125], [140, 130], [60, 120]]) p.ell(x, y, 11, 9, "#5a3422", 0);
};
const fxSnowman = (p: Pen) => { p.ell(100, 150, 60, 50, "#ffffff", 8); p.ell(100, 70, 40, 38, "#ffffff", 8); p.dot(88, 64, 5); p.dot(112, 64, 5); p.poly([[100, 74], [128, 80], [100, 84]], "#ff8a2a", 3); };
const popS = (t: number, t0: number, d = 0.35) => { const u = clamp01((t - t0) / d); if (u <= 0) return 0; const x = u - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };

type FxSet = { snow: Flow; spark: Flow; rays: GodRays; tufts: Tufts; lights: Festoon[] };
const SETS: FxSet[] = [];
const build = (root: THREE.Group) => {
  const wood = lam("poleWood", () => ({ map: ctex("poleWoodT", 64, 256, (g) => {
    g.fillStyle = "#8a5a35"; g.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 256; y += 12) { g.fillStyle = `rgba(0,0,0,${0.08 + (y % 36) / 400})`; g.fillRect(0, y, 64, 3); }
  }) }));
  const add = (g: THREE.BufferGeometry) => { const m = new THREE.Mesh(g, wood); m.castShadow = true; m.receiveShadow = true; root.add(m); };
  for (const x of [-6.4, 6.4]) add(boxGeo(V3n(x - 0.08, D0, 7.45), V3n(x + 0.08, D0 + 3.85, 7.61), 1));
  const lights = [new Festoon(V3n(-6.4, 3.8, 7.5), V3n(6.4, 3.8, 7.5), 30, 0.7, 0.06)];
  for (const l of lights) root.add(l.group);
  const spots: [number, number, number][] = [];
  for (let k = 0; k < 30; k++) { const a = k * 2.39996, r = 1.8 + (k % 6) * 0.35; const x = Math.cos(a) * r * 1.3, z = 0.9 + Math.sin(a) * r * 0.8; if (Math.abs(x) > 1.35 || z < -0.6) spots.push([x, z, 0.16 + (k % 3) * 0.06]); }
  const tufts = new Tufts(8, spots, ["#7fb86a", "#6aa65a", "#9ccc7c", "#5a9a4e"]);
  root.add(tufts.group);
  const snow = new Flow({ seed: 6, n: 320, box: [-4.5, 4.5, 2.8, 4.4, -2.5, 7.5], life: 8, speed: 0.16, drift: [0.04, -0.42, 0], size: 0.05, color: "#ffffff", glow: 1.2 });
  const spark = new Flow({ seed: 12, n: 110, box: [-0.55, 0.1, 0.8, 1.2, 1.7, 1.95], life: 2.0, speed: 0.4, drift: [0, 0.3, -0.25], size: 0.04, color: "#ffe08a", glow: 2.6 });
  root.add(snow.pts, spark.pts);
  const rays = new GodRays(V3n(-3.5, 8.5, 16), V3n(0.2, 0.3, 1.0), { n: 6, width: 1.6, opacity: 0.2, spread: 0.7, color: "#ffd9a0" });
  root.add(rays.group);
  SETS.push({ snow, spark, rays, tufts, lights });
};
const pose = (id: number, t: number) => {
  const on = clamp01((t - (L(9) + 0.4)) / 0.5);
  const snowK = 0.35 + 0.85 * clamp01((t - L(9)) / 1.0);
  const sparkK = clamp01((t - (L(6) + 1.0)) / 0.3) * clamp01((L(8) + 1.0 - t) / 0.5);
  for (const s of SETS) {
    for (const l of s.lights) l.update(t, 0.22 + 0.9 * on);
    s.tufts.update(t);
    s.snow.update(t, id === 11 ? 0 : snowK);
    s.spark.update(t, sparkK);
    s.rays.update(t, id === 10 || id === 14 ? 1 : id === 11 ? 0.7 : 0);
  }
};

// ---------------- stage helpers ----------------
const bearAt = (cam: CamInfo, out: Stage, x: number, z: number, o: BearOpts, sc = BS, k = 1) => {
  out.places.push(custom(cam, "bear", o as Record<string, unknown>, x, D0, z, (p, light) => bear(p, o, light), sc));
  blob(out, x, D0, z, 1.35 * sc, k);
};
const pupAt = (cam: CamInfo, out: Stage, x: number, z: number, o: PupOpts, sc = 1) => {
  out.places.push(custom(cam, "pup", o as Record<string, unknown>, x, D0, z, (p, light) => puppy(p, o, light), PS * sc));
  blob(out, x, D0, z, 0.5 * sc);
};
const genMouth = (t: number, shout: boolean): BearOpts["mouth"] => { const a = talkAt(V, "general", t); return a < 0.18 ? (shout ? "O" : "closed") : shout ? "roar" : a < 0.55 ? "o" : "O"; };
const pupMouth = (t: number, rest: PupOpts["mouth"] = "smile"): PupOpts["mouth"] => { const a = talkAt(V, "puppy", t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const heart = (out: Stage, t: number, t0: number, x: number, y: number, z: number, w: number, life = 1.6) => {
  const u = (t - t0) / life;
  if (u < 0 || u > 1) return;
  const k = popS(t, t0, 0.25) * (1 - smooth((u - 0.75) / 0.25));
  out.fx.push({ key: "iconlike", cw: 300, ch: 300, draw: (p) => fxIcon(p, "like"), x: x + 0.05 * Math.sin(t * 5 + x), y: y + 0.5 * u, z, w: w * k, h: w * k });
};
const squad = (cam: CamInfo, t: number, out: Stage, o: (k: number) => PupOpts, hero: PupOpts) => {
  pupAt(cam, out, 0, 0, hero);
  SQUAD.forEach(([x, z], k) => {
    const sc = popS(t, POP_T(k));
    if (sc <= 0.01) return;
    pupAt(cam, out, x, z, { v: k + 1, blink: lidAt(t, 510 + k), wag: (t * 2.4 + k * 0.3) % 1, ...o(k) }, sc);
  });
};
const cub = (cam: CamInfo, t: number, out: Stage) =>
  bearAt(cam, out, CUB_HOME[0], CUB_HOME[2], { v: 3, fur: CUB_FUR, mode: "sit", expr: "happy", mouth: "smile", blink: lidAt(t, 777), tilt: 6 * Math.sin(t * 2.2) }, CS, 0.8);
const grandma = (cam: CamInfo, t: number, out: Stage, o: Partial<BearOpts> = {}, at?: [number, number]) => {
  const [x, , z] = at ? [at[0], 0, at[1]] : granPos(t);
  const walking = t < STOP || (t > GRAN_W0 && t < GRAN_W1);
  bearAt(cam, out, x, z, { v: 7, fur: GRAN_FUR, belly: GRAN_BELLY, mode: walking ? "march" : "stand", phase: q((t * 1.3) % 1, 60), expr: "happy", mouth: "smile", blink: lidAt(t, 888), ...o }, GRAN_S, 0.9);
  return [x, z];
};
const basket = (out: Stage, t: number, x: number, z: number) => {
  const k = popS(t, L(6) + 0.6, 0.3);
  if (k > 0.01) out.fx.push({ key: "basket", cw: 600, ch: 500, draw: fxBasket, x: x - 0.45, y: D0 + 1.05, z: z - 0.25, w: 0.5 * k, h: 0.4 * k });
};
const cookies = (out: Stage, t: number, x0: number, z0: number) => {
  for (let k = 0; k < 7; k++) {
    const t0 = L(6) + 1.1 + k * 0.18, u = (t - t0) / 0.9;
    if (u < 0) continue;
    const [tx, tz] = k === 0 ? [0, 0] : SQUAD[(k * 3) % SQUAD.length];
    const uu = Math.min(1, u), x = x0 - 0.45 + (tx - x0 + 0.45) * uu, z = z0 - 0.25 + (tz - z0 + 0.25) * uu, y = D0 + 1.1 + (0.45 - 1.1) * uu + 0.9 * Math.sin(Math.PI * uu);
    if (u > 3.5) continue;
    out.fx.push({ key: "cookie", cw: 200, ch: 200, draw: fxCookie, x, y, z: z - 0.08, w: 0.13, h: 0.13, rot: q(u * 5, 12) });
  }
};
const army = (cam: CamInfo, t: number, out: Stage, mode: BearOpts["mode"], expr: BearOpts["expr"], melt?: (i: number, r: number) => number) => {
  const z0 = front(t), ph = mode === "march" ? marchPh(t) : 0;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < FILES.length; c++) {
    const i = r * FILES.length + c;
    const x = FILES[c] + (hh(i) - 0.5) * 0.25, z = z0 + r * ROW_GAP + (hh(i, 2) - 0.5) * 0.25;
    if (cam.pos.distanceTo({ x, y: 1, z } as never) > 90 || z > 47) continue;
    const tm = melt ? melt(i, r) : Infinity;
    const melted = t >= tm;
    const o: BearOpts = melted
      ? { v: i, mode: "sit", expr: "happy", mouth: "smile", blink: lidAt(t, i), tilt: (hh(i, 4) - 0.5) * 12 }
      : { v: i, mode, phase: q(ph, 60), blink: lidAt(t, i), expr };
    bearAt(cam, out, x, z, o);
    if (melted && cam.pos.distanceTo({ x, y: 1, z } as never) < 20) heart(out, t, tm, x, D0 + 2.3, z - 0.2, 0.55, 1.4);
  }
};
const melt = (i: number, r: number) => L(9) + 0.3 + r * 0.15 + hh(i, 7) * 0.5;
const helpers = (cam: CamInfo, t: number, out: Stage) => {
  if (NUM.comments > 0 && t > L(4) + 0.6) {
    const k = popS(t, L(4) + 0.6, 0.4);
    out.places.push(custom(cam, "mech", { glow: 1 } as Record<string, unknown>, 1.7, D0, 1.2, (p, light) => mech(p, { glow: 1 }, light), MS * k));
  }
  if (NUM.shares > 0 && t > L(4) + 1.6 && t < L(4) + 4.5) {
    const u = (t - L(4) - 1.6) / 2.9;
    out.fx.push({ key: `jet${q(u % 0.2, 10)}`, cw: 600, ch: 300, draw: (p) => fxJet(p, 1), x: 4 - 8 * u, y: D0 + 2.6, z: 3.0, w: 1.2, h: 0.72 });
  }
};

const stage = (id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const gen = (o: BearOpts) => bearAt(cam, out, GEN_X, GEN_Z(t), { general: true, ...o }, GS);
  const restSquad = (o: (k: number) => PupOpts, hero: PupOpts) => { squad(cam, t, out, o, hero); cub(cam, t, out); };
  switch (id) {
    case 1: case 2: {
      army(cam, t, out, "march", "stern");
      grandma(cam, t, out, { expr: "neutral", mouth: "closed" });
      const sh = id === 2;
      gen(sh ? { mode: "shout", expr: "stern", mouth: genMouth(t, true), blink: lidAt(t, 999), arm: 0.55 }
        : { mode: "march", phase: q(marchPh(t), 60), expr: "stern", blink: lidAt(t, 999) });
      const fp = (t * 2) % 1;
      if (!sh && fp < 0.35) for (const x of [-4.8, -1.6, 1.6, 4.8]) {
        const u = q(fp / 0.35, 20);
        out.fx.push({ key: `puff${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x, y: D0 + 0.25, z: front(t) - 0.2, w: 1.0, h: 1.0, soft: true });
      }
      restSquad(() => ({ mode: "sit", mouth: "closed" }), { mode: "sit", mouth: "closed", blink: lidAt(t, 500) });
      break;
    }
    case 3: case 4: {
      restSquad((k) => ({ mode: "sit", mouth: k >= BASE.length ? "tongue" : "smile" }), { mode: "sit", mouth: pupMouth(t, "smile"), wag: (t * 2.5) % 1, blink: lidAt(t, 500) });
      if (id === 3) for (let k = 0; k < Math.min(4, Math.max(1, NUM.likes)); k++) heart(out, t, L(2) + 1.3 + k * 0.3, -0.5 + k * 0.35, D0 + 0.9, 0.3, 0.22, 1.4);
      if (id === 4) EXTRA.forEach(([x, z], k) => heart(out, t, POP_T(k + BASE.length) + 0.2, x, D0 + 0.8, z - 0.05, 0.18));
      army(cam, t, out, "stand", "stern"); grandma(cam, t, out, { expr: "neutral", mouth: "closed" });
      gen({ mode: "stand", expr: "stern", blink: lidAt(t, 999) });
      break;
    }
    case 5: {
      const sad = NUM.comments === 0 && NUM.shares === 0 && t > L(4) + 0.9;
      restSquad((k) => ({ mode: "sit", mouth: sad ? "closed" : "smile", tilt: sad ? (k % 2 ? 6 : -6) : 0 }), { mode: "sit", mouth: sad ? "closed" : "smile", tilt: sad ? 7 : 0, blink: lidAt(t, 500) });
      const ic = (kind: "comment" | "share", t0: number, x: number, got: boolean) => {
        const k = popS(t, t0);
        if (k <= 0.01) return;
        out.fx.push({ key: `icon${kind}`, cw: 300, ch: 300, draw: (p) => fxIcon(p, kind), x, y: D0 + 0.85, z: 0.3, w: 0.26 * k, h: 0.26 * k });
        const kx = popS(t, t0 + 0.7, 0.25);
        if (!got && kx > 0.01) out.fx.push({ key: "xstamp", cw: 200, ch: 200, draw: fxX, x, y: D0 + 0.85, z: 0.27, w: 0.3 * kx, h: 0.3 * kx });
      };
      ic("comment", L(4) + 0.3, 0.38, NUM.comments > 0);
      ic("share", L(4) + 1.7, -0.18, NUM.shares > 0);
      helpers(cam, t, out);
      army(cam, t, out, "stand", "stern"); grandma(cam, t, out, { expr: "neutral", mouth: "closed" });
      break;
    }
    case 6: {
      army(cam, t, out, "stand", "stern");
      grandma(cam, t, out);
      gen({ mode: "stand", expr: "stern", blink: lidAt(t, 999), arm: 0.55 });
      restSquad(() => ({ mode: "sit", mouth: "o" }), { mode: "sit", mouth: "o", tilt: 8, blink: lidAt(t, 500) });
      break;
    }
    case 7: case 9: {
      const [gx, gz] = grandma(cam, t, out, { arm: id === 7 ? 0.5 : 0.4, mouth: "smile" });
      basket(out, t, gx, gz); cookies(out, t, gx, gz);
      if (id === 9) {
        pupAt(cam, out, 0, 0, { mode: "paw", mouth: pupMouth(t, "tongue"), wag: (t * 3) % 1, blink: lidAt(t, 500) });
        BASE.slice(0, 2).forEach(([x, z], k) => pupAt(cam, out, x, z, { mode: "sit", v: k + 1, mouth: "tongue", wag: (t * 3) % 1, blink: lidAt(t, 510 + k) }));
        heart(out, t, L(8) + 0.5, 0.05, D0 + 0.75, -0.05, 0.16, 1.4);
      } else restSquad((k) => ({ mode: k % 2 ? "paw" : "sit", mouth: "tongue" }), { mode: "sit", mouth: "tongue", blink: lidAt(t, 500) });
      army(cam, t, out, "stand", "stern");
      break;
    }
    case 8: case 12: {
      army(cam, t, out, "stand", id === 12 ? "happy" : "shock", id === 12 ? () => 0 : undefined);
      gen({ mode: "shout", expr: "shock", mouth: genMouth(t, true), blink: 0, arm: id === 12 ? 0.55 : 0 });
      break;
    }
    case 10: case 11: case 14: {
      const k10 = id === 10;
      army(cam, t, out, "stand", "happy", melt);
      const [gx, gz] = grandma(cam, t, out, { mode: "sit", expr: "happy", mouth: "smile" }, [1.55, 2.2]);
      out.fx.push({ key: "blanket", cw: 512, ch: 512, draw: (p) => fxBlanket(p, "#c8323a"), x: 0.05, y: D0 + 0.012, z: 0.9, w: 2.6, h: 2.0, flat: true });
      out.fx.push({ key: "basket", cw: 600, ch: 500, draw: fxBasket, x: gx - 0.55, y: D0 + 0.2, z: gz - 0.35, w: 0.45, h: 0.36 });
      const snowman = popS(t, L(9) + 1.6, 0.4);
      if (snowman > 0.01) out.fx.push({ key: "snowman", cw: 200, ch: 220, draw: fxSnowman, x: 1.8, y: D0 + 0.42 * snowman, z: 1.4, w: 0.75 * snowman, h: 0.82 * snowman });
      const waving = id === 14 && t > L(14);
      restSquad((k) => ({ mode: waving && k % 2 === 0 ? "paw" : "sit", mouth: "tongue", tilt: (k % 3 - 1) * 5 }),
        { mode: waving ? "paw" : "sit", mouth: id === 14 ? pupMouth(t) : "tongue", wag: (t * 2.6) % 1, blink: lidAt(t, 500) });
      bearAt(cam, out, GEN_X + 0.4, 4.4, { general: true, mode: "stand", expr: "sheepish", blink: lidAt(t, 999) }, GS * 0.92, 0.8);
      if (k10) for (let k = 0; k < 6; k++) heart(out, t, L(9) + 0.6 + k * 0.4, (hh(k, 3) - 0.5) * 2.2, D0 + 0.9, 0.2 + hh(k, 4), 0.22);
      if (id === 14) {
        const ic = (kind: "like" | "comment" | "share", t0: number, x: number, y: number) => {
          const k = popS(t, t0);
          if (k > 0.01) out.fx.push({ key: `icon${kind}`, cw: 300, ch: 300, draw: (p) => fxIcon(p, kind), x, y: y + 0.04 * Math.sin(t * 4 + x), z: 1.2, w: 0.3 * k, h: 0.3 * k });
        };
        ic("like", L(13) + 0.05, 0.62, D0 + 1.1); ic("comment", L(13) + 1.2, 0.1, D0 + 1.2); ic("share", L(13) + 2.3, -0.42, D0 + 1.1);
      }
      helpers(cam, t, out);
      break;
    }
    case 13: {
      army(cam, t, out, "stand", "happy", () => 0);
      gen({ mode: "stand", expr: "stern", mouth: genMouth(t, false) === "closed" ? "smile" : genMouth(t, false), blink: lidAt(t, 999), look: t > L(12) + 1.6 ? -1 : 0, arm: 0.55 });
      out.fx.push({ key: "plan", cw: 500, ch: 400, draw: fxPlan, x: GEN_X - 0.4, y: D0 + 1.75, z: 4.25, w: 0.62, h: 0.5, rot: -0.12 });
      break;
    }
  }
  return out;
};

const houses: Film["houses"] = [];
for (let k = 0; k < 6; k++) houses.push([-20 + k * 8, 52, Math.PI, 7, 8, [7, 8.4, 9.8][k % 3], k]);
for (let k = 0; k < 6; k++) houses.push([-20 + k * 8, -26, 0, 7, 8, [8.4, 7, 9.8][k % 3], k + 3]);
for (const s of [-1, 1]) for (let k = 0; k < 7; k++) houses.push([s * 24, -16 + k * 9, s > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, [7, 9.8, 8.4][k % 3], k + (s > 0 ? 2 : 5)]);
const trees: Film["trees"] = [];
for (let k = 0; k < 10; k++) trees.push([["tree_oak", "tree_fat", "tree-high-round", "tree_cone"][k % 4], (k % 2 ? 1 : -1) * (17 + hh(k) * 3), -12 + k * 5.5, 6 + hh(k, 2) * 3]);
for (let k = 0; k < 6; k++) trees.push(["plant_bushLarge", -15 + k * 6, 45 + hh(k, 3) * 2, 1.6]);

export const BEARS5: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), pose, houses, trees,
  plaza: [-17, 17, -18, 46],
};
export const BEARS5_FRAMES = TOTAL;
