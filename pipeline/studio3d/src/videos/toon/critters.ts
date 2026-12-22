// Our own critters + effect cards in the house style (flat fills, soft crescent shading away from the light,
// plum ink outlines, deadpan dot eyes, no catchlights). Design space 600 x 1000, soles at y = 975 (same as toon.ts).
import { Pen, INK, shade } from "./toon";

type P2 = [number, number];
const TAU = Math.PI * 2;
const rad = (d: number) => (d * Math.PI) / 180;
const E = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 48): P2[] => {
  const pts: P2[] = [], r = rad(rot);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};
/** filled, crescent-shaded shape with a thick-thin ink rim weighted away from the light */
const body = (p: Pen, pts: P2[], col: string, light: number, R: number, ink = 11) => {
  p.shadedFill(pts, col, shade(col, 0.72), light, R, 0.45, 0.95, 1.25);
  p.inkRing(pts, ink, light + Math.PI, 0.5);
};
const flat = (p: Pen, pts: P2[], col: string) => p.poly(pts, col, 0);

// ---------------- bears ----------------
export const FUR = ["#8a5a35", "#7a4c2c", "#9b6b41", "#6d4528", "#a3714a"];
export type BearMode = "march" | "stand" | "sit" | "run" | "shout";
export type BearExpr = "stern" | "happy" | "shock" | "confused" | "dazed" | "sheepish" | "neutral";
export type BearMouth = "closed" | "smile" | "o" | "O" | "roar";
export type BearOpts = {
  v?: number; mode?: BearMode; phase?: number; expr?: BearExpr; mouth?: BearMouth; look?: number; blink?: number;
  general?: boolean; arm?: number; tilt?: number; fur?: string; belly?: string;
};
export const bear = (p: Pen, o: BearOpts, light: number) => {
  const { v = 0, mode = "stand", phase = 0, expr = "neutral", look = 0, blink = 0, general = false, arm = 0, tilt = 0 } = o;
  const fur = o.fur ?? FUR[v % FUR.length], belly = o.belly ?? "#e6c294", inner = "#d8968a";
  const mouthK: BearMouth = o.mouth ?? (expr === "happy" || expr === "sheepish" ? "smile" : expr === "shock" ? "O" : "closed");
  const step = mode === "march" || mode === "run";
  const s1 = Math.sin(TAU * phase), bob = step ? (mode === "run" ? 16 : 10) * Math.cos(2 * TAU * phase) : 0;
  const sit = mode === "sit";
  const by = sit ? 120 : 0; // the whole upper body drops when sitting
  p.rot = tilt ? [rad(tilt), 300, 975] : null;
  // legs (behind body)
  const lift = mode === "run" ? 70 : 42;
  for (const s of [-1, 1]) {
    if (sit) {
      const fx = 300 + s * 120, fy = 935;
      body(p, E(fx, fy - 30, 60, 48), fur, light, 60);
      flat(p, E(fx, fy - 26, 30, 24), belly);
    } else {
      const up = step ? lift * Math.max(0, s * s1) : 0;
      const lx = 300 + s * 82, top = 790 + bob;
      body(p, [[lx - 52, top], [lx + 52, top], [lx + 50, 950 - up], [lx - 50, 950 - up]], fur, light, 80);
      body(p, E(lx, 952 - up, 64, 30), shade(fur, 0.85), light, 64);
    }
  }
  // arms behind the body (swinging opposite to legs)
  const sh = (s: number): P2 => [300 + s * 148, 560 + by + bob];
  const armTo = (s: number): P2 => {
    if (mode === "shout" && s === 1) return [300 + 190, 300 + by + bob];
    if (arm && s === 1) return [300 + 205, 420 + by + bob - 120 * arm];
    if (sit) return [300 + s * 175, 780 + by];
    const sw = step ? -s * s1 * (mode === "run" ? 75 : 50) : 0;
    return [300 + s * 185, 760 + by + bob + sw * 0.3 - Math.abs(sw) * 0.2];
  };
  for (const s of [-1, 1]) {
    const a = sh(s), b = armTo(s);
    p.line([a, b], fur, 78);
    body(p, E(b[0], b[1], 42, 38), shade(fur, 0.9), light, 42, 9);
  }
  // torso + belly
  const cy = 650 + by + bob;
  body(p, E(300, cy, 178, 205), fur, light, 205);
  flat(p, E(300, cy + 35, 108, 140), belly);
  if (general) {
    // sash + medals
    p.band([[170, cy - 150], [420, cy + 150]], "#c0353a", 34, 5);
    for (const [mx, my] of [[355, cy - 70], [395, cy - 40]] as P2[]) { p.ell(mx, my, 16, 16, "#f0c34a", 6); p.stroke([[mx, my - 16], [mx, my - 40]], 10, "#3f6fb5"); }
  }
  // head
  const hx = 300 + look * 12, hy = 335 + by + bob;
  for (const s of [-1, 1]) { body(p, E(hx + s * 118, hy - 105, 50, 48), fur, light, 50); flat(p, E(hx + s * 118, hy - 100, 26, 24), inner); }
  body(p, E(hx, hy, 155, 138), fur, light, 155);
  const mx = hx + look * 22, my = hy + 55;
  flat(p, E(mx, my, 74, 54), belly);
  p.ell(mx, my - 22, 25, 17, INK, 0); // nose
  // eyes
  const ey = hy - 18;
  for (const s of [-1, 1]) {
    const ex = hx + s * 56 + look * 26;
    if (blink >= 1 || expr === "happy") p.arc(ex, ey + 4, 15, 10, 200, 340, 7);
    else if (expr === "dazed") { for (let k = 0; k < 2; k++) p.arc(ex, ey, 14 - k * 7, 14 - k * 7, 0, 300, 5); }
    else if (expr === "shock") { p.ell(ex, ey, 22, 24, "#ffffff", 6); p.dot(ex + look * 6, ey + 2, 8); }
    else { p.ell(ex + look * 4, ey, 11, blink > 0 ? 5 : 13, INK, 0); }
    // brows
    const bk = expr === "stern" ? 1 : expr === "confused" ? (s > 0 ? -1 : 0.6) : expr === "sheepish" ? -0.8 : expr === "shock" ? -1.4 : 0;
    p.stroke([[ex - s * 22, ey - 36 + bk * 12], [ex + s * 20, ey - 40 - bk * 6]], 9);
  }
  // mouth
  const my2 = my + 18;
  switch (mouthK) {
    case "closed": p.stroke([[mx - 22, my2 - 2], [mx - 10, my2 + 6], [mx, my2], [mx + 10, my2 + 6], [mx + 22, my2 - 2]], 6); break;
    case "smile": p.arc(mx, my2 - 8, 28, 16, 20, 160, 7); break;
    case "o": p.ell(mx, my2 + 4, 12, 14, "#5a1e28", 6); break;
    case "O": p.ell(mx, my2 + 10, 22, 26, "#5a1e28", 7); p.ell(mx, my2 + 22, 12, 8, "#e86e78", 0); break;
    case "roar": {
      p.ell(mx, my2 + 16, 40, 34, "#5a1e28", 7);
      for (const s of [-1, 1]) p.poly([[mx + s * 26, my2 - 6], [mx + s * 16, my2 - 6], [mx + s * 21, my2 + 10]], "#ffffff", 3);
      p.ell(mx, my2 + 34, 20, 9, "#e86e78", 0);
      break;
    }
  }
  if (general) {
    // red kepi with a gold star
    const cx = hx, ctop = hy - 205;
    p.poly([[cx - 92, ctop + 90], [cx + 92, ctop + 90], [cx + 78, ctop], [cx - 78, ctop]], "#c0353a", 10);
    p.poly([[cx - 112, ctop + 92], [cx + 112, ctop + 92], [cx + 100, ctop + 112], [cx - 100, ctop + 112]], "#3a2a2a", 8);
    const st: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 13 : 30, a = -Math.PI / 2 + (k * Math.PI) / 5; st.push([cx + r * Math.cos(a), ctop + 46 + r * Math.sin(a)]); }
    p.poly(st, "#f0c34a", 5);
  }
  if (expr === "confused") { p.stroke([[hx + 170, hy - 170], [hx + 190, hy - 200], [hx + 212, hy - 182], [hx + 196, hy - 150], [hx + 196, hy - 130]], 9); p.dot(hx + 196, hy - 108, 7); }
  p.rot = null;
};

