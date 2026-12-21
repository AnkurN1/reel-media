// "Puppy Eyes" (Part 3): the bears come back bigger; Part 2's real engagement builds the puppy's side
// (5 likes = 5 extra puppies, 0 comments = no mech, 0 shares = no jet). Six puppies win with puppy eyes.
// Puppy at the plaza centre (origin), the army on +z facing -z. Times are seconds of voice (data/bears3.json).
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, hh, q, smooth, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, custom, blob, lidAt } from "../cast";
import { bear, puppy, fxIcon, fxX, fxPlan, BearOpts, PupOpts } from "../critters";
import { fxPuff } from "../toon";
import VO from "./data/bears3.json";

const V: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const L = (i: number) => VO.lines[i].start;
const LF = (i: number) => Math.round(L(i) * FPS);
const BS = 1.15, GS = 1.45, PS = 0.34;

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: LF(1), light: "day" },          // the army returns, bigger
  { id: 2, a: LF(1), b: LF(2), light: "day" },      // general: no picnics
  { id: 3, a: LF(2), b: LF(4), light: "day" },      // puppy alone; you answered; five of you hit like
  { id: 4, a: LF(4), b: LF(7), light: "day" },      // five puppies pop in; no mech, no jet
  { id: 5, a: LF(7), b: LF(8), light: "day" },      // we have a plan
  { id: 6, a: LF(8), b: LF(10), light: "day" },     // head tilts, puppy eyes
  { id: 7, a: LF(10), b: LF(11), light: "day" },    // general: not the puppy eyes!
  { id: 8, a: LF(11), b: LF(12), light: "day" },    // the army melts
  { id: 9, a: LF(12), b: LF(13), light: "day" },    // belly rubs for everyone
  { id: 10, a: LF(13), b: LF(14), light: "golden", sunAz: 150, sunEl: 30 }, // everyone happy, crane out
  { id: 11, a: LF(14), b: LF(15), light: "golden", sunAz: 150, sunEl: 22 }, // general's new plan
  { id: 12, a: LF(15), b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },  // CTA
];
const XFADE: Record<number, number> = { 10: 10 };

// ---------------- army ----------------
const FILES = Array.from({ length: 10 }, (_, i) => -7.2 + i * 1.6);
const ROWS = 14, ROW_GAP = 1.75;
const STOP = L(2);
const front = (t: number) => (t < STOP ? 6 + 20 * (1 - smooth(t / STOP)) : 6);
const GEN_Z = (t: number) => (t < STOP ? front(t) - 2.4 : 3.8);
const marchPh = (t: number) => ((t % 1) + 1) % 1;

// ---------------- the puppy squad (hero at the origin + the 5 like-puppies) ----------------
const SQUAD: [number, number][] = [[0.32, 0.15], [-0.32, 0.15], [0.64, 0.35], [-0.64, 0.35], [0.96, 0.6]];
const POP = [10.15, 10.35, 10.55, 10.75, 10.95]; // "five puppies!"

