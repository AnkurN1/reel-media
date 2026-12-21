// "The Bears Come Back" (Part 2): the bear army returns for revenge, the puppy wins again with one question.
// Puppy at the plaza centre (origin), the army forms up on +z and faces -z. Times are seconds of voice (data/bears.json).
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, glide, hh, q, smooth, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, custom, blob, lidAt } from "../cast";
import { bear, puppy, mech, fxZzz, fxBird, fxBlanket, fxBasket, fxHoney, fxJet, fxIcon, BearOpts, PupOpts } from "../critters";
import { fxStars, fxPuff } from "../toon";
import VO from "./data/bears.json";

const V: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const BS = 1.15, GS = 1.45, PS = 0.34; // bear, general, puppy card scales

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 118, light: "day" },       // hook: puppy among the dazed bears of part 1
  { id: 2, a: 118, b: 232, light: "day" },     // grumpy bears + general "we bring everyone"
  { id: 3, a: 232, b: 364, light: "day" },     // training march
  { id: 4, a: 364, b: 437, light: "day" },     // ground shakes, birds leave
  { id: 5, a: 437, b: 498, light: "day" },     // puppy naps
  { id: 6, a: 498, b: 552, light: "day" },     // CHARGE / Wait!
  { id: 7, a: 552, b: 604, light: "day" },     // every bear stops
  { id: 8, a: 604, b: 673, light: "day" },     // snacks?
  { id: 9, a: 673, b: 803, light: "day" },     // bears look at each other
  { id: 10, a: 803, b: 825, light: "day" },    // Picnic?
  { id: 11, a: 825, b: 898, light: "golden", sunAz: 150, sunEl: 30 }, // picnic at sunset, front-lit warm, crane out
  { id: 12, a: 898, b: 962, light: "golden", sunEl: 9 },              // the bears are coming back. Bigger. (backlit)
  { id: 13, a: 962, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 }, // like / comment / share build the puppy army
];
const XFADE: Record<number, number> = { 5: 8, 11: 10 };

// ---------------- army ----------------
const FILES = Array.from({ length: 10 }, (_, i) => -7.2 + i * 1.6);
const ROWS = 14, ROW_GAP = 1.75;
/** z of the army's front row by time */
const front = (t: number) => {
  if (t >= 29.9) return 31 - 1.3 * (t - 29.93); // coming back, on the horizon
  if (t < 7.72) return 8.5;
  if (t < 16.75) return 25 - 1.25 * (t - 7.72);          // marching in (25 -> ~13.7)
  if (t < 18.45) return 13.7 - 8.3 * smooth((t - 16.75) / 1.7); // charge -> 5.4
  return 5.4;
};
const GEN_Z = (t: number) => (t < 18.45 || t >= 29.9 ? front(t) - 2.4 : 3.6);
const GX = (t: number) => (t < 18.45 || t >= 29.9 ? 0 : -1.8);
const marchPh = (t: number) => ((t % 1) + 1) % 1; // 2 steps/s, footfalls at 0 and .5

