// "How the Puppy Won" (the Part 1 ending): 200 views become 200 bricks, the castle fires honey,
// the stuck bears go home, the General plots revenge. Puppy at the origin, army on +z, castle round the origin.
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, glide, hh, q, smooth, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, custom, blob, lidAt } from "../cast";
import { bear, puppy, fxHoney, fxSplat, fxPlan, BearOpts, PupOpts } from "../critters";
import { fxPuff } from "../toon";
import { boxGeo, V, lam } from "../build";
import { stoneHD, ctex } from "../paint";
import VO from "./data/castle.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const BS = 1.15, GS = 1.45, PS = 0.34;
const FCX = -70; // the forest clearing where the bears plot

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 132, light: "day" },
  { id: 2, a: 132, b: 246, light: "day" },
  { id: 3, a: 246, b: 375, light: "day" },
  { id: 4, a: 375, b: 423, light: "day" },
  { id: 5, a: 423, b: 468, light: "day" },
  { id: 6, a: 468, b: 507, light: "day" },
  { id: 7, a: 507, b: 614, light: "day" },
  { id: 8, a: 614, b: 660, light: "day" },
  { id: 9, a: 660, b: 747, light: "day" },
  { id: 10, a: 747, b: 801, light: "golden", sunAz: 150, sunEl: 30 },
  { id: 11, a: 801, b: 915, light: "golden", sunEl: 8 },
  { id: 12, a: 915, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },
];
const XFADE: Record<number, number> = { 10: 10, 12: 8 };

// ---------------- castle ----------------
const LV = 0.3, WALL_L = 10, TOW_L = 15, T_BUILD = 8.4, DT = 0.2;
const levelT = (L: number) => T_BUILD + L * DT;
const T_TOP = levelT(TOW_L) + 0.15; // merlons + roofs
const WALL_TOP = WALL_L * LV, PUP_WALL: V3 = [0, D0 + WALL_TOP, 3.95];
type Piece = { m: THREE.Object3D; t: number };
const pieces: Piece[] = [];
const build = (root: THREE.Group) => {
  const brick = lam("castleBrick", () => ({ map: stoneHD("castleBrick", ["#e8cf9e", "#dfc28c", "#efd9ae", "#d6b67c"], "#a8895a") }));
  const roof = lam("castleRoof", () => ({ color: "#c0453a" }));
  const add = (g: THREE.BufferGeometry, mat: THREE.Material, t: number) => {
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.visible = false;
    root.add(m); pieces.push({ m, t });
  };
  const box = (x0: number, x1: number, z0: number, z1: number, L: number, t: number) =>
    add(boxGeo(V(x0, D0 + L * LV, z0), V(x1, D0 + (L + 1) * LV, z1), 1), brick, t);
  for (let L = 0; L < WALL_L; L++) {
    const t = levelT(L);
    if (L < 6) { box(-3.2, -0.8, 3.7, 4.3, L, t); box(0.8, 3.2, 3.7, 4.3, L, t); } else box(-3.2, 3.2, 3.7, 4.3, L, t); // front with gate
    box(-3.2, 3.2, -3.3, -2.7, L, t); // back
    box(-4.3, -3.7, -2.2, 3.2, L, t); box(3.7, 4.3, -2.2, 3.2, L, t); // sides
  }
  for (const [cx, cz] of [[-4, 4], [4, 4], [-4, -3], [4, -3]]) {
    for (let L = 0; L < TOW_L; L++) box(cx - 0.85, cx + 0.85, cz - 0.85, cz + 0.85, L, levelT(L));
    const c = new THREE.ConeGeometry(1.35, 1.9, 4); c.rotateY(Math.PI / 4); c.translate(cx, D0 + TOW_L * LV + 0.95, cz);
    add(c, roof, T_TOP + 0.1);
  }
  // merlons along the wall tops, a gap in the middle of the front wall for the puppy
  const mer = (x0: number, x1: number, z0: number, z1: number) => add(boxGeo(V(x0, D0 + WALL_TOP, z0), V(x1, D0 + WALL_TOP + 0.45, z1), 1), brick, T_TOP);
  for (const x of [-2.4, -1.6, -0.8, 0.8, 1.6, 2.4]) { mer(x - 0.2, x + 0.2, 4.08, 4.3); mer(x - 0.2, x + 0.2, -3.3, -3.08); }
  for (const z of [-1.4, -0.4, 0.6, 1.6, 2.6]) { mer(-4.3, -4.08, z - 0.2, z + 0.2); mer(4.08, 4.3, z - 0.2, z + 0.2); }
  // the gate
  const gate = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), new THREE.MeshLambertMaterial({ map: ctex("castleGate", 160, 180, (g) => {
    g.fillStyle = "#6b4426"; g.fillRect(0, 0, 160, 180);
    g.fillStyle = "#4a2e18"; for (let x = 0; x < 160; x += 32) g.fillRect(x, 0, 5, 180);
    g.fillStyle = "#3a3340"; for (const y of [30, 150]) g.fillRect(0, y, 160, 12);
    g.beginPath(); g.arc(130, 95, 8, 0, 7); g.fillStyle = "#e8c45a"; g.fill();
  }) }));
  gate.position.set(0, D0 + 0.9, 4.22); gate.receiveShadow = true; gate.visible = false;
  root.add(gate); pieces.push({ m: gate, t: levelT(6) });
};
const pose = (_id: number, t: number) => { for (const p of pieces) p.m.visible = t >= p.t; };

