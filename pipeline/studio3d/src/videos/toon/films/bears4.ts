// "The Champion" (Part 4): the bears bring a secret weapon, a tiny cub with the best puppy eyes.
// Part 3's real engagement: 2 likes = 2 more puppies (8 total), 0 comments = no mech, 0 shares = no jet.
// The puppies win by inviting the cub to play. Times are seconds of voice (data/bears4.json).
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, hh, q, smooth, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, custom, blob, lidAt } from "../cast";
import { bear, puppy, fxIcon, fxX, fxPlan, BearOpts, PupOpts } from "../critters";
import { fxPuff } from "../toon";
import VO from "./data/bears4.json";

const V: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const L = (i: number) => VO.lines[i].start;
const LF = (i: number) => Math.round(L(i) * FPS);
const BS = 1.15, GS = 1.45, PS = 0.34, CS = 0.42;

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: LF(1), light: "day" },          // bears are back, secret weapon
  { id: 2, a: LF(1), b: LF(2), light: "day" },      // general: bring out our champion
  { id: 3, a: LF(2), b: LF(3), light: "day" },      // six puppies; two more likes
  { id: 4, a: LF(3), b: LF(4), light: "day" },      // two more puppies, eight
  { id: 5, a: LF(4), b: LF(5), light: "day" },      // no mech, no jet
  { id: 6, a: LF(5), b: LF(7), light: "day" },      // the cub steps out, puppy eyes
  { id: 7, a: LF(7), b: LF(8), light: "day" },      // general: use the puppy eyes
  { id: 8, a: LF(8), b: LF(9), light: "day" },      // puppy: wow he's good
  { id: 9, a: LF(9), b: LF(10), light: "day" },     // one thing the bears didn't have
  { id: 10, a: LF(10), b: LF(11), light: "day" },   // wanna play with us?
  { id: 11, a: LF(11), b: LF(12), light: "day" },   // cub runs to the puppies
  { id: 12, a: LF(12), b: LF(13), light: "day" },   // general: whose side are you on
  { id: 13, a: LF(13), b: LF(14), light: "golden", sunAz: 150, sunEl: 30 }, // happy, crane out
  { id: 14, a: LF(14), b: LF(15), light: "golden", sunAz: 150, sunEl: 22 }, // grandma bear plan
  { id: 15, a: LF(15), b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },  // CTA
];
const XFADE: Record<number, number> = { 13: 10 };

// ---------------- army ----------------
const FILES = Array.from({ length: 10 }, (_, i) => -7.2 + i * 1.6);
const ROWS = 14, ROW_GAP = 1.75;
const STOP = L(2) - 0.4;
const front = (t: number) => (t < STOP ? 6 + 20 * (1 - smooth(t / STOP)) : 6);
const GEN_Z = (t: number) => (t < STOP ? front(t) - 2.4 : 3.8);
const marchPh = (t: number) => ((t % 1) + 1) % 1;

// ---------------- the puppy squad (hero at the origin + 7 like-puppies) ----------------
const SQUAD: [number, number][] = [[0.3, 0.12], [-0.3, 0.12], [0.6, 0.28], [-0.6, 0.28], [0.88, 0.5], [0.42, 0.72], [-0.42, 0.72]];
const POP = [-9, -9, -9, -9, -9, 8.6, 8.85]; // first five were there from part 3; two new on "two more puppies"
const CUB_Z = 2.3;
const CUB_FUR = "#d9a35f"; // honey-gold, so the cub stands out from the brown army           // where the cub stops, facing the puppies
const CUB_HOME: V3 = [0, D0, 1.05]; // where he sits after joining the puppies