// ---------------- cameras ----------------
const F = (f: number) => front(T(f));
const S1a = (f: number) => dolly([0.85, 0.42, -2.3], [0, 0.32, 0], pushK(f, 0, 0.0025), { fov: 36 });
const S1b = (f: number) => dolly([5.5, 7.5, -13], [0, 0.6, 6], pushK(f, 55, 0.0015), { fov: 44 });
const S2a = (f: number) => dolly([1.3, 1.6, 2.2], [0, 1.45, 8.5], pushK(f, 118, 0.0025), { fov: 40, roll: -0.03 });
const S2b = (f: number) => dolly([0.55, 2.0, 3.4], [0, 2.05, 6.1], pushK(f, 165, 0.0015, 0.005, 30), { fov: 34 });
const S3a = (f: number) => { const z = F(f); return dolly([4.8, 1.0, z - 7.5], [0, 1.4, z + 3], pushK(f, 232, 0.002), { fov: 42 }); };
const S3b = (f: number) => { const z = F(f); return dolly([1.6, 0.32, z - 3.4], [0, 0.45, z + 0.6], pushK(f, 300, 0.002), { fov: 36, roll: 0.04 }); };
const S4a = (f: number) => { const z = F(f); return dolly([7, 10, z - 17], [0, 0.5, z + 8], pushK(f, 364, 0.0018), { fov: 44 }); };
const S5a = (f: number) => dolly([0.75, 0.5, -1.75], [0, 0.22, 0], pushK(f, 437, 0.002), { fov: 36 });
const S6a = (f: number) => { const z = GEN_Z(T(f)); return dolly([0.6, 1.95, z - 2.7], [0, 2.02, z], pushK(f, 498, 0.002, 0.007, 25), { fov: 36, roll: -0.04 }); };
const S6b = (f: number) => dolly([0.45, 0.42, -1.6], [0, 0.36, 0], pushK(f, 527, 0.002), { fov: 38, roll: 0.03 });
const S7a = (f: number) => dolly([0.9, 0.55, -3.3], [0, 1.25, 5.4], pushK(f, 552, 0.002), { fov: 46 });
const S8a = (f: number) => dolly([0.38, 0.4, -1.45], [0, 0.36, 0], pushK(f, 604, 0.0025), { fov: 38 });
const S9a = (f: number) => dolly([2.8, 1.9, -1.4], [0.5, 1.5, 6.2], pushK(f, 673, 0.001), { fov: 40 });
const S9b = (f: number) => dolly([-1.2, 1.9, -1.6], [0.6, 1.5, 6.2], pushK(f, 700, 0.001), { fov: 40 });
const S10a = (f: number) => dolly([-1.3, 1.95, 1.1], [-1.8, 2.0, 3.6], pushK(f, 803, 0.002), { fov: 36, roll: 0.03 });
const S11a = (f: number) => dolly([0.7, 0.62, -1.3], [0, 0.4, 1.3], pushK(f, 825, 0.0015), { fov: 38 });
const S11b = (f: number) => dolly([6, 8.5, -12.5], [0, 0.6, 6], pushK(f, 960, 0.0012), { fov: 44 });
const S12a = (f: number) => dolly([1.6, 0.5, 12], [0, 2.8, 34], pushK(f, 898, 0.0015, 0.007, 30), { fov: 40, roll: 0.03 });
const S13a = (f: number) => dolly([0.35, 0.42, -1.45], [0, 0.36, 0], pushK(f, 962, 0.0022), { fov: 38 });
const S13b = (f: number) => dolly([0.7, 1.0, -4.6], [0, 0.5, 0.6], pushK(f, 1012, 0.0016), { fov: 40 });
const S13c = (f: number) => dolly([1.4, 0.8, -7.5], [0, 1.8, 1.6], pushK(f, 1095, 0.0012), { fov: 44 });
const S13d = (f: number) => dolly([1.6, 0.9, -8.2], [0, 3.4, 4], pushK(f, 1172, 0.001), { fov: 46 });
const S13e = (f: number) => dolly([0.6, 1.1, -5.6], [0, 1.4, 1.4], pushK(f, 1243, 0.0022), { fov: 42 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 55, dur: 40, s: S1b }],
  2: [{ f: 118, s: S2a }, { f: 165, cut: true, s: S2b }],
  3: [{ f: 232, s: S3a }, { f: 300, cut: true, s: S3b }],
  4: [{ f: 364, s: S4a }],
  5: [{ f: 437, s: S5a }],
  6: [{ f: 498, s: S6a }, { f: 527, cut: true, s: S6b }],
  7: [{ f: 552, s: S7a }],
  8: [{ f: 604, s: S8a }],
  9: [{ f: 673, s: S9a }, { f: 700, dur: 90, s: S9b }],
  10: [{ f: 803, s: S10a }],
  11: [{ f: 825, s: S11a }, { f: 890, dur: 110, s: S11b }],
  12: [{ f: 898, s: S12a }],
  13: [{ f: 962, s: S13a }, { f: 1012, cut: true, s: S13b }, { f: 1095, cut: true, s: S13c }, { f: 1172, dur: 30, s: S13d }, { f: 1243, dur: 30, s: S13e }],
};
const steps = Array.from({ length: 5 }, (_, k) => [12.2 + k * 0.5, 0.35] as [number, number]);
const KICKS: [number, number][] = [[16.62, 0.6], [18.45, 1.3], ...steps, [27.52, 0.3], [31.2, 0.8], [38.35, 1.4], [40.5, 0.4]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));

