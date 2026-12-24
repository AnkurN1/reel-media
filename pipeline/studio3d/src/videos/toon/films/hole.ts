// Curiosity "what if": jumping into a hole through the whole Earth (sample for the facts track).
// Facts used (checked): deepest borehole ~12.2 km (Kola) = ~0.2% of the 6,371 km radius; mantle ~2,900 km thick; fall time ~38-42 min
// (uniform-density estimate 42 min); top speed at the centre ~7.9 km/s = ~28,000 km/h ("almost 30,000"); inner core ~5,200 C vs the
// Sun's surface ~5,500 C ("about as hot"); gravity is zero at the centre (weightless); without drag you oscillate forever, with air
// drag you settle at the centre.
// Look: plaza with a round hole + warning sign; a giant Earth cross-section card (space background) the hero falls down.
// VISUAL_FX: #1 emissive glowing core / hole rim lights + bloom, #3 procedural textures (cross-section, signs), #9 particles (speed
// streaks, embers near the core, sparkles), #10 god rays on the "other side" golden scene, #2 alpha grass tufts.
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, q, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, person, blob, lidAt, Who } from "../cast";
import { Pen, Outfit, Expr, MouthK } from "../toon";
import { V } from "../build";
import { ctex } from "../paint";
import { Flow } from "../fx/particles";
import { GodRays } from "../fx/godrays";
import { Tufts } from "../fx/grass";
import VO from "./data/hole.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const L = VO.lines.map((l) => l.start);
const F = (t: number) => Math.round(t * FPS);

const HOLE: V3 = [0, D0, 3.5], HOLE2: V3 = [24, D0, 3.5];
const EC = { x: -40, y: 14, z: 20, R: 8 };          // Earth cross-section card centre and radius (card is 2.2R square)
const JUMP = L[3] + 1.4;                            // hero leaves the ground
const FALL_A = L[4] - 0.1, CENTRE = L[5] + 0.6, POP = L[7] + 2.4, BACK = L[9] + 0.3;

const ST: [number, number][] = [
  [1, 0], [2, L[1] - 0.1], [3, L[1] + 4.4], [4, L[2] - 0.1], [5, L[3] - 0.1], [6, FALL_A], [7, L[5] - 0.1], [8, L[6] - 0.1],
  [9, L[7] - 0.1], [10, POP - 0.5], [11, L[8] - 0.1], [12, L[9] - 0.1], [13, L[10] - 0.1],
];
const GOLD = new Set([10, 11, 13]);
const SHOTS: ShotDef[] = ST.map(([id, t0], i) => ({ id, a: F(t0), b: i + 1 < ST.length ? F(ST[i + 1][1]) : TOTAL, light: GOLD.has(id) ? "golden" : "day",
  ...(GOLD.has(id) ? { sunAz: 150, sunEl: 28 } : {}) }));
const SA: Record<number, number> = {}; for (const s of SHOTS) SA[s.id] = s.a;
const XFADE: Record<number, number> = { 13: 10 };