// ---------------- puppy ----------------
export type PupMode = "sit" | "sleep" | "paw" | "stand";
export type PupOpts = { mode?: PupMode; mouth?: "closed" | "smile" | "o" | "O" | "tongue"; look?: number; blink?: number; wag?: number; tilt?: number; v?: number };
const COATS: [string, string, string][] = [["#f6ead6", "#b8743f", "#9a5a30"], ["#e8c08a", "#8a5a30", "#6e4426"], ["#f2f2ee", "#3a3a40", "#2e2e34"], ["#d9a36a", "#f6ead6", "#a8662f"], ["#bfb3a8", "#6a5a50", "#58483f"]];
export const puppy = (p: Pen, o: PupOpts, light: number) => {
  const { mode = "sit", look = 0, blink = 0, wag = 0, tilt = 0, v = 0 } = o;
  const [coat, patch, ear] = COATS[v % COATS.length];
  const mouthK = o.mouth ?? "smile";
  if (mode === "sleep") {
    // curled up loaf, eyes shut, head on paws
    body(p, E(300, 860, 230, 110), coat, light, 230);
    flat(p, E(380, 830, 70, 45, 15), patch);
    body(p, E(520, 880, 55, 30, -20), coat, light, 55); // tail curled round
    body(p, E(185, 830, 130, 110), coat, light, 130); // head
    body(p, E(110, 800, 48, 85, 20), ear, light, 85);
    body(p, E(255, 790, 44, 80, -25), ear, light, 80);
    flat(p, E(170, 880, 60, 36), "#fbf4ea");
    p.ell(155, 862, 14, 10, INK, 0);
    for (const ex of [150, 215]) p.arc(ex, 830, 15, 9, 20, 160, 6);
    for (const x of [140, 220]) body(p, E(x, 930, 50, 26), coat, light, 50, 9); // paws
    return;
  }
  p.rot = tilt ? [rad(tilt), 300, 700] : null;
  // tail wag behind
  const ta = rad(-35 + 30 * Math.sin(TAU * wag));
  body(p, E(300 + 150 * Math.cos(ta - 0.6), 820 + 150 * Math.sin(ta - 0.6), 30, 75, 30 + (ta * 180) / Math.PI), coat, light, 75, 9);
  // hind legs + body
  for (const s of [-1, 1]) body(p, E(300 + s * 125, 915, 80, 55), coat, light, 80);
  body(p, E(300, 790, 160, 170), coat, light, 170);
  flat(p, E(345, 760, 70, 80, 20), patch);
  // front legs
  for (const s of [-1, 1]) {
    if (mode === "paw" && s === 1) {
      p.line([[355, 720], [470, 560]], coat, 66);
      body(p, E(478, 548, 44, 40), coat, light, 44, 9);
    } else {
      p.line([[300 + s * 58, 760], [300 + s * 64, 935]], coat, 66);
      body(p, E(300 + s * 66, 945, 46, 28), coat, light, 46, 9);
    }
  }
  // head
  const hx = 300 + look * 14, hy = 470;
  body(p, E(hx - 150, hy + 10, 58, 105, 18), ear, light, 105);
  body(p, E(hx + 150, hy + 10, 58, 105, -18), ear, light, 105);
  body(p, E(hx, hy, 175, 160), coat, light, 175);
  flat(p, E(hx - 70 + look * 10, hy - 40, 70, 62), patch);
  const mx = hx + look * 26, my = hy + 70;
  flat(p, E(mx, my, 80, 58), "#fffaf2");
  p.ell(mx, my - 26, 28, 20, INK, 0);
  for (const s of [-1, 1]) {
    const ex = hx + s * 66 + look * 28, ey = hy - 15;
    if (blink >= 1) p.arc(ex, ey + 4, 17, 10, 20, 160, 7);
    else p.ell(ex, ey, 17, blink > 0 ? 8 : 21, INK, 0);
    p.stroke([[ex - 18, ey - 42], [ex + 18, ey - 46 + s * 3]], 8);
  }
  const my2 = my + 14;
  switch (mouthK) {
    case "closed": p.stroke([[mx - 22, my2], [mx, my2 + 8], [mx + 22, my2]], 6); break;
    case "smile": p.arc(mx, my2 - 6, 30, 18, 15, 165, 7); break;
    case "tongue": p.arc(mx, my2 - 6, 30, 18, 15, 165, 7); p.ell(mx + 6, my2 + 20, 16, 20, "#e86e78", 6); break;
    case "o": p.ell(mx, my2 + 6, 13, 15, "#5a1e28", 6); break;
    case "O": p.ell(mx, my2 + 12, 24, 28, "#5a1e28", 7); p.ell(mx, my2 + 26, 13, 9, "#e86e78", 0); break;
  }
  p.rot = null;
};