const pupEye = (): V3 => [0, D0 + 0.36, 0];
const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: pupEye }, { f: 55, dur: 40, cInf: 0 },
  { f: 118, cInf: 10 }, { f: 165, cInf: 14 },
  { f: 232, cInf: 0 }, { f: 300, cInf: 12 },
  { f: 364, cInf: 0 },
  { f: 437, cInf: 15, focus: () => [0, D0 + 0.2, 0] },
  { f: 498, cInf: 12 }, { f: 527, cInf: 15, focus: pupEye },
  { f: 552, cInf: 6, focus: () => [0, 1.3, 5.4] },
  { f: 604, cInf: 15, focus: pupEye },
  { f: 673, cInf: 10, focus: () => [0, 1.6, 5.4] },
  { f: 803, cInf: 14 },
  { f: 825, cInf: 12, focus: () => [0, 0.35, 1.2] }, { f: 890, dur: 110, cInf: 0 },
  { f: 898, cInf: 4, focus: () => [0, 2.0, 30] }, { f: 962, cInf: 15, focus: pupEye }, { f: 1012, cInf: 9, focus: () => [0, 0.4, 0.3] },
  { f: 1095, cInf: 0 }, { f: 1243, cInf: 5, focus: () => [0, 0.8, 1.0] },
];

// ---------------- stage ----------------
const bearAt = (cam: CamInfo, out: Stage, i: number, x: number, z: number, o: BearOpts, sc = BS, k = 1) => {
  out.places.push(custom(cam, "bear", o as Record<string, unknown>, x, D0, z, (p, light) => bear(p, o, light), sc));
  blob(out, x, D0, z, 1.35 * sc, k);
};
const pupAt = (cam: CamInfo, out: Stage, x: number, z: number, o: PupOpts) => {
  out.places.push(custom(cam, "pup", o as Record<string, unknown>, x, D0, z, (p, light) => puppy(p, o, light), PS));
  blob(out, x, D0, z, 0.5);
};
const genMouth = (t: number, shout: boolean): BearOpts["mouth"] => {
  const a = talkAt(V, "general", t);
  return a < 0.18 ? (shout ? "O" : "closed") : shout ? "roar" : a < 0.55 ? "o" : "O";
};
const pupMouth = (t: number, rest: PupOpts["mouth"] = "smile"): PupOpts["mouth"] => {
  const a = talkAt(V, "puppy", t);
  return a < 0.18 ? rest : a < 0.55 ? "o" : "O";
};

/** part 1 aftermath: dazed bears sitting all over the plaza, little stars round their heads */
const aftermath = (cam: CamInfo, t: number, out: Stage) => {
  for (let i = 0; i < 46; i++) {
    const x = (hh(i) - 0.5) * 22, z = 2.5 + hh(i, 2) * 20 + (Math.abs(x) < 2 ? 2 : 0);
    const dazed = i % 3 !== 1;
    bearAt(cam, out, i, x, z, { v: i, mode: "sit", expr: dazed ? "dazed" : "sheepish", blink: dazed ? 0 : lidAt(t, i), tilt: (hh(i, 4) - 0.5) * 14 }, BS * (0.9 + 0.2 * hh(i, 5)));
    if (dazed && cam.pos.distanceTo({ x, y: 1, z } as never) < 18) {
      const u = q((t * 0.9 + hh(i)) % 1, 30);
      out.fx.push({ key: `stars${u}`, cw: 420, ch: 210, draw: (p) => fxStars(p, u), x, y: D0 + 2.2, z, w: 0.9, h: 0.45 });
    }
  }
};