// ---------------- army + honey ----------------
const FILES = Array.from({ length: 10 }, (_, i) => -7.2 + i * 1.6);
const ROW_GAP = 1.75;
const front = (t: number) => {
  if (t < 14.2) return 16;
  if (t < 16.3) return 16 - 7.5 * smooth((t - 14.2) / 2.1);
  if (t < 22.0) return 8.5;
  return 8.5 + 6 * smooth((t - 22.0) / 2.9);
};
const GEN_Z = (t: number) => front(t) - 2.6;
const marchPh = (t: number) => ((t % 1) + 1) % 1;
const JARS: { t: number; side: number; x: number; z: number }[] = Array.from({ length: 11 }, (_, k) => ({
  t: 16.45 + k * 0.16, side: k % 2 ? 1 : -1, x: k === 0 ? 0 : -6.4 + 12.8 * hh(k, 7), z: k === 0 ? 5.9 : 8.6 + 4.5 * hh(k, 8),
}));
const FLY = 0.7;
const STUCK_T = 17.1;

// ---------------- cameras ----------------
const pupGround = (): V3 => [0, D0 + 0.36, 0];
const pupWall = (): V3 => [0, PUP_WALL[1] + 0.36, PUP_WALL[2]];
const S1 = (f: number) => dolly([0.8, 1.2, -4], [0, 0.8, 10], pushK(f, 0, 0.0018), { fov: 44 });
const S2 = (f: number) => dolly([0.42, 0.42, -1.5], [0, 0.36, 0], pushK(f, 132, 0.0022), { fov: 38 });
const S3 = (f: number) => {
  const u = glide((f - 246) / 129), a = 0.65 - 1.1 * u, R = 15 - 3 * u, h = 3.5 + 4.5 * u;
  return { pos: [R * Math.sin(a), h, 0.5 + R * Math.cos(a)] as V3, look: [0, 1.6, 0.5] as V3, fov: 44 };
};
const S4 = (f: number) => dolly([0.6, 1.95, GEN_Z(T(f)) - 2.7], [0, 2.02, GEN_Z(T(f))], pushK(f, 375, 0.002, 0.006, 25), { fov: 36, roll: -0.03 });
const S5 = (f: number) => ({ pos: [1.6, 3.55, 4.7] as V3, look: [0, 1.0, front(T(f)) + 3] as V3, fov: 44 });
const S6 = (f: number) => dolly([0.45, 3.45, 5.4], pupWall(), pushK(f, 468, 0.002, 0.006, 20), { fov: 38 });
const S7a = (f: number) => dolly([-4, 9, -7], [0, 0.6, 10], pushK(f, 507, 0.0012), { fov: 46 });
const S7b = (f: number) => dolly([2.8, 1.7, 5.2], [0, 1.2, 9.5], pushK(f, 558, 0.0018), { fov: 42 });
const S8 = (f: number) => dolly([2.3, 1.95, 4.9], [0, 2.0, 5.9], pushK(f, 614, 0.002, 0.006, 25), { fov: 36 });
const S9 = (f: number) => dolly([3, 3.2, 32], [0, 1.2, 12], pushK(f, 660, 0.0012), { fov: 40 });
const S10 = (f: number) => dolly([1.0, 3.7, 6.6], [0, 3.3, 3.95], pushK(f, 747, 0.0018), { fov: 40 });
const S11a = (f: number) => dolly([FCX + 1.6, 1.8, -5.8], [FCX, 1.3, 0.6], pushK(f, 801, 0.0018), { fov: 40 });
const S11b = (f: number) => dolly([FCX + 0.6, 1.95, -2.7], [FCX, 2.02, 0], pushK(f, 858, 0.002, 0.006, 25), { fov: 36, roll: 0.03 });
const S12a = (f: number) => dolly([1.0, 3.7, 6.6], [0, 3.3, 3.95], pushK(f, 915, 0.0015), { fov: 40 });
const S12b = (f: number) => dolly([9, 9.5, 24], [0, 2.2, 2], pushK(f, 945, 0.001), { fov: 44 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }], 2: [{ f: 132, s: S2 }], 3: [{ f: 246, s: S3 }], 4: [{ f: 375, s: S4 }], 5: [{ f: 423, s: S5 }],
  6: [{ f: 468, s: S6 }], 7: [{ f: 507, s: S7a }, { f: 558, cut: true, s: S7b }], 8: [{ f: 614, s: S8 }], 9: [{ f: 660, s: S9 }],
  10: [{ f: 747, s: S10 }], 11: [{ f: 801, s: S11a }, { f: 858, cut: true, s: S11b }], 12: [{ f: 915, s: S12a }, { f: 945, dur: 90, s: S12b }],
};
const KICKS: [number, number][] = [[levelT(TOW_L), 0.4], [14.25, 0.5], [16.3, 0.7], ...JARS.map((j) => [j.t + FLY, 0.25] as [number, number])];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 132, cInf: 15, focus: pupGround }, { f: 246, cInf: 0 }, { f: 375, cInf: 14 }, { f: 423, cInf: 6 },
  { f: 468, cInf: 15, focus: pupWall }, { f: 507, cInf: 0 }, { f: 558, cInf: 8 }, { f: 614, cInf: 14 }, { f: 660, cInf: 0 },
  { f: 747, cInf: 12, focus: pupWall }, { f: 801, cInf: 8 }, { f: 858, cInf: 14 }, { f: 915, cInf: 12, focus: pupWall }, { f: 945, dur: 90, cInf: 0 },
];