// ---------------- cameras ----------------
const F = (f: number) => front(T(f));
const S1a = (f: number) => { const z = F(f); return dolly([7, 10, z - 17], [0, 0.5, z + 8], pushK(f, 0, 0.0018), { fov: 44 }); };
const S1b = (f: number) => { const z = F(f); return dolly([2.2, 0.5, z - 5.2], [0, 1.0, z + 1.0], pushK(f, 52, 0.002), { fov: 40, roll: 0.04 }); };
const S2a = (f: number) => { const z = GEN_Z(T(f)); return dolly([0.6, 1.95, z - 2.7], [0, 2.02, z], pushK(f, LF(1), 0.002, 0.007, 25), { fov: 36, roll: -0.04 }); };
const S3a = (f: number) => dolly([0.38, 0.4, -1.45], [0, 0.36, 0], pushK(f, LF(2), 0.0025), { fov: 38 });
const S4a = (f: number) => dolly([0.4, 0.3, -3.9], [0.16, 0.72, 0.4], pushK(f, LF(4), 0.0008), { fov: 48 });
const S5a = (f: number) => dolly([0.35, 0.42, -1.45], [0, 0.36, 0], pushK(f, LF(7), 0.0025), { fov: 38, roll: 0.02 });
const S6a = (f: number) => dolly([0.16, 0.22, -3.5], [0.16, 0.62, 0.4], pushK(f, LF(8), 0.001), { fov: 50 });
const S7a = (f: number) => dolly([0.6, 1.95, 3.8 - 2.7], [0, 2.02, 3.8], pushK(f, LF(10), 0.002, 0.008, 25), { fov: 36, roll: 0.04 });
const S8a = (f: number) => dolly([0.9, 0.55, -3.3], [0, 1.25, 5.4], pushK(f, LF(11), 0.002), { fov: 46 });
const S9a = (f: number) => dolly([-0.9, 1.9, 3.8 - 2.9], [0, 1.95, 3.8], pushK(f, LF(12), 0.002), { fov: 38, roll: -0.03 });
const S10a = (f: number) => dolly([0.7, 0.62, -1.6], [0, 0.4, 1.0], pushK(f, LF(13), 0.0015), { fov: 40 });
const S10b = (f: number) => dolly([6, 8.5, -12.5], [0, 0.6, 6], pushK(f, LF(13) + 90, 0.0012), { fov: 44 });
const S11a = (f: number) => dolly([0.9, 1.9, 3.8 - 2.9], [-0.15, 1.85, 3.8], pushK(f, LF(14), 0.0022), { fov: 38, roll: 0.03 });
const S12a = (f: number) => dolly([0.4, 0.3, -3.9], [0.16, 0.78, 0.4], pushK(f, LF(15), 0.0008), { fov: 48 });
const S12b = (f: number) => dolly([0.3, 0.3, -3.6], [0.16, 0.74, 0.4], pushK(f, LF(16), 0.001), { fov: 48 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 52, cut: true, s: S1b }],
  2: [{ f: LF(1), s: S2a }],
  3: [{ f: LF(2), s: S3a }],
  4: [{ f: LF(4), s: S4a }],
  5: [{ f: LF(7), s: S5a }],
  6: [{ f: LF(8), s: S6a }],
  7: [{ f: LF(10), s: S7a }],
  8: [{ f: LF(11), s: S8a }],
  9: [{ f: LF(12), s: S9a }],
  10: [{ f: LF(13), s: S10a }, { f: LF(13) + 15, dur: 70, s: S10b }],
  11: [{ f: LF(14), s: S11a }],
  12: [{ f: LF(15), s: S12a }, { f: LF(16), dur: 20, s: S12b }],
};
const steps = Array.from({ length: 10 }, (_, k) => [0.5 + k * 0.5, 0.3] as [number, number]);
const KICKS: [number, number][] = [...steps, [L(1) + 0.1, 0.6], [L(10) + 0.2, 0.9]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));

const pupEye = (): V3 => [0, D0 + 0.36, 0];
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 52, cInf: 12 },
  { f: LF(1), cInf: 12 },
  { f: LF(2), cInf: 15, focus: pupEye },
  { f: LF(4), cInf: 9, focus: () => [0, 0.4, 0.4] },
  { f: LF(7), cInf: 15, focus: pupEye },
  { f: LF(8), cInf: 10, focus: () => [0, 0.35, 0.3] },
  { f: LF(10), cInf: 12 },
  { f: LF(11), cInf: 6, focus: () => [0, 1.3, 5.4] },
  { f: LF(12), cInf: 12 },
  { f: LF(13), cInf: 12, focus: () => [0, 0.35, 0.5] }, { f: LF(13) + 15, dur: 70, cInf: 0 },
  { f: LF(14), cInf: 12 },
  { f: LF(15), cInf: 9, focus: () => [0, 0.4, 0.4] },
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
const MELT = (i: number, r: number) => L(11) + 0.25 + r * 0.17 + hh(i, 7) * 0.45;