/** the army in formation: mode / expression / look by time */
const army = (cam: CamInfo, t: number, out: Stage, mode: BearOpts["mode"], exprOf: (i: number, row: number) => Pick<BearOpts, "expr" | "look" | "mouth">) => {
  const z0 = front(t), ph = mode === "march" ? marchPh(t) : mode === "run" ? ((t * 1.6) % 1) : 0;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < FILES.length; c++) {
    const i = r * FILES.length + c;
    const x = FILES[c] + (hh(i) - 0.5) * 0.25, z = z0 + r * ROW_GAP + (hh(i, 2) - 0.5) * 0.25;
    if (cam.pos.distanceTo({ x, y: 1, z } as never) > 90 || z > 47) continue;
    const e = exprOf(i, r);
    const o: BearOpts = { v: i, mode, phase: mode === "run" ? q((ph + hh(i, 3) * 0.3) % 1, 24) : q(ph, 60), blink: lidAt(t, i), ...e };
    bearAt(cam, out, i, x, z, o);
  }
};

const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const gz = GEN_Z(t);
  switch (id) {
    case 1: {
      pupAt(cam, out, 0, 0, { mode: "sit", mouth: "tongue", wag: (t * 2.2) % 1, blink: lidAt(t, 500) });
      aftermath(cam, t, out);
      break;
    }
    case 2: {
      army(cam, t, out, "stand", (i) => ({ expr: i % 4 === 1 ? "confused" : "stern" }));
      if (t >= 5.5) bearAt(cam, out, 999, 0, gz, { general: true, mode: "stand", expr: "stern", mouth: genMouth(t, false), blink: lidAt(t, 999), arm: t > 5.9 && t < 7.4 ? 0.5 : 0 }, GS);
      break;
    }
    case 3: case 4: {
      army(cam, t, out, "march", () => ({ expr: "stern" }));
      bearAt(cam, out, 999, 0, gz, { general: true, mode: "march", phase: q(marchPh(t), 60), expr: "stern", blink: lidAt(t, 999) }, GS);
      // dust puffs from the front row on each footfall
      const fp = (t * 2) % 1;
      if (fp < 0.35) for (const x of [-4.8, -1.6, 1.6, 4.8]) {
        const u = q(fp / 0.35, 20);
        out.fx.push({ key: `puff${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x, y: D0 + 0.25, z: front(t) - 0.2, w: 1.0, h: 1.0, soft: true });
      }
      if (id === 4) {
        // the birds leave town: from the far roofs, up and away
        for (let k = 0; k < 14; k++) {
          const u = clamp01((t - 12.9 - hh(k, 1) * 0.5) / 1.8);
          if (u <= 0) continue;
          const x = -16 + hh(k, 2) * 32 + 6 * u * (hh(k, 3) - 0.5), y = 10 + hh(k, 4) * 3 + 16 * u, z = 46 + hh(k, 5) * 6 + 10 * u;
          const flap = Math.floor(t * 10 + k) % 2;
          out.fx.push({ key: `bird${flap}`, cw: 200, ch: 120, draw: (p) => fxBird(p, flap), x, y, z, w: 1.4, h: 0.84 });
        }
      }
      pupAt(cam, out, 0, 0, { mode: "sleep" });
      break;
    }
    case 5: {
      pupAt(cam, out, 0, 0, { mode: "sleep" });
      const u = q((t * 0.45) % 1, 30);
      out.fx.push({ key: `zzz${u}`, cw: 300, ch: 300, draw: (p) => fxZzz(p, u), x: -0.02, y: D0 + 0.36, z: 0.02, w: 0.26, h: 0.26 });
      army(cam, t, out, "march", () => ({ expr: "stern" }));
      break;
    }
    case 6: {
      const charging = t >= 16.75;
      army(cam, t, out, charging ? "run" : "march", () => ({ expr: "stern", mouth: charging ? "roar" : "closed" }));
      bearAt(cam, out, 999, 0, gz, { general: true, mode: "shout", expr: "stern", mouth: genMouth(t, true), blink: lidAt(t, 999) }, GS);
      const woke = t >= 17.5;
      pupAt(cam, out, 0, 0, woke ? { mode: "paw", mouth: pupMouth(t, "closed"), look: 0 } : { mode: "sleep" });
      break;
    }
    case 7: {
      army(cam, t, out, "stand", (i, r) => ({ expr: r < 3 ? "shock" : "stern", tilt: 0 }));
      bearAt(cam, out, 999, GX(t), gz, { general: true, mode: "stand", expr: "shock", blink: 0 }, GS);
      const u = clamp01((t - 18.45) / 0.8);
      if (u < 1) for (const x of [-6.4, -3.2, 0, 3.2, 6.4]) {
        const uq = q(u, 20);
        out.fx.push({ key: `puff${uq}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, uq), x, y: D0 + 0.4, z: 5.0, w: 2.2, h: 2.2, soft: true });
      }
      pupAt(cam, out, 0, 0, { mode: "paw", mouth: "closed" });
      break;
    }
    case 8: {
      pupAt(cam, out, 0, 0, { mode: "sit", mouth: pupMouth(t), tilt: 8 * Math.sin(Math.min(1, (t - 20.1) / 0.6) * Math.PI / 2), wag: (t * 2.5) % 1, blink: lidAt(t, 500) });
      army(cam, t, out, "stand", (i, r) => ({ expr: r < 2 ? "confused" : "stern" }));
      bearAt(cam, out, 999, GX(t), gz, { general: true, mode: "stand", expr: "confused", blink: lidAt(t, 999) }, GS);
      break;
    }
    case 9: {
      const sad = t > 24.8;
      army(cam, t, out, "stand", (i) => {
        const look = Math.round(Math.sin(t * 2.2 + hh(i, 6) * 6) * 1.3);
        return sad ? { expr: "sheepish", look: 0 } : { expr: "confused", look: Math.max(-1, Math.min(1, look)) };
      });
      bearAt(cam, out, 999, GX(t), gz, { general: true, mode: "stand", expr: sad ? "sheepish" : "confused", look: sad ? 0 : Math.round(Math.sin(t * 1.7)), blink: lidAt(t, 999) }, GS);
      pupAt(cam, out, 0, 0, { mode: "sit", mouth: "smile", wag: (t * 2.5) % 1, blink: lidAt(t, 500) });
      break;
    }
    case 10: {
      army(cam, t, out, "stand", () => ({ expr: "sheepish" }));
      bearAt(cam, out, 999, GX(t), gz, { general: true, mode: "stand", expr: "sheepish", mouth: genMouth(t, false) === "closed" ? "smile" : genMouth(t, false), blink: lidAt(t, 999), arm: 0.3 }, GS);
      break;
    }
    case 11: {
      // sunset picnic: blankets, a basket, honey; everyone sitting, happy
      const blankets: [number, number, number, string][] = [[0, 1.3, 2.6, "#d23b3b"], [-4.2, 4.5, 3.4, "#3f6fb5"], [4.3, 4.2, 3.4, "#2f8a4f"],
        [-3.2, 9.6, 3.6, "#d23b3b"], [3.6, 9.8, 3.6, "#e0a030"], [0, 6.8, 3.2, "#7b5ac9"], [-7.5, 8, 3.2, "#2f8a4f"], [7.6, 7.6, 3.2, "#3f6fb5"]];
      blankets.forEach(([x, z, s, col], k) =>
        out.fx.push({ key: `blanket${col}`, cw: 512, ch: 512, draw: (p) => fxBlanket(p, col), x, y: D0 + 0.025 + k * 0.001, z, w: s, h: s, flat: true, rot: hh(k, 9) - 0.5 }));
      pupAt(cam, out, 0, 1.15, { mode: "sit", mouth: "tongue", wag: (t * 2.6) % 1, blink: lidAt(t, 500) });
      out.fx.push({ key: "basket", cw: 600, ch: 500, draw: fxBasket, x: 0.62, y: D0 + 0.2, z: 1.5, w: 0.48, h: 0.4 });
      let i = 0;
      blankets.slice(1).forEach(([bx, bz], k) => {
        for (let n = 0; n < 3; n++) {
          const a = (n / 3) * Math.PI * 2 + k, x = bx + Math.cos(a) * 1.1, z = bz + Math.sin(a) * 0.9 + 0.3;
          const munch = (t * 1.3 + hh(i, 8)) % 1 < 0.5;
          bearAt(cam, out, i, x, z, { v: i, mode: "sit", expr: "happy", mouth: munch ? "o" : "smile", blink: lidAt(t, i) }, BS * 0.95, 0.8);
          i++;
        }
        out.fx.push({ key: "honey", cw: 400, ch: 400, draw: fxHoney, x: bx, y: D0 + 0.22, z: bz, w: 0.45, h: 0.45 });
      });
      bearAt(cam, out, 999, -2.4, 3.6, { general: true, mode: "sit", expr: "happy", mouth: "smile", blink: lidAt(t, 999) }, GS * 0.92, 0.8);
      break;
    }
    case 12: {
      army(cam, t, out, "march", () => ({ expr: "stern" }));
      bearAt(cam, out, 999, 0, gz, { general: true, mode: "march", phase: q(marchPh(t), 60), expr: "stern", blink: lidAt(t, 999) }, GS);
      break;
    }
    case 13: ending(cam, t, out); break;
  }
  return out;
};