// ---------------- effect cards ----------------
/** "Z z z" drifting up (u 0..1 phase) on a 300 x 300 card */
export const fxZzz = (p: Pen, u: number) => {
  for (let k = 0; k < 3; k++) {
    const a = (u + k / 3) % 1, s = 26 + 40 * a, x = 70 + 160 * a + 18 * Math.sin(a * 7), y = 250 - 210 * a;
    if (a > 0.92) continue;
    p.stroke([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], 7 + 6 * a, "#3a4a7a");
  }
};
/** small bird silhouette flapping (k = 0 up, 1 down) on a 200 x 120 card */
export const fxBird = (p: Pen, k: number) => {
  const w = k ? 30 : -30;
  p.stroke([[20, 60 + w], [70, 64], [100, 74], [130, 64], [180, 60 + w]], 12, "#2c2733");
};
/** crocodile head peeking sideways out of a doorway (open 0..1), snout to screen right, 600 x 400 card */
export const fxCroc = (p: Pen, open: number) => {
  const g = "#4f9a3c", gd = "#3c7a2e", belly = "#c9d98a", a = rad(18 * open);
  // lower jaw
  p.rot = [a, 120, 250];
  p.poly([[60, 240], [560, 250], [575, 280], [80, 300]], belly, 9);
  for (let x = 140; x < 560; x += 52) p.poly([[x, 246], [x + 22, 246], [x + 11, 222]], "#ffffff", 3);
  p.rot = [-a * 0.6, 120, 230];
  // upper jaw + head
  p.poly([[40, 140], [200, 110], [560, 190], [585, 230], [560, 250], [60, 255]], g, 11);
  for (let x = 160; x < 560; x += 52) p.poly([[x, 248], [x + 22, 248], [x + 11, 272]], "#ffffff", 3);
  p.ell(545, 205, 12, 8, INK, 0);
  for (const [x, y] of [[110, 120], [190, 100]] as P2[]) { p.ell(x, y, 42, 36, g, 10); p.ell(x, y, 20, 22, "#f4e27a", 6); p.ell(x + 4, y, 6, 16, INK, 0); }
  for (let x = 250; x < 500; x += 60) p.ell(x, 170, 16, 8, gd, 0);
  p.rot = null;
};
/** gold coins / sparkle burst (u 0..1) on a 600 x 600 card */
export const fxCoins = (p: Pen, u: number) => {
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * TAU + 0.4, r = 60 + 230 * u * (0.6 + 0.4 * Math.sin(k * 3.1)), x = 300 + r * Math.cos(a), y = 300 + r * Math.sin(a) - 120 * u + 260 * u * u;
    const s = 26 * (1 - 0.4 * u);
    p.ell(x, y, s, s * (0.6 + 0.4 * Math.abs(Math.sin(k + u * 9))), "#f5c542", 6);
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU, r = 120 + 150 * u;
    p.stroke([[300 + r * Math.cos(a), 300 + r * Math.sin(a)], [300 + (r + 60) * Math.cos(a), 300 + (r + 60) * Math.sin(a)]], 10, "#fff1a8");
  }
};
/** treasure chest, lid open (0..1), 600 x 500 card, base at the bottom */
export const fxChest = (p: Pen, open: number) => {
  p.poly([[90, 260], [510, 260], [500, 480], [100, 480]], "#9a5a2e", 11);
  p.band([[90, 330], [510, 330]], "#f0c34a", 18, 4); p.band([[300, 260], [300, 480]], "#f0c34a", 26, 4);
  if (open > 0.05) for (let k = 0; k < 9; k++) p.ell(140 + k * 40, 255 - 18 * Math.sin(k * 1.7), 30, 18, "#f5c542", 5);
  const lift = 120 * open;
  p.poly([[90, 260 - lift], [510, 260 - lift], [480, 170 - lift * 1.3], [120, 170 - lift * 1.3]], "#a8653a", 11);
  p.ell(300, 300, 22, 26, "#f0c34a", 6);
};
/** red and white checked picnic blanket, flat on the ground (512 x 512) */
export const fxBlanket = (p: Pen, col = "#d23b3b") => {
  const n = 6, s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) p.poly([[i * s, j * s], [i * s + s, j * s], [i * s + s, j * s + s], [i * s, j * s + s]], (i + j) % 2 ? col : "#f7f1e1", 0);
};
/** picnic basket + snacks, 600 x 500 card, base at the bottom */
export const fxBasket = (p: Pen) => {
  p.arc(300, 250, 170, 170, 200, 340, 22, "#8a5a2e");
  p.poly([[110, 240], [490, 240], [460, 480], [140, 480]], "#c98a4a", 11);
  for (let y = 290; y < 470; y += 45) p.stroke([[125, y], [475, y]], 6, "#8a5a2e");
  p.ell(220, 225, 70, 34, "#f2d38a", 9); p.ell(220, 210, 58, 14, "#7fb24a", 0); // sandwich
  p.ell(360, 220, 46, 46, "#e5463a", 9); p.stroke([[360, 176], [368, 150]], 8, "#5a3a20"); // apple
  p.ell(450, 238, 34, 30, "#f0c34a", 8); // cookie
};
/** big honey pot (because bears), 400 x 400 card */
export const fxHoney = (p: Pen) => {
  p.ell(200, 250, 150, 130, "#e7a92c", 11);
  p.poly([[80, 140], [320, 140], [300, 100], [100, 100]], "#f0c34a", 9);
  p.stroke([[120, 150], [110, 220], [130, 200]], 18, "#f7c85a");
};