// ---------------- cameras ----------------
const F = (f: number) => front(T(f));
const S1a = (f: number) => { const z = F(f); return dolly([7, 10, z - 17], [0, 0.5, z + 8], pushK(f, 0, 0.0018), { fov: 44 }); };
const S1b = (f: number) => { const z = F(f); return dolly([2.2, 0.5, z - 5.2], [0, 1.0, z + 1.0], pushK(f, 52, 0.002), { fov: 40, roll: 0.04 }); };
const S2a = (f: number) => { const z = GEN_Z(T(f)); return dolly([0.6, 1.95, z - 2.7], [0, 2.02, z], pushK(f, LF(1), 0.002, 0.007, 25), { fov: 36, roll: -0.04 }); };
const SW = (f0: number, k = 0.0008) => (f: number) => dolly([0.1, 1.05, -2.6], [0.1, 0.4, 0.45], pushK(f, f0, k), { fov: 60 });
const S5a = (f: number) => dolly([0.38, 0.4, -1.45], [0, 0.36, 0], pushK(f, LF(4), 0.0025), { fov: 38 });
const S6a = (f: number) => dolly([1.2, 0.9, -1.2], [0, 0.6, 3.6], pushK(f, LF(5), 0.0015), { fov: 46 });
const S6b = (f: number) => dolly([0.25, 0.55, CUB_Z - 1.55], [0, 0.6, CUB_Z], pushK(f, LF(6), 0.003), { fov: 36, roll: 0.03 });
const S7a = (f: number) => dolly([0.6, 1.95, 3.8 - 2.7], [0, 2.02, 3.8], pushK(f, LF(7), 0.002, 0.008, 25), { fov: 36, roll: 0.04 });
const S8a = (f: number) => dolly([0.35, 0.42, -1.45], [0, 0.36, 0], pushK(f, LF(8), 0.0025), { fov: 38, roll: 0.02 });
const S10a = (f: number) => dolly([-0.3, 0.38, -1.5], [0, 0.38, 0], pushK(f, LF(10), 0.0025), { fov: 38, roll: -0.02 });
const S11a = (f: number) => dolly([1.4, 0.7, -2.6], [-0.2, 0.55, 1.3], pushK(f, LF(11), 0.001), { fov: 50 });
const S12a = (f: number) => dolly([-0.6, 1.95, 3.8 - 2.7], [0, 2.02, 3.8], pushK(f, LF(12), 0.002, 0.008, 25), { fov: 36, roll: -0.04 });
const S13a = (f: number) => dolly([0.7, 0.62, -1.9], [0, 0.45, 0.8], pushK(f, LF(13), 0.0015), { fov: 44 });
const S13b = (f: number) => dolly([6, 8.5, -12.5], [0, 0.6, 6], pushK(f, LF(13) + 70, 0.0012), { fov: 44 });
const S14a = (f: number) => dolly([0.9, 1.9, 3.8 - 2.9], [-0.15, 1.85, 3.8], pushK(f, LF(14), 0.0022), { fov: 38, roll: 0.03 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 52, cut: true, s: S1b }],
  2: [{ f: LF(1), s: S2a }],
  3: [{ f: LF(2), s: SW(LF(2)) }],
  4: [{ f: LF(3), s: SW(LF(3), 0.0012) }],
  5: [{ f: LF(4), s: SW(LF(4), 0.001) }],
  6: [{ f: LF(5), s: S6a }, { f: LF(6), cut: true, s: S6b }],
  7: [{ f: LF(7), s: S7a }],
  8: [{ f: LF(8), s: S8a }],
  9: [{ f: LF(9), s: SW(LF(9), 0.0012) }],
  10: [{ f: LF(10), s: S10a }],
  11: [{ f: LF(11), s: S11a }],
  12: [{ f: LF(12), s: S12a }],
  13: [{ f: LF(13), s: S13a }, { f: LF(13) + 15, dur: 70, s: S13b }],
  14: [{ f: LF(14), s: S14a }],
  15: [{ f: LF(15), s: SW(LF(15)) }, { f: LF(16), dur: 20, s: SW(LF(16), 0.0015) }],
};
const steps = Array.from({ length: 8 }, (_, k) => [0.5 + k * 0.5, 0.3] as [number, number]);
const KICKS: [number, number][] = [...steps, [L(1) + 0.1, 0.6], [L(12) + 0.2, 0.9]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));

const pupEye = (): V3 => [0, D0 + 0.36, 0];
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 52, cInf: 12 },
  { f: LF(1), cInf: 12 },
  { f: LF(2), cInf: 9, focus: () => [0, 0.4, 0.45] },
  { f: LF(4), cInf: 15, focus: pupEye },
  { f: LF(5), cInf: 8, focus: () => [0, 0.6, 3.2] },
  { f: LF(6), cInf: 15, focus: () => [0, 0.6, CUB_Z] },
  { f: LF(7), cInf: 12 },
  { f: LF(8), cInf: 15, focus: pupEye },
  { f: LF(9), cInf: 9, focus: () => [0, 0.4, 0.45] },
  { f: LF(10), cInf: 15, focus: pupEye },
  { f: LF(11), cInf: 9, focus: () => [0, 0.5, 1.0] },
  { f: LF(12), cInf: 12 },
  { f: LF(13), cInf: 12, focus: () => [0, 0.4, 0.6] }, { f: LF(13) + 15, dur: 70, cInf: 0 },
  { f: LF(14), cInf: 12 },
  { f: LF(15), cInf: 9, focus: () => [0, 0.4, 0.45] },
];