// ---------------- the ending: likes, comments and shares build the puppy's army ----------------
const MS = 1.9;
const popS = (t: number, t0: number, d = 0.35) => {
  const u = clamp01((t - t0) / d);
  if (u <= 0) return 0;
  const x = u - 1;
  return 1 + 2.70158 * x * x * x + 1.70158 * x * x; // ease-out-back
};
const icon = (out: Stage, kind: "like" | "comment" | "share", t: number, t0: number, x: number, y: number, z: number, w: number) => {
  const k = popS(t, t0) * (1 - smooth((t - t0 - 2.2) / 0.3));
  if (k <= 0.01) return;
  out.fx.push({ key: `icon${kind}`, cw: 300, ch: 300, draw: (p) => fxIcon(p, kind), x, y: y + 0.05 * Math.sin(t * 4), z, w: w * k, h: w * k });
};
const PUPS: [number, number, number][] = [[0.55, 0.3, 34.55], [-0.55, 0.3, 34.85], [1.05, 0.6, 35.15], [-1.05, 0.6, 35.45]];
const ending = (cam: CamInfo, t: number, out: Stage) => {
  const waving = t > 41.4;
  pupAt(cam, out, 0, 0, { mode: waving ? "paw" : "sit", mouth: pupMouth(t, t < 33.7 ? "closed" : "smile"), wag: (t * 2.6) % 1, blink: lidAt(t, 500), tilt: t < 33.7 ? 6 : 0 });
  PUPS.forEach(([x, z, t0], k) => {
    const sc = popS(t, t0);
    if (sc <= 0.01) return;
    const o: PupOpts = { mode: waving && k % 2 ? "paw" : "sit", v: k + 1, mouth: "tongue", wag: (t * 2.4 + k * 0.3) % 1, blink: lidAt(t, 510 + k) };
    out.places.push(custom(cam, "pup", o as Record<string, unknown>, x, D0, z, (p, light) => puppy(p, o, light), PS * sc));
    blob(out, x, D0, z, 0.5 * sc);
  });
  icon(out, "like", t, 34.2, 0, 1.2, 0.6, 0.42);
  // the mech drops in on "mech"
  const t0 = 37.95, t1 = 38.35;
  if (t > t0) {
    const u = clamp01((t - t0) / (t1 - t0)), y = 14 * (1 - u * u);
    const o = { glow: t > 38.6 ? 1 : 0, arm: waving ? q(smooth((t - 41.5) / 0.4), 10) : 0 };
    out.places.push(custom(cam, "mech", o, 0, D0 + y, 2.5, (p, light) => mech(p, o, light), MS));
    if (u >= 1) {
      blob(out, 0, D0, 2.5, 2.6);
      const v = clamp01((t - t1) / 0.9);
      if (v < 1) for (const dx of [-1.4, 0, 1.4]) { const vq = q(v, 20); out.fx.push({ key: `puff${vq}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, vq), x: dx, y: D0 + 0.45, z: 2.2, w: 2.0, h: 2.0, soft: true }); }
    }
  }
  icon(out, "comment", t, 36.6, 1.3, 3.0, 2.0, 0.9);
  // the jet: a pass left to right on "fighter jet", then a far lap behind them
  icon(out, "share", t, 39.1, 1.4, 4.3, 3.0, 0.9);
  const pass = (ta: number, tb: number, x0: number, x1: number, y: number, z: number, w: number) => {
    const u = (t - ta) / (tb - ta);
    if (u < 0 || u > 1) return;
    const x = x0 + (x1 - x0) * u, dir = Math.sign(x0 - x1), flame = Math.floor(t * 20) % 2;
    out.fx.push({ key: `jet${flame}`, cw: 600, ch: 300, draw: (p) => fxJet(p, flame), x, y, z, w: w * dir, h: Math.abs(w) / 2, rot: -0.06 * dir });
    for (let k = 1; k <= 9; k++) {
      const xx = x + dir * k * 0.42 * Math.abs(w) / 2.2, a = 1 - k / 10;
      out.fx.push({ key: `trail`, cw: 300, ch: 300, draw: (p) => fxPuff(p, 0.25), x: xx, y: y + 0.02 * k, z, w: 0.5 * a + 0.15, h: 0.5 * a + 0.15, soft: true });
    }
  };
  pass(39.6, 42.0, 5.2, -5.2, 4.9, 4.2, 3.6);
  pass(42.0, 44.4, -14, 14, 9, 22, 2.4);
};

const houses: Film["houses"] = [];
// backdrop behind the army (+z), behind the puppy (-z) and along both sides, fronts facing the plaza
for (let k = 0; k < 6; k++) houses.push([-20 + k * 8, 52, Math.PI, 7, 8, [7, 8.4, 9.8][k % 3], k]);
for (let k = 0; k < 6; k++) houses.push([-20 + k * 8, -26, 0, 7, 8, [8.4, 7, 9.8][k % 3], k + 3]);
for (const s of [-1, 1]) for (let k = 0; k < 7; k++) houses.push([s * 24, -16 + k * 9, s > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, [7, 9.8, 8.4][k % 3], k + (s > 0 ? 2 : 5)]);
const trees: Film["trees"] = [];
for (let k = 0; k < 10; k++) trees.push([["tree_oak", "tree_fat", "tree-high-round", "tree_cone"][k % 4], (k % 2 ? 1 : -1) * (17 + hh(k) * 3), -12 + k * 5.5, 6 + hh(k, 2) * 3]);
for (let k = 0; k < 6; k++) trees.push(["plant_bushLarge", -15 + k * 6, 45 + hh(k, 3) * 2, 1.6]);

export const BEARS: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, houses, trees,
  plaza: [-17, 17, -18, 46],
};
export const BEARS_FRAMES = TOTAL;