// ---------------- stage ----------------
const bearAt = (cam: CamInfo, out: Stage, i: number, x: number, z: number, o: BearOpts, sc = BS) => {
  out.places.push(custom(cam, "bear", o as Record<string, unknown>, x, D0, z, (p, light) => bear(p, o, light), sc));
  blob(out, x, D0, z, 1.35 * sc);
};
const pupAt = (cam: CamInfo, out: Stage, p: V3, o: PupOpts) => {
  out.places.push(custom(cam, "pup", o as Record<string, unknown>, p[0], p[1], p[2], (pp, light) => puppy(pp, o, light), PS));
  blob(out, p[0], p[1], p[2], 0.5);
};
const talk = (who: string, t: number, rest: string, a1 = "o", a2 = "O") => { const a = talkAt(VV, who, t); return a < 0.18 ? rest : a < 0.55 ? a1 : a2; };
const army = (cam: CamInfo, t: number, out: Stage, mode: BearOpts["mode"], rows: number, exprOf: (i: number, r: number) => Pick<BearOpts, "expr" | "look" | "mouth">) => {
  const z0 = front(t), ph = mode === "march" ? marchPh(t) : mode === "run" ? (t * 1.6) % 1 : 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < FILES.length; c++) {
    const i = r * FILES.length + c, x = FILES[c] + (hh(i) - 0.5) * 0.25, z = z0 + r * ROW_GAP + (hh(i, 2) - 0.5) * 0.25;
    if (z > 47) continue;
    bearAt(cam, out, i, x, z, { v: i, mode, phase: mode === "run" ? q((ph + hh(i, 3) * 0.3) % 1, 24) : q(ph, 60), blink: lidAt(t, i), ...exprOf(i, r) });
  }
};
const honey = (out: Stage, t: number) => {
  for (const [k, j] of JARS.entries()) {
    const u = (t - j.t) / FLY;
    if (u < 0) continue;
    if (u < 1) {
      const x0 = j.side * 4, y0 = 3.6, z0 = 4.9;
      const x = x0 + (j.x - x0) * u, z = z0 + (j.z - z0) * u, y = y0 + (D0 + 0.3 - y0) * u + 4 * u * (1 - u);
      out.fx.push({ key: "honeyjar", cw: 400, ch: 400, draw: fxHoney, x, y, z, w: 0.6, h: 0.6, rot: q(u * 9, 4) });
    } else {
      const s = (k === 0 ? 2.6 : 2.1) * Math.min(1, 0.4 + 0.6 * (u - 1) * 4);
      out.fx.push({ key: `splat${k % 4}`, cw: 512, ch: 512, draw: (p) => fxSplat(p, k % 4), x: j.x, y: D0 + 0.03 + k * 0.001, z: j.z, w: s, h: s * 0.8, flat: true, rot: hh(k, 3) * 6 });
    }
  }
};
const stage = (id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const onWall = t >= 11.0;
  const pupO = (rest: PupOpts["mouth"], mode: PupOpts["mode"] = "sit"): PupOpts =>
    ({ mode, mouth: talk("puppy", t, rest ?? "smile") as PupOpts["mouth"], wag: (t * 2.4) % 1, blink: lidAt(t, 500) });
  if (id <= 9 || id === 10 || id === 12) {
    if (onWall) pupAt(cam, out, PUP_WALL, pupO(t > 24.8 ? "tongue" : "smile", t > 15.5 && t < 16.6 ? "paw" : t > 31 ? "paw" : "sit"));
    else pupAt(cam, out, [0, D0, 0], pupO(t < 7 ? "smile" : "smile", t > 8.3 ? "paw" : "sit"));
  }
  const gz = GEN_Z(t);
  switch (id) {
    case 1: case 2: case 3:
      army(cam, t, out, "stand", 12, (i) => ({ expr: id === 3 && t > 10 ? (i % 3 ? "shock" : "confused") : i % 5 === 2 ? "confused" : "stern" }));
      bearAt(cam, out, 999, 0, gz, { general: true, mode: "stand", expr: id === 3 && t > 10 ? "shock" : "stern", blink: lidAt(t, 999) }, GS);
      if (id === 3) for (let L = 0; L < TOW_L; L++) {
        const u = (t - levelT(L)) / 0.35;
        if (u < 0 || u > 1) continue;
        const uq = q(u, 20);
        for (const [x, z] of [[-4, 4], [4, 4], [-4, -3], [4, -3]]) out.fx.push({ key: `puff${uq}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, uq), x, y: D0 + (L + 1) * LV, z, w: 1.4, h: 1.4, soft: true });
      }
      break;
    case 4:
      army(cam, t, out, "stand", 12, () => ({ expr: "stern" }));
      bearAt(cam, out, 999, 0, gz, { general: true, mode: t > 13.3 ? "shout" : "stand", expr: "stern", mouth: talk("general", t, "closed", "o", t > 13.3 ? "roar" : "O") as BearOpts["mouth"], blink: lidAt(t, 999) }, GS);
      break;
    case 5: case 6: case 7: case 8: case 9: {
      const charging = t >= 14.2 && t < 16.3, home = t >= 22.0;
      const stuck = t >= STUCK_T && !home;
      honey(out, t);
      army(cam, t, out, home ? "march" : charging ? "run" : "stand", home ? 8 : 12, (i, r) => ({
        expr: home ? "sheepish" : stuck ? (r < 6 ? (t < 19.3 ? "shock" : "sheepish") : "confused") : "stern",
        mouth: charging ? "roar" : undefined,
      }));
      if (!home || t < 23.5) bearAt(cam, out, 999, 0, gz, {
        general: true, mode: home ? "march" : charging ? "run" : "stand", phase: home ? q(marchPh(t), 60) : charging ? q((t * 1.6) % 1, 24) : 0,
        expr: home ? "sheepish" : stuck ? "shock" : "stern", mouth: talk("general", t, stuck ? "O" : "closed") as BearOpts["mouth"], blink: lidAt(t, 999),
      }, GS);
      break;
    }
    case 10: case 12:
      honey(out, t);
      break;
    case 11: {
      // the forest clearing: the General in front, a ring of grumpy bears, the plan on a stump
      bearAt(cam, out, 999, FCX, 0, { general: true, mode: "stand", expr: "stern", mouth: talk("general", t, "closed") as BearOpts["mouth"], blink: lidAt(t, 999), arm: t > 28.8 && t < 30.2 ? 0.4 : 0 }, GS);
      for (let k = 0; k < 8; k++) {
        const a = -0.2 + (k / 7) * (Math.PI + 0.4), x = FCX + Math.cos(a) * 3.0, z = 2.0 + Math.sin(a) * 1.6;
        bearAt(cam, out, k, x, z, { v: k, mode: "stand", expr: k % 3 ? "stern" : "confused", blink: lidAt(t, k), look: k < 4 ? 1 : -1 });
      }
      out.fx.push({ key: "plan", cw: 500, ch: 400, draw: fxPlan, x: FCX + 1.2, y: D0 + 0.75, z: 0.8, w: 0.9, h: 0.72 });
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
// the forest: rings of trees round the clearing, the camera side (-z) left open
for (let k = 0; k < 34; k++) {
  const a = (k / 34) * Math.PI * 2, r = 6.5 + 9 * hh(k, 11);
  const x = FCX + Math.cos(a) * r, z = Math.sin(a) * r;
  if (z < -3 && Math.abs(x - FCX) < 5) continue;
  trees.push([["tree_cone", "tree_oak", "tree-high-round", "tree_fat"][k % 4], x, z, 6 + 4 * hh(k, 12)]);
}

export const CASTLE: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), pose, houses, trees,
  plaza: [-17, 17, -18, 46],
};
export const CASTLE_FRAMES = TOTAL;