// ---------------- drawing ----------------
type P2 = [number, number];
const INK = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, px: number, col = "#2c2733", stroke = 0) => {
  const g = p.g; g.font = `bold ${px}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  if (stroke) { g.lineWidth = stroke; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
};
/** Earth cross-section on a space background (2048 x 2048); notch = 0..1 shows the 12 km borehole marker */
const fxEarth = (p: Pen, notch: number, path: number) => {
  const g = p.g, C = 1024, R = 930;
  g.fillStyle = "#0e1230"; g.fillRect(0, 0, 2048, 2048);
  for (let k = 0; k < 260; k++) { const x = (k * 733) % 2048, y = (k * 1291) % 2048; g.fillStyle = k % 7 ? "rgba(255,255,255,0.6)" : "#fff6c0"; g.fillRect(x, y, k % 5 ? 3 : 6, k % 5 ? 3 : 6); }
  const ring = (r: number, col: string) => { g.beginPath(); g.arc(C, C, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); };
  ring(R, "#3a8fd0");                                         // oceans/surface
  g.save(); g.beginPath(); g.arc(C, C, R, 0, Math.PI * 2); g.clip();
  g.fillStyle = "#5fae4a"; for (const [x, y, rx, ry] of [[700, 160, 260, 120], [1400, 260, 220, 140], [300, 900, 120, 260], [1780, 1100, 130, 220], [1300, 1880, 300, 120]] as number[][]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
  g.restore();
  ring(R - 26, "#8a5a35");                                    // crust (exaggerated)
  ring(R - 60, "#e0582f");                                    // mantle
  const gm = g.createRadialGradient(C, C, 0, C, C, R - 60); gm.addColorStop(0.45, "rgba(255,150,60,0.0)"); gm.addColorStop(1, "rgba(150,30,20,0.35)");
  g.fillStyle = gm; g.beginPath(); g.arc(C, C, R - 64, 0, 7); g.fill();
  ring(R * 0.55, "#ff9a2a");                                  // outer core
  ring(R * 0.19, "#fff0a0");                                  // inner core
  const gc = g.createRadialGradient(C, C, 0, C, C, R * 0.3); gc.addColorStop(0, "rgba(255,255,255,0.9)"); gc.addColorStop(1, "rgba(255,240,160,0)");
  g.fillStyle = gc; g.beginPath(); g.arc(C, C, R * 0.3, 0, 7); g.fill();
  // the hole
  g.fillStyle = "#1a1014"; g.fillRect(C - 26, C - R - 10, 52, 2 * R + 20); g.strokeStyle = "#ffd34a"; g.lineWidth = 4; g.strokeRect(C - 26, C - R - 10, 52, 2 * R + 20);
  // labels
  txt(p, "CRUST", C + 300, C - R + 70, 46, "#ffffff", 9);
  txt(p, "MANTLE", C + 330, C - 560, 64, "#ffffff", 10);
  txt(p, "OUTER CORE", C + 250, C - 290, 56, "#ffffff", 10);
  txt(p, "INNER CORE", C, C + 250, 50, "#7a3a0a", 0);
  if (notch > 0) {
    g.globalAlpha = Math.min(1, notch);
    g.fillStyle = "#ff3a3a"; g.fillRect(C - 70, C - R - 6, 140, 18);
    txt(p, "12 km", C - 210, C - R - 50, 60, "#ff6a6a", 10);
    g.strokeStyle = "#ff6a6a"; g.lineWidth = 8; g.beginPath(); g.moveTo(C - 150, C - R - 40); g.lineTo(C - 70, C - R); g.stroke();
    g.globalAlpha = 1;
  }
  if (path > 0) {   // oscillation arrows
    g.strokeStyle = "#7affc0"; g.lineWidth = 16; g.setLineDash([40, 30]);
    g.beginPath(); g.moveTo(C + 80, C - R + 40); g.lineTo(C + 80, C - R + 40 + (2 * R - 80) * Math.min(1, path)); g.stroke();
    g.beginPath(); g.moveTo(C - 80, C + R - 40); g.lineTo(C - 80, C + R - 40 - (2 * R - 80) * Math.min(1, Math.max(0, path - 0.3) / 0.7)); g.stroke();
    g.setLineDash([]);
  }
};
const fxSign = (p: Pen, line1: string, line2: string, col: string) => {   // 400 x 300
  p.stroke([[200, 300], [200, 150]], 18, "#6b4a2a");
  p.poly([[20, 20], [380, 20], [380, 170], [20, 170]], "#ffd34a", 8);
  for (let k = 0; k < 8; k++) p.poly([[20 + k * 46, 20], [43 + k * 46, 20], [20 + k * 46 + 10, 34], [20 + k * 46 - 13, 34]], INK, 0);
  txt(p, line1, 200, 82, 40, col); txt(p, line2, 200, 132, 30, INK);
};
const fxPalm = (p: Pen) => {   // 300 x 600
  const pts: P2[] = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([150 + Math.sin(u * 2) * 30, 600 - u * 420]); }
  p.stroke(pts, 34, INK); p.stroke(pts, 24, "#a8743a");
  for (let k = 0; k < 6; k++) { const a = -Math.PI + (k / 5) * Math.PI; const e: P2 = [175 + Math.cos(a) * 130, 180 + Math.sin(a) * 60 + 40]; p.stroke([[175, 180], [(175 + e[0]) / 2, 150], e], 26, "#3f9a4a"); }
};
const fxStreak = (p: Pen, u: number) => { for (let k = 0; k < 7; k++) { const x = 30 + k * 40, y0 = ((k * 97 + u * 900) % 600); p.stroke([[x, y0], [x, y0 + 120]], 6, "rgba(255,255,255,0.8)"); } };   // 300 x 600
const fxBurst = (p: Pen, u: number) => {
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, r0 = 40 + 90 * u, r1 = r0 + 50 * (1 - u);
    p.stroke([[150 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], 14 * (1 - 0.6 * u), "#ffd34a");
  }
};

// ---------------- set + VISUAL_FX ----------------
type FxSet = { embers: Flow; spark: Flow; rays: GodRays; tufts: Tufts; rims: THREE.MeshStandardMaterial[] };
const SETS: FxSet[] = [];
const build = (root: THREE.Group) => {
  const rims: THREE.MeshStandardMaterial[] = [];
  for (const h of [HOLE, HOLE2]) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40), new THREE.MeshBasicMaterial({ color: "#120c10" }));
    disc.rotation.x = -Math.PI / 2; disc.position.set(h[0], D0 + 0.012, h[2]); root.add(disc);
    const rm = new THREE.MeshStandardMaterial({ color: "#ffd34a", emissive: new THREE.Color("#ffb020"), emissiveIntensity: 1.2 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.07, 8, 48), rm); rim.rotation.x = -Math.PI / 2; rim.position.set(h[0], D0 + 0.04, h[2]); root.add(rim);
    rims.push(rm);
  }
  const spots: [number, number, number][] = [];
  for (let k = 0; k < 26; k++) { const a = k * 2.39996, r = 2.4 + (k % 5) * 0.5; spots.push([Math.cos(a) * r * 1.3, 3.5 + Math.sin(a) * r * 0.9, 0.22 + (k % 3) * 0.08]); }
  const tufts = new Tufts(4, spots.filter(([x, z]) => Math.hypot(x, z - 3.5) > 1.8 && z > 0.5)); root.add(tufts.group);
  const embers = new Flow({ seed: 5, n: 200, box: [EC.x - 3, EC.x + 3, EC.y - 3, EC.y + 3, EC.z - 0.6, EC.z - 0.2], life: 2.5, speed: 0.4, drift: [0, 0.3, 0], size: 0.07, color: "#ffb060", glow: 2.2 });
  const spark = new Flow({ seed: 9, n: 140, box: [HOLE2[0] - 1.5, HOLE2[0] + 1.5, D0, D0 + 3, HOLE2[2] - 1.5, HOLE2[2] + 1.5], life: 2, speed: 0.4, drift: [0, 0.5, 0], size: 0.05, color: "#fff2b0", glow: 2.4 });
  root.add(embers.pts, spark.pts);
  const rays = new GodRays(V(HOLE2[0] + 3, 7, 9), V(HOLE2[0], D0 + 0.5, HOLE2[2]), { n: 5, width: 1.3, opacity: 0.32, spread: 0.5, color: "#ffe2a8" }); root.add(rays.group);
  SETS.push({ embers, spark, rays, tufts, rims });
};
const pose = (id: number, t: number) => {
  for (const S of SETS) {
    S.tufts.update(t);
    S.embers.update(t, id >= 6 && id <= 8 ? 1 : id === 12 ? 0.6 : 0);
    S.spark.update(t, id === 10 ? clamp01((t - POP) / 0.3) : id === 11 || id === 13 ? 0.7 : 0);
    S.rays.update(t, GOLD.has(id) ? 0.7 : 0);
    for (const m of S.rims) m.emissiveIntensity = 1.0 + 0.4 * Math.sin(t * 4);
  }
};

// ---------------- where the hero is in the cross-section (y on the card) ----------------
const heroY = (t: number) => {   // card-space y of the hero: top = EC.y + R, centre = EC.y, bottom = EC.y - R
  if (t < FALL_A) return EC.y + EC.R;
  if (t < CENTRE) { const u = (t - FALL_A) / (CENTRE - FALL_A); return EC.y + EC.R * (1 - (1 - Math.cos(u * Math.PI / 2))); }
  if (t < L[7] - 0.1) return EC.y + 0.25 * Math.sin((t - CENTRE) * 1.3);
  if (t < BACK) return EC.y - EC.R;
  const u = clamp01((t - BACK) / 6); return EC.y - EC.R * Math.cos(u * Math.PI * 3) * (1 - u);
};

// ---------------- cameras ----------------
const P_HERO: V3 = [HOLE[0] - 1.6, D0, HOLE[2] - 0.6];
const heroEye = (): V3 => [P_HERO[0], 1.55, P_HERO[2]];
const CU = (e: V3, f: number, f0: number, punch = 0) => dolly([e[0], e[1] + 0.03, e[2] - 1.6], e, pushK(f, f0, 0.002, punch, 18), { fov: 36 });
const cardCam = (y: number, dist: number, fov = 46): ReturnType<typeof dolly> => dolly([EC.x, y, EC.z - dist], [EC.x, y, EC.z], 1, { fov });
const CAMS: Record<number, Key[]> = {
  1: [{ f: SA[1], s: (f) => dolly([1.2, 2.2, -4.5], [0, 0.6, 3.5], pushK(f, SA[1], 0.0016), { fov: 58 }) }],
  2: [{ f: SA[2], s: (f) => { const v = clamp01((T(f) - L[1] - 1.2) / 2.5), u = v * v * (3 - 2 * v); return cardCam(EC.y + u * (EC.R - 1.2), 18 - 13 * u, 50); } }],
  3: [{ f: SA[3], s: (f) => cardCam(EC.y + EC.R - 1.2, 5 + 0.002 * (f - SA[3]), 50) }],
  4: [{ f: SA[4], s: (f) => CU(heroEye(), f, SA[4]) }],
  5: [{ f: SA[5], s: (f) => dolly([HOLE[0] + 0.6, 1.6, HOLE[2] - 4.4], [HOLE[0] - 0.6, 0.6, HOLE[2]], pushK(f, SA[5], 0.0014), { fov: 56 }) }],
  6: [{ f: SA[6], s: (f) => cardCam(heroY(T(f)) - 0.5, 6.5, 48) }],
  7: [{ f: SA[7], s: (f) => cardCam(heroY(T(f)), 5 + 6 * clamp01((T(f) - L[5] - 1.5) / 3), 48) }],
  8: [{ f: SA[8], s: (f) => cardCam(EC.y, 3.2 - 0.002 * (f - SA[8]), 44) }],
  9: [{ f: SA[9], s: (f) => { const u = clamp01((T(f) - L[7]) / 2.4); return cardCam(EC.y - EC.R * u * u * (3 - 2 * u) - 0.4, 6.5, 48); } }],
  10: [{ f: SA[10], s: (f) => dolly([HOLE2[0] + 0.8, 1.7, HOLE2[2] - 5.0], [HOLE2[0], 1.0, HOLE2[2]], pushK(f, SA[10], 0.0014), { fov: 56 }) }],
  11: [{ f: SA[11], s: (f) => CU([HOLE2[0] - 0.4, D0 + 1.0 + 1.55, HOLE2[2]], f, SA[11], 0.008) }],
  12: [{ f: SA[12], s: (f) => cardCam(EC.y, 17 - 0.003 * (f - SA[12]), 50) }],
  13: [{ f: SA[13], s: (f) => dolly([HOLE2[0] + 0.6, 2.0, HOLE2[2] - 6.5], [HOLE2[0] - 0.4, 1.3, HOLE2[2] + 2], pushK(f, SA[13], 0.0010), { fov: 60 }) }],
};
const KICKS: [number, number][] = [[JUMP, 0.4], [CENTRE, 0.5], [POP, 0.6]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: SA[1], cInf: 0 }, { f: SA[2], cInf: 0 }, { f: SA[3], cInf: 0 }, { f: SA[4], cInf: 13, focus: heroEye }, { f: SA[5], cInf: 0 }, { f: SA[6], cInf: 0 },
  { f: SA[7], cInf: 0 }, { f: SA[8], cInf: 0 }, { f: SA[9], cInf: 0 }, { f: SA[10], cInf: 0 }, { f: SA[11], cInf: 13, focus: () => [HOLE2[0] - 0.4, D0 + 2.55, HOLE2[2]] },
  { f: SA[12], cInf: 0 }, { f: SA[13], cInf: 0 },
];

// ---------------- cast ----------------
const HERO: Outfit = { jacket: "#e0573a", pants: "#3b4f8a", boots: "#2c2733", hat: "cap", cap: "#2f8fd0", skin: "#e8b48a" };
const mouthFor = (t: number, rest: MouthK): MouthK => { const a = talkAt(VV, "traveler", t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const stage = (id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const who = { i: 21, o: HERO, okey: "hero" } as Who;
  // plaza: hole sign
  out.fx.push({ key: "sign1", cw: 400, ch: 300, draw: (p) => fxSign(p, "DANGER!", "HOLE TO THE OTHER SIDE", "#e0303a"), x: HOLE[0] + 2.0, y: D0 + 0.75, z: HOLE[2] + 1.2, w: 1.4, h: 1.05 });
  out.fx.push({ key: "sign2", cw: 400, ch: 300, draw: (p) => fxSign(p, "WELCOME!", "YOU MADE IT THROUGH", "#2f9f5a"), x: HOLE2[0] + 2.0, y: D0 + 0.75, z: HOLE2[2] + 1.2, w: 1.4, h: 1.05 });
  for (const [dx, dz] of [[-3.2, 3.5], [3.6, 4.2], [-4.6, 0.5]]) out.fx.push({ key: "palm", cw: 300, ch: 600, draw: fxPalm, x: HOLE2[0] + dx, y: D0 + 2.2, z: HOLE2[2] + dz, w: 2.2, h: 4.4 });
  if (id <= 5) {
    // hero at the hole: walks up (1), looks down nervously, jumps (5)
    const j = clamp01((t - JUMP) / 0.9);
    const x = P_HERO[0] + 1.6 * clamp01((t - (JUMP - 0.4)) / 0.5), y = D0 + (j < 0.25 ? 0.5 * Math.sin(j / 0.25 * Math.PI / 2) : 0.5 - 4.0 * (j - 0.25) * (j - 0.25) * 8);
    const ex: Expr = id === 1 ? "neutral" : t < L[3] ? "nervous" : t < JUMP ? "grin" : "shock";
    if (y > D0 - 1.8) {
      out.places.push(person(cam, who, x, Math.max(y, D0 - 1.8), P_HERO[2] + 0.6 * clamp01((t - (JUMP - 0.4)) / 0.5), { side: false, mirror: false },
        { mode: j > 0.05 ? "fall" : "stand", expr: ex, mouth: mouthFor(t, ex === "grin" ? "grin" : ex === "shock" ? "O" : "wave"), blink: lidAt(t, 21), facing: 1, look: t > L[2] && t < L[3] ? 0.6 : 0 }, {}));
      if (j <= 0.05) blob(out, x, D0, P_HERO[2]);
    }
  }
  // cross-section shots
  if (id === 2 || id === 3 || (id >= 6 && id <= 9) || id === 12) {
    const notch = id === 2 || id === 3 ? q(clamp01((t - (L[1] + 3.6)) / 0.4), 8) : 0;
    const path = id === 12 ? q(clamp01((t - L[9] - 0.3) / 3.5), 16) : 0;
    out.fx.push({ key: `earth|${notch}|${path}`, cw: 2048, ch: 2048, draw: (p) => fxEarth(p, notch, path), x: EC.x, y: EC.y, z: EC.z, w: EC.R * 2.2, h: EC.R * 2.2 });
    if (id >= 6 && id !== 12 || (id === 12 && t > L[9] + 0.3)) {
      const hy = heroY(t);
      const weight = id === 8;
      out.places.push(person(cam, who, EC.x, hy - 0.35, EC.z - 0.25, { side: false, mirror: false },
        { mode: weight ? "stand" : "fall", expr: weight ? "laugh" : id === 7 ? "shock" : "nervous", mouth: weight ? "laugh" : "O", blink: lidAt(t, 21), facing: 1, wave: weight ? q(0.9, 20) : undefined }, {}, 0.42));
      if (id === 6 || id === 7 || id === 9) { const u = q((t * 1.7) % 1, 24); out.fx.push({ key: `streak${u}`, cw: 300, ch: 600, draw: (p) => fxStreak(p, u), x: EC.x, y: hy + 0.2, z: EC.z - 0.3, w: 0.9, h: 1.8 }); }
    }
  }
  // the other side
  if (id === 10 || id === 11 || id === 13) {
    const pop = clamp01((t - POP) / 0.5);
    const y = id === 10 ? D0 - 1.6 + 2.4 * Math.sin(pop * Math.PI * 0.62) : D0 + 1.0;
    const hx = HOLE2[0] - 0.4;
    if (y > D0 - 1.5) out.places.push(person(cam, who, hx, y, HOLE2[2], { side: false, mirror: false },
      { mode: id === 13 ? "stand" : "fall", expr: id === 11 ? "nervous" : id === 13 ? "grin" : "shock", mouth: mouthFor(t, id === 13 ? "grin" : "O"), blink: lidAt(t, 21), facing: -1, look: id === 11 ? q(Math.sin(t * 3), 4) : 0,
        wave: id === 13 ? q(0.9, 20) : undefined }, {}));
    const u = (t - POP) / 0.7;
    if (u > 0 && u < 1) { const uq = q(u, 24); out.fx.push({ key: `burst${uq}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, uq), x: HOLE2[0], y: D0 + 1.2, z: HOLE2[2] - 0.3, w: 2.2, h: 2.2 }); }
  }
  return out;
};

const houses: Film["houses"] = [];
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, 14, Math.PI, 7, 8, [7, 9.8, 8.4][k % 3], k]);
for (let k = 0; k < 4; k++) houses.push([16 + k * 8, 14, Math.PI, 7, 8, [8.4, 7, 9.8][k % 3], k + 3]);
const trees: Film["trees"] = [["tree_oak", -7, 7, 6.5], ["tree_fat", 7.5, 7.5, 6], ["plant_bushLarge", -4.5, 5, 1.3], ["plant_bushLarge", 4.6, 5.2, 1.3]];

export const HOLEFILM: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), pose, houses, trees,
  plaza: [-10, 34, -6, 10],
};
export const HOLE_FRAMES = TOTAL;