const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const gz = GEN_Z(t);
  const happyPups = (k: number): PupOpts => ({ mode: "sit", mouth: "tongue" });
  switch (id) {
    case 1: case 2: {
      army(cam, t, out, "march", "stern");
      const sh = id === 2;
      bearAt(cam, out, 0, gz, sh ? { general: true, mode: "shout", expr: "stern", mouth: genMouth(t, true), blink: lidAt(t, 999) }
        : { general: true, mode: "march", phase: q(marchPh(t), 60), expr: "stern", blink: lidAt(t, 999) }, GS);
      const fp = (t * 2) % 1;
      if (!sh && fp < 0.35) for (const x of [-4.8, -1.6, 1.6, 4.8]) {
        const u = q(fp / 0.35, 20);
        out.fx.push({ key: `puff${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x, y: D0 + 0.25, z: front(t) - 0.2, w: 1.0, h: 1.0, soft: true });
      }
      pupAt(cam, out, 0, 0, { mode: "sit", mouth: "closed", blink: lidAt(t, 500) });
      break;
    }
    case 3: {
      const answered = t > L(2) + 1.4;
      pupAt(cam, out, 0, 0, { mode: "sit", mouth: answered ? "smile" : "closed", tilt: answered ? 0 : 7, wag: answered ? (t * 2.5) % 1 : 0, blink: lidAt(t, 500), look: answered ? 0 : 1 });
      army(cam, t, out, "stand", "stern");
      bearAt(cam, out, 0, gz, { general: true, mode: "stand", expr: "stern", blink: lidAt(t, 999) }, GS);
      if (t > L(3)) heart(out, t, L(3) + 0.2, 0.12, D0 + 0.85, -0.05, 0.22, 1.6);
      break;
    }
    case 4: {
      const sad = t > L(5) + 0.7;
      squad(cam, t, out, (k) => ({ mode: "sit", mouth: sad ? "closed" : "tongue", tilt: sad ? (k % 2 ? 6 : -6) : 0 }),
        { mode: "sit", mouth: pupMouth(t, sad ? "closed" : "smile"), wag: sad ? 0 : (t * 2.5) % 1, blink: lidAt(t, 500) });
      // icons: comment + X (no mech), share + X (no jet)
      const ic = (kind: "comment" | "share", t0: number, x: number) => {
        const k = popS(t, t0);
        if (k <= 0.01) return;
        out.fx.push({ key: `icon${kind}`, cw: 300, ch: 300, draw: (p) => fxIcon(p, kind), x, y: D0 + 0.78, z: 0.9, w: 0.32 * k, h: 0.5 * k });
        const kx = popS(t, t0 + 0.95, 0.25);
        if (kx > 0.01) out.fx.push({ key: "xstamp", cw: 200, ch: 200, draw: fxX, x, y: D0 + 0.78, z: 0.85, w: 0.4 * kx, h: 0.4 * kx });
      };
      ic("comment", L(5) + 0.05, 0.42);
      ic("share", L(6) + 0.05, -0.1);
      army(cam, t, out, "stand", "stern");
      break;
    }
    case 5: {
      pupAt(cam, out, 0, 0, { mode: "sit", mouth: pupMouth(t, "smile"), wag: (t * 2.5) % 1, blink: lidAt(t, 500), tilt: t > L(7) + 0.9 ? -6 : 0 });
      SQUAD.slice(0, 2).forEach(([x, z], k) => pupAt(cam, out, x, z, { mode: "sit", v: k + 1, mouth: "tongue", blink: lidAt(t, 510 + k) }));
      army(cam, t, out, "stand", "stern");
      break;
    }
    case 6: {
      const tilt = (k: number) => 13 * smooth((t - (L(8) + 1.5 + k * 0.12)) / 0.35) * (k % 2 ? -1 : 1);
      const eyes = t > L(9) + 0.3;
      squad(cam, t, out, (k) => ({ mode: "sit", mouth: eyes ? "closed" : "smile", tilt: tilt(k + 1), blink: 0, wag: (t * 3) % 1 }),
        { mode: "sit", mouth: eyes ? "closed" : "smile", tilt: tilt(0), blink: 0, wag: (t * 3) % 1 });
      if (eyes) {
        heart(out, t, L(9) + 0.5, 0, D0 + 0.8, -0.05, 0.2);
        SQUAD.forEach(([x, z], k) => heart(out, t, L(9) + 0.7 + k * 0.25, x, D0 + 0.8, z - 0.05, 0.2));
        heart(out, t, L(9) + 2.0, 0.2, D0 + 0.8, -0.05, 0.2);
      }
      army(cam, t, out, "stand", "stern");
      break;
    }
    case 7: {
      army(cam, t, out, "stand", "shock");
      bearAt(cam, out, 0, gz, { general: true, mode: "shout", expr: "shock", mouth: genMouth(t, false) === "closed" ? "o" : genMouth(t, false), blink: 0 }, GS);
      break;
    }
    case 8: {
      army(cam, t, out, "stand", "shock", MELT);
      const tg = L(11) + 0.2;
      bearAt(cam, out, 0, gz, t > tg ? { general: true, mode: "stand", expr: "sheepish", blink: lidAt(t, 999) } : { general: true, mode: "stand", expr: "shock", blink: 0 }, GS);
      squad(cam, t, out, (k) => ({ mode: "sit", mouth: "smile", tilt: k % 2 ? -13 : 13 }), { mode: "sit", mouth: "smile", tilt: 13, wag: (t * 3) % 1 });
      break;
    }
    case 9: {
      army(cam, t, out, "stand", "happy", () => 0);
      bearAt(cam, out, 0, gz, { general: true, mode: "stand", expr: "happy", mouth: genMouth(t, false) === "closed" ? "smile" : genMouth(t, false), blink: lidAt(t, 999), arm: t > L(12) + 0.3 ? 0.55 : 0 }, GS);
      break;
    }
    case 10: {
      army(cam, t, out, "stand", "happy", () => 0);
      bearAt(cam, out, -1.7, 2.4, { general: true, mode: "sit", expr: "happy", mouth: "smile", blink: lidAt(t, 999) }, GS * 0.92, 0.8);
      squad(cam, t, out, (k) => ({ mode: k % 2 ? "paw" : "sit", mouth: "tongue" }), { mode: "sit", mouth: "tongue", wag: (t * 2.6) % 1, blink: lidAt(t, 500) });
      for (let k = 0; k < 6; k++) heart(out, t, L(13) + 0.3 + k * 0.45, (hh(k, 3) - 0.5) * 2.2, D0 + 0.9, 0.2 + hh(k, 4), 0.22);
      break;
    }
    case 11: {
      army(cam, t, out, "stand", "stern");
      bearAt(cam, out, 0, gz, { general: true, mode: "stand", expr: "stern", mouth: "smile", blink: lidAt(t, 999), look: t > L(14) + 1.2 ? -1 : 0, arm: 0.55 }, GS);
      out.fx.push({ key: "plan", cw: 500, ch: 400, draw: fxPlan, x: -0.4, y: D0 + 1.75, z: 3.45, w: 0.62, h: 0.5, rot: -0.12 });
      break;
    }
    case 12: {
      const waving = t > L(16);
      squad(cam, t, out, (k) => ({ mode: waving && k % 2 === 0 ? "paw" : "sit", mouth: "tongue" }),
        { mode: waving ? "paw" : "sit", mouth: pupMouth(t), wag: (t * 2.6) % 1, blink: lidAt(t, 500) });
      const ic = (kind: "like" | "comment" | "share", t0: number, x: number, y: number) => {
        const k = popS(t, t0);
        if (k <= 0.01) return;
        out.fx.push({ key: `icon${kind}`, cw: 300, ch: 300, draw: (p) => fxIcon(p, kind), x, y: y + 0.04 * Math.sin(t * 4 + x), z: 1.0, w: 0.3 * k, h: 0.3 * k });
      };
      ic("like", L(15) + 0.05, 0.55, D0 + 0.85);
      ic("comment", L(15) + 1.26, 0.16, D0 + 0.95);
      ic("share", L(15) + 2.4, -0.23, D0 + 0.85);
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

export const BEARS3: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, houses, trees,
  plaza: [-17, 17, -18, 46],
};
export const BEARS3_FRAMES = TOTAL;