// ---------------- stage helpers ----------------
const bearAt = (cam: CamInfo, out: Stage, x: number, z: number, o: BearOpts, sc = BS, k = 1) => {
  out.places.push(custom(cam, "bear", o as Record<string, unknown>, x, D0, z, (p, light) => bear(p, o, light), sc));
  blob(out, x, D0, z, 1.35 * sc, k);
};
const pupAt = (cam: CamInfo, out: Stage, x: number, z: number, o: PupOpts, sc = 1) => {
  out.places.push(custom(cam, "pup", o as Record<string, unknown>, x, D0, z, (p, light) => puppy(p, o, light), PS * sc));
  blob(out, x, D0, z, 0.5 * sc);
};
const genMouth = (t: number, shout: boolean): BearOpts["mouth"] => {
  const a = talkAt(V, "general", t);
  return a < 0.18 ? (shout ? "O" : "closed") : shout ? "roar" : a < 0.55 ? "o" : "O";
};
const pupMouth = (t: number, rest: PupOpts["mouth"] = "smile"): PupOpts["mouth"] => {
  const a = talkAt(V, "puppy", t);
  return a < 0.18 ? rest : a < 0.55 ? "o" : "O";
};
const popS = (t: number, t0: number, d = 0.35) => {
  const u = clamp01((t - t0) / d);
  if (u <= 0) return 0;
  const x = u - 1;
  return 1 + 2.70158 * x * x * x + 1.70158 * x * x;
};
const heart = (out: Stage, t: number, t0: number, x: number, y: number, z: number, w: number, life = 1.6) => {
  const u = (t - t0) / life;
  if (u < 0 || u > 1) return;
  const k = popS(t, t0, 0.25) * (1 - smooth((u - 0.75) / 0.25));
  out.fx.push({ key: "iconlike", cw: 300, ch: 300, draw: (p) => fxIcon(p, "like"), x: x + 0.05 * Math.sin(t * 5 + x), y: y + 0.5 * u, z, w: w * k, h: w * k });
};

/** hero + squad; `n` = how many like-puppies are visible (popping in at POP) */
const squad = (cam: CamInfo, t: number, out: Stage, o: (k: number) => PupOpts, hero: PupOpts) => {
  pupAt(cam, out, 0, 0, hero);
  SQUAD.forEach(([x, z], k) => {
    const sc = popS(t, POP[k]);
    if (sc <= 0.01) return;
    pupAt(cam, out, x, z, { v: k + 1, blink: lidAt(t, 510 + k), wag: (t * 2.4 + k * 0.3) % 1, ...o(k) }, sc);
  });
};

/** the army; `melt(i,row)` = time this bear melts (sits, happy), Infinity = never */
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
// = (i: number, r: number) => L(11) + 0.25 + r * 0.17 + hh(i, 7) * 0.45;

/** the cub: walks out of the army (shot 6), puppy eyes, runs to the puppies (shot 11), sits with them after */
const CUB_WALK0 = L(5) + 0.2, CUB_WALK1 = L(6) - 0.2;
const CUB_RUN0 = L(11) + 0.2, CUB_RUN1 = L(11) + 1.3;
const cubAt = (cam: CamInfo, t: number, out: Stage, eyes: boolean) => {
  let x = 0, z = CUB_Z, o: BearOpts;
  if (t < CUB_WALK0) return;
  if (t < CUB_WALK1) {
    const u = smooth((t - CUB_WALK0) / (CUB_WALK1 - CUB_WALK0));
    z = 4.6 + (CUB_Z - 4.6) * u; x = 1.4 * (1 - smooth(u * 1.3));
    o = { v: 3, fur: CUB_FUR, mode: "march", phase: q((t * 1.6) % 1, 60), expr: "neutral", blink: lidAt(t, 777) };
  } else if (t < CUB_RUN0) {
    o = eyes ? { v: 3, fur: CUB_FUR, mode: "stand", expr: "happy", mouth: "closed", tilt: 12 * smooth((t - L(6)) / 0.4), blink: 0 }
      : { v: 3, fur: CUB_FUR, mode: "stand", expr: "neutral", blink: lidAt(t, 777) };
  } else if (t < CUB_RUN1) {
    const u = smooth((t - CUB_RUN0) / (CUB_RUN1 - CUB_RUN0));
    x = CUB_HOME[0] * u; z = CUB_Z + (CUB_HOME[2] - CUB_Z) * u;
    o = { v: 3, fur: CUB_FUR, mode: "run", phase: q((t * 2.4) % 1, 60), expr: "happy", mouth: "smile", blink: 0 };
  } else {
    x = CUB_HOME[0]; z = CUB_HOME[2];
    o = { v: 3, fur: CUB_FUR, mode: "sit", expr: "happy", mouth: "smile", blink: lidAt(t, 777), tilt: 6 * Math.sin(t * 2.2) };
  }
  bearAt(cam, out, x, z, o, CS, 0.8);
  if (t > CUB_RUN1) heart(out, t, CUB_RUN1, x, D0 + 1.05, z - 0.1, 0.22, 1.6);
};