// ---------------- puppy mech (giant robot puppy, front view, sitting up) ----------------
export const mech = (p: Pen, o: { glow?: number; arm?: number }, light: number) => {
  const steel = "#93a6bc", dark = "#5d6f86", gold = "#f0c34a", glow = o.glow ?? 1;
  const eye = glow > 0.5 ? "#8ff6ff" : "#3a6a78";
  // legs + boots
  for (const s of [-1, 1]) {
    body(p, [[300 + s * 70 - 55, 760], [300 + s * 70 + 55, 760], [300 + s * 70 + 60, 920], [300 + s * 70 - 60, 920]], dark, light, 90);
    body(p, E(300 + s * 82, 945, 92, 34), steel, light, 92);
  }
  // arms (right one can raise)
  for (const s of [-1, 1]) {
    const up = s === 1 ? (o.arm ?? 0) : 0;
    const a: P2 = [300 + s * 175, 520], b: P2 = [300 + s * 230, 720 - 330 * up];
    p.band([a, b], dark, 64, 10, "round");
    body(p, E(b[0], b[1], 50, 46), steel, light, 50);
    for (const k of [-1, 0, 1]) p.stroke([[b[0] - 20 + k * 20, b[1] + 30], [b[0] - 22 + k * 22, b[1] + 52]], 12);
  }
  // torso: rounded plate with panel lines + paw emblem
  const tor: P2[] = [];
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, x = Math.cos(a), y = Math.sin(a); tor.push([300 + 190 * Math.sign(x) * Math.abs(x) ** 0.6, 640 + 160 * Math.sign(y) * Math.abs(y) ** 0.7]); }
  body(p, tor, steel, light, 200);
  p.stroke([[150, 600], [450, 600]], 6, dark); p.stroke([[160, 720], [440, 720]], 6, dark);
  for (const [x, y] of [[140, 520], [460, 520], [140, 760], [460, 760]] as P2[]) p.dot(x, y, 8, dark);
  p.ell(300, 660, 62, 62, "#2b3442", 9);
  p.ell(300, 676, 26, 22, gold, 0);
  for (const [x, y] of [[270, 640], [290, 628], [310, 628], [330, 640]] as P2[]) p.ell(x, y, 10, 12, gold, 0);
  // head: puppy helmet with metal floppy ears, visor eyes, snout plate, antenna
  p.stroke([[300, 150], [300, 90]], 10); p.ell(300, 82, 16, 16, "#e5463a", 7);
  for (const s of [-1, 1]) body(p, E(300 + s * 160, 330, 52, 110, s * 18), dark, light, 110);
  body(p, E(300, 300, 165, 150), steel, light, 165);
  p.poly([[170, 268], [430, 268], [418, 318], [182, 318]], "#1c2430", 9);
  for (const s of [-1, 1]) p.poly([[300 + s * 40, 278], [300 + s * 110, 278], [300 + s * 104, 306], [300 + s * 46, 306]], eye, 0);
  p.ell(300, 375, 72, 50, "#b7c6d6", 9);
  p.ell(300, 355, 26, 18, INK, 0);
  p.arc(300, 382, 34, 18, 20, 160, 7);
  for (const [x, y] of [[190, 220], [410, 220]] as P2[]) p.dot(x, y, 7, dark);
};
/** fighter jet, side view, nose to screen right, puppy pilot in the canopy (600 x 300) */
export const fxJet = (p: Pen, flame: number) => {
  const hull = "#6f8fb0", dark = "#4a6585";
  p.poly([[60, 150], [120, 110], [220, 80], [420, 150], [220, 170], [120, 165]], null, 0);
  p.poly([[200, 150], [330, 150], [180, 265], [130, 265]], dark, 9); // main wing (far)
  p.poly([[30, 120], [90, 120], [120, 150], [40, 150]], dark, 8); // tail plane
  p.poly([[40, 140], [80, 40], [130, 40], [140, 140]], hull, 9); // fin
  p.poly([[40, 150], [380, 125], [560, 150], [380, 178], [40, 168]], hull, 10); // fuselage
  p.band([[120, 158], [470, 150]], "#d23b3b", 10, 3);
  p.ell(360, 128, 70, 34, "#bfe6ff", 8, 180, 360); // canopy
  p.ell(355, 112, 20, 20, "#f6ead6", 5); p.ell(338, 112, 10, 18, "#9a5a30", 4, 0, 360, 25); p.dot(362, 110, 4); // pilot
  p.poly([[230, 162], [340, 162], [250, 250], [205, 250]], hull, 9); // near wing
  const fl = 50 + 40 * flame;
  p.poly([[40, 146], [40 - fl, 158], [40, 170]], "#ffb340", 4);
  p.poly([[40, 152], [40 - fl * 0.55, 158], [40, 164]], "#fff1a8", 0);
};
/** engagement icons (300 x 300): like heart, comment bubble, share plane */
export const fxIcon = (p: Pen, kind: "like" | "comment" | "share") => {
  p.ell(150, 150, 135, 135, "#ffffff", 12);
  if (kind === "like") {
    const h: P2[] = [];
    for (let i = 0; i < 60; i++) { const t = (i / 60) * TAU, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); h.push([150 + x * 5.2, 158 - y * 5.2]); }
    p.poly(h, "#ff3b5c", 9);
  } else if (kind === "comment") {
    p.poly([[70, 90], [230, 90], [230, 190], [130, 190], [90, 230], [100, 190], [70, 190]], "#3f8fff", 9);
    for (const x of [110, 150, 190]) p.dot(x, 140, 13, "#ffffff");
  } else {
    p.poly([[60, 150], [245, 70], [190, 240], [150, 175]], "#2fbf71", 9);
    p.stroke([[150, 175], [245, 70]], 9);
  }
};

/** honey puddle, flat on the ground (512 x 512), with a few drips/blobs round the edge */
export const fxSplat = (p: Pen, k: number) => {
  const pts: P2[] = [];
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, r = 200 + 40 * Math.sin(a * 5 + k) + 20 * Math.sin(a * 11 + k * 2); pts.push([256 + r * Math.cos(a), 256 + r * Math.sin(a)]); }
  p.poly(pts, "#e7a92c", 10);
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + k; p.ell(256 + 235 * Math.cos(a), 256 + 235 * Math.sin(a), 26, 22, "#e7a92c", 7); }
  p.ell(200, 200, 70, 34, "#f7c85a", 0, 0, 360, -30);
};
/** the bears' revenge plan: paper sheet with a castle doodle, arrows and a big X (500 x 400) */
export const fxPlan = (p: Pen) => {
  p.poly([[20, 30], [480, 10], [490, 380], [10, 390]], "#f4ecd8", 10);
  p.poly([[180, 300], [320, 300], [320, 200], [180, 200]], null, 0);
  p.stroke([[170, 300], [170, 170], [200, 170], [200, 200], [300, 200], [300, 170], [330, 170], [330, 300], [170, 300]], 7, "#3a3340");
  for (const [x, y] of [[60, 120], [90, 220], [70, 320]] as P2[]) p.stroke([[x, y], [x + 70, y - 15]], 9, "#c0353a");
  p.stroke([[215, 130], [285, 60]], 12, "#c0353a"); p.stroke([[215, 60], [285, 130]], 12, "#c0353a");
  for (let i = 0; i < 6; i++) p.dot(380 + (i % 3) * 30, 120 + Math.floor(i / 3) * 40, 9, "#7a4c2c");
};
/** thinking question marks above a head (300 x 300), u = 0..1 bob phase */
export const fxThink = (p: Pen, u: number) => {
  const qm = (x: number, y: number, s: number) => {
    p.arc(x, y, 30 * s, 30 * s, 180, 400, 14 * s);
    p.stroke([[x + 1, y + 32 * s], [x, y + 58 * s]], 14 * s); p.dot(x, y + 85 * s, 9 * s);
  };
  qm(150, 90 + 12 * Math.sin(u * TAU), 1.25); qm(60, 150 + 10 * Math.sin(u * TAU + 2), 0.75); qm(240, 160 + 10 * Math.sin(u * TAU + 4), 0.8);
};

/** red X stamp (200 x 200) */
export const fxX = (p: Pen) => { p.stroke([[30, 30], [170, 170]], 30, "#e0303a"); p.stroke([[170, 30], [30, 170]], 30, "#e0303a"); };
/** an apple (200 x 200) */
export const fxApple = (p: Pen) => {
  p.ell(100, 118, 72, 66, "#e0343a", 10); p.ell(72, 100, 18, 12, "#ff8a8a", 0);
  p.stroke([[100, 56], [106, 22]], 10, "#5a3a20"); p.ell(130, 34, 26, 12, "#58a83a", 7, 0, 360, -25);
};