const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const gz = GEN_Z(t);
  const gen = (o: BearOpts) => bearAt(cam, out, 0, gz, { general: true, ...o }, GS);
  switch (id) {
    case 1: case 2: {
      army(cam, t, out, "march", "stern");
      const sh = id === 2;
      gen(sh ? { mode: "shout", expr: "stern", mouth: genMouth(t, true), blink: lidAt(t, 999) }
        : { mode: "march", phase: q(marchPh(t), 60), expr: "stern", blink: lidAt(t, 999) });
      const fp = (t * 2) % 1;
      if (!sh && fp < 0.35) for (const x of [-4.8, -1.6, 1.6, 4.8]) {
        const u = q(fp / 0.35, 20);
        out.fx.push({ key: `puff${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x, y: D0 + 0.25, z: front(t) - 0.2, w: 1.0, h: 1.0, soft: true });
      }
      squad(cam, t, out, () => ({ mode: "sit", mouth: "closed" }), { mode: "sit", mouth: "closed", blink: lidAt(t, 500) });
      break;
    }
    case 3: case 4: {
      squad(cam, t, out, (k) => ({ mode: "sit", mouth: k >= 5 ? "tongue" : "smile" }),
        { mode: "sit", mouth: pupMouth(t, "smile"), wag: (t * 2.5) % 1, blink: lidAt(t, 500) });
      if (id === 3) { heart(out, t, L(2) + 1.5, -0.4, D0 + 0.9, 0.3, 0.24, 1.4); heart(out, t, L(2) + 1.8, 0.6, D0 + 0.9, 0.3, 0.24, 1.4); }
      if (id === 4) SQUAD.slice(5).forEach(([x, z], k) => heart(out, t, POP[k + 5] + 0.2, x, D0 + 0.8, z - 0.05, 0.2));
      army(cam, t, out, "stand", "stern");
      gen({ mode: "stand", expr: "stern", blink: lidAt(t, 999) });
      break;
    }
    case 5: {
      const sad = t > L(4) + 0.9;
      squad(cam, t, out, (k) => ({ mode: "sit", mouth: sad ? "closed" : "smile", tilt: sad ? (k % 2 ? 6 : -6) : 0 }),
        { mode: "sit", mouth: sad ? "closed" : "smile", tilt: sad ? 7 : 0, blink: lidAt(t, 500) });
      const ic = (kind: "comment" | "share", t0: number, x: number) => {
        const k = popS(t, t0);
        if (k <= 0.01) return;
        out.fx.push({ key: `icon${kind}`, cw: 300, ch: 300, draw: (p) => fxIcon(p, kind), x, y: D0 + 0.82, z: 0.3, w: 0.26 * k, h: 0.26 * k });
        const kx = popS(t, t0 + 0.7, 0.25);
        if (kx > 0.01) out.fx.push({ key: "xstamp", cw: 200, ch: 200, draw: fxX, x, y: D0 + 0.82, z: 0.27, w: 0.3 * kx, h: 0.3 * kx });
      };
      ic("comment", L(4) + 0.3, 0.38);
      ic("share", L(4) + 1.7, -0.18);
      army(cam, t, out, "stand", "stern");
      break;
    }
    case 6: {
      army(cam, t, out, "stand", "stern");
      gen({ mode: "stand", expr: "stern", blink: lidAt(t, 999), arm: 0.55 });
      squad(cam, t, out, () => ({ mode: "sit", mouth: "closed" }), { mode: "sit", mouth: "closed", blink: lidAt(t, 500) });
      cubAt(cam, t, out, t > L(6) + 0.3);
      if (t > L(6) + 0.8) heart(out, t, L(6) + 0.8, 0.12, D0 + 1.0, CUB_Z - 0.2, 0.16, 1.4);
      break;
    }
    case 7: case 12: {
      const shock = id === 12;
      army(cam, t, out, "stand", shock ? "shock" : "stern");
      gen({ mode: "shout", expr: shock ? "shock" : "stern", mouth: genMouth(t, !shock), blink: shock ? 0 : lidAt(t, 999) });
      break;
    }
    case 8: case 10: {
      const play = id === 10;
      pupAt(cam, out, 0, 0, { mode: play && t > L(10) + 0.4 ? "paw" : "sit", mouth: pupMouth(t, play ? "tongue" : "o"), tilt: play ? 0 : 10, wag: (t * 2.6) % 1, blink: lidAt(t, 500) });
      SQUAD.slice(0, 2).forEach(([x, z], k) => pupAt(cam, out, x, z, { mode: "sit", v: k + 1, mouth: play ? "tongue" : "o", tilt: play ? 0 : (k ? -8 : 8), wag: play ? (t * 3) % 1 : 0, blink: lidAt(t, 510 + k) }));
      cubAt(cam, t, out, true);
      army(cam, t, out, "stand", "stern");
      break;
    }
    case 9: {
      squad(cam, t, out, (k) => ({ mode: "sit", mouth: "tongue", wag: (t * 3 + k * 0.2) % 1 }),
        { mode: "sit", mouth: "tongue", wag: (t * 3) % 1, blink: lidAt(t, 500) });
      for (let k = 0; k < 4; k++) heart(out, t, L(9) + 0.8 + k * 0.3, SQUAD[k * 2 % 7][0], D0 + 0.8, SQUAD[k * 2 % 7][1] - 0.05, 0.2);
      cubAt(cam, t, out, true);
      army(cam, t, out, "stand", "stern");
      gen({ mode: "stand", expr: "stern", blink: lidAt(t, 999) });
      break;
    }
    case 11: {
      squad(cam, t, out, (k) => ({ mode: k % 2 ? "paw" : "sit", mouth: "tongue" }), { mode: "paw", mouth: "tongue", wag: (t * 3) % 1, blink: lidAt(t, 500) });
      cubAt(cam, t, out, true);
      army(cam, t, out, "stand", "shock");
      gen({ mode: "stand", expr: "shock", blink: 0 });
      break;
    }
    case 13: {
      army(cam, t, out, "stand", "happy", () => 0);
      bearAt(cam, out, 1.9, 2.6, { general: true, mode: "stand", expr: "sheepish", blink: lidAt(t, 999) }, GS * 0.92, 0.8);
      squad(cam, t, out, (k) => ({ mode: k % 2 ? "paw" : "sit", mouth: "tongue" }), { mode: "sit", mouth: "tongue", wag: (t * 2.6) % 1, blink: lidAt(t, 500) });
      cubAt(cam, t, out, true);
      for (let k = 0; k < 6; k++) heart(out, t, L(13) + 0.3 + k * 0.45, (hh(k, 3) - 0.5) * 2.2, D0 + 0.9, 0.2 + hh(k, 4), 0.22);
      break;
    }
    case 14: {
      army(cam, t, out, "stand", "stern");
      gen({ mode: "stand", expr: "stern", mouth: genMouth(t, false) === "closed" ? "smile" : genMouth(t, false), blink: lidAt(t, 999), look: t > L(14) + 1.6 ? -1 : 0, arm: 0.55 });
      out.fx.push({ key: "plan", cw: 500, ch: 400, draw: fxPlan, x: -0.4, y: D0 + 1.75, z: 3.45, w: 0.62, h: 0.5, rot: -0.12 });
      break;
    }
    case 15: {
      const waving = t > L(16);
      squad(cam, t, out, (k) => ({ mode: waving && k % 2 === 0 ? "paw" : "sit", mouth: "tongue" }),
        { mode: waving ? "paw" : "sit", mouth: pupMouth(t), wag: (t * 2.6) % 1, blink: lidAt(t, 500) });
      cubAt(cam, t, out, true);
      const ic = (kind: "like" | "comment" | "share", t0: number, x: number, y: number) => {
        const k = popS(t, t0);
        if (k <= 0.01) return;
        out.fx.push({ key: `icon${kind}`, cw: 300, ch: 300, draw: (p) => fxIcon(p, kind), x, y: y + 0.04 * Math.sin(t * 4 + x), z: 1.2, w: 0.3 * k, h: 0.3 * k });
      };
      ic("like", L(15) + 0.05, 0.62, D0 + 1.05);
      ic("comment", L(15) + 1.2, 0.1, D0 + 1.15);
      ic("share", L(15) + 2.3, -0.42, D0 + 1.05);
      army(cam, t, out, "stand", "happy", () => 0);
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

export const BEARS4: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, houses, trees,
  plaza: [-17, 17, -18, 46],
};
export const BEARS4_FRAMES = TOTAL;
