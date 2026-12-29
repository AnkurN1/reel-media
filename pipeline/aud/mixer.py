#!/usr/bin/env python3
"""Synthesized SFX + mix for the toon shorts. usage: mixer.py bears|riddle"""
import sys, json, subprocess, numpy as np, wave

SR = 48000
rng = np.random.default_rng(7)


def load(path):
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()


def env(n, a=0.005, r=0.1):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(r, 1e-4))
    return e


def lp(x, k):
    # one-pole low-pass, k in (0,1): bigger = brighter
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x):
        s += k * (v - s); y[i] = s
    return y


def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def sine(f, d, f2=None):
    n = int(d * SR); t = np.arange(n) / SR
    fr = np.full(n, f) if f2 is None else np.geomspace(f, f2, n)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR).astype(np.float32)

# ---------------- sounds ----------------
def thump(g=1.0):
    d = 0.35
    return g * (0.9 * sine(70, d, 40) * env(int(d * SR), 0.002, 0.09) + 0.35 * lp(noise(d), 0.05) * env(int(d * SR), 0.001, 0.05))
def step(g=0.4):
    d = 0.12
    return g * lp(noise(d), 0.25) * env(int(d * SR), 0.001, 0.025)
def impact(g=1.0):
    d = 0.9
    return g * (sine(90, d, 35) * env(int(d * SR), 0.001, 0.22) + 0.6 * lp(noise(d), 0.12) * env(int(d * SR), 0.001, 0.12))
def whoosh(g=0.35, d=0.5):
    n = int(d * SR); x = noise(d); w = np.sin(np.linspace(0, np.pi, n)) ** 2
    return g * lp(x, 0.08) * w * 3
def skid(g=0.6, d=0.75):
    n = int(d * SR); x = noise(d)
    y = np.zeros(n, np.float32); s = 0.0
    k = np.linspace(0.5, 0.05, n)
    for i in range(n):
        s += k[i] * (x[i] - s); y[i] = s
    return g * y * np.linspace(1, 0, n) ** 0.7 * 2.2
def chirp(g=0.18):
    return g * sine(3200, 0.09, 4800) * env(int(0.09 * SR), 0.005, 0.03)
def cricket(g=0.12):
    out = np.zeros(int(0.5 * SR), np.float32)
    for k in range(3):
        s = sine(4400, 0.04) * env(int(0.04 * SR), 0.003, 0.012)
        i = int(k * 0.065 * SR); out[i:i + len(s)] += s
    return g * out
def tick(g=0.25, hi=True):
    d = 0.05
    return g * sine(2400 if hi else 1800, d) * env(int(d * SR), 0.0005, 0.008) + g * 0.5 * lp(noise(d), 0.6) * env(int(d * SR), 0.0005, 0.004)
def chomp(g=0.7):
    d = 0.2
    return g * (lp(noise(d), 0.35) * env(int(d * SR), 0.001, 0.03) + 0.6 * sine(160, d, 90) * env(int(d * SR), 0.001, 0.05))
def creak(g=0.3, d=0.7):
    n = int(d * SR); t = np.arange(n) / SR
    f = 180 + 60 * np.sin(2 * np.pi * 3 * t)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    return g * saw * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * np.sin(np.linspace(0, np.pi, n))
def shimmer(g=0.18, d=1.4):
    out = np.zeros(int(d * SR), np.float32)
    for k in range(18):
        f = 2000 + 3000 * rng.random(); s = sine(f, 0.25) * env(int(0.25 * SR), 0.002, 0.08)
        i = int(rng.random() * (d - 0.25) * SR); out[i:i + len(s)] += s
    return g * out
def chord(g=0.2, d=2.2, root=293.66):
    out = np.zeros(int(d * SR), np.float32)
    for m in [1, 1.26, 1.5, 2]:
        out += sine(root * m, d)
    n = len(out)
    return g * out * np.minimum(1, np.arange(n) / (0.25 * SR)) * np.exp(-np.arange(n) / (1.1 * SR)) / 4
def bell(g=0.25, f=880):
    d = 1.6
    return g * (sine(f, d) + 0.5 * sine(f * 2.76, d) + 0.25 * sine(f * 5.4, d)) * env(int(d * SR), 0.002, 0.5)
def trombone(g=0.3):
    out = []
    for f0, f1, d in [(233, 226, 0.32), (220, 213, 0.32), (208, 200, 0.32), (196, 170, 0.9)]:
        n = int(d * SR); t = np.arange(n) / SR
        fr = np.geomspace(f0, f1, n) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t))
        ph = np.cumsum(fr) / SR
        saw = sum(np.sin(2 * np.pi * k * ph) / k for k in range(1, 8))
        out.append(lp(saw.astype(np.float32), 0.15) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06))
    return g * np.concatenate(out)
def snore(g=0.12, d=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    return g * lp(noise(d), 0.04) * 6 * np.sin(np.pi * t / d) ** 2 * (1 + 0.5 * np.sin(2 * np.pi * 28 * t))
def pop(g=0.3):
    return g * sine(500, 0.12, 1200) * env(int(0.12 * SR), 0.002, 0.04)

# ---------------- cue sheets ----------------
def cues_bears():
    c = [(3.93, whoosh(0.25)), (7.70, whoosh(0.2))]
    t = 8.0
    while t < 16.75:
        c.append((t, thump(0.55 if 12.1 < t < 14.6 else 0.32))); t += 0.5
    for k in range(12): c.append((12.9 + k * 0.13 + 0.05 * rng.random(), chirp(0.14)))
    for k in range(2): c.append((14.75 + k * 0.95, snore(0.10, 0.85)))
    c.append((16.6, impact(0.8)))
    t = 16.8
    while t < 18.4: c.append((t, thump(0.45))); t += 0.28
    c += [(18.40, skid(0.55)), (18.45, impact(0.9)), (20.1, pop(0.15))]
    t = 23.2
    while t < 26.6: c.append((t, cricket(0.11))); t += 0.62
    c += [(26.75, pop(0.25)), (27.45, whoosh(0.2, 0.8)), (27.6, chord(0.16, 2.6, 349.2))]
    # the ending: the army returns, likes / comments / shares build the puppy's army
    c.append((29.9, whoosh(0.22)))
    t = 30.0
    while t < 32.0: c.append((t, thump(0.4))); t += 0.5
    c.append((31.2, impact(0.8)))
    c.append((34.2, pop(0.25)))
    for k, t0 in enumerate([34.55, 34.85, 35.15, 35.45]): c.append((t0, 0.22 * sine(600 + 150 * k, 0.12, 1400 + 200 * k) * env(int(0.12 * SR), 0.002, 0.04)))
    c += [(36.6, pop(0.25)), (37.6, 0.3 * sine(1400, 0.75, 300) * np.linspace(0.3, 1, int(0.75 * SR))), (38.35, impact(1.0)),
          (38.6, 0.18 * sine(220, 0.6, 1300) * env(int(0.6 * SR), 0.05, 0.4)), (39.1, pop(0.25))]
    d = 2.6; nj = int(d * SR); tt = np.linspace(-1, 1, nj)
    jet = lp(noise(d), 0.3) * (1 / (0.25 + tt * tt)) * 0.12 + 0.05 * sine(900, d, 500) * np.exp(-tt * tt * 4)
    c.append((39.5, jet.astype(np.float32)))
    c.append((42.0, (0.4 * jet).astype(np.float32)))
    c += [(41.42, chord(0.18, 2.6, 349.2)), (43.6, bell(0.22, 1046))]
    return c

def cues_riddle():
    c = [(3.55, creak(0.25, 0.5)), (4.15, chomp(0.75)), (4.45, chomp(0.6)), (5.12, whoosh(0.2))]
    t = 9.35
    while t < 11.1: c.append((t, step(0.35))); t += 0.36
    c += [(14.55, creak(0.2, 0.4)), (15.0, chomp(0.75)), (15.3, chomp(0.6))]
    t, hi = 16.0, True
    while t < 19.4: c.append((t, tick(0.22, hi))); hi = not hi; t += 0.5
    c.append((22.66, pop(0.12)))
    t = 25.85
    while t < 27.4: c.append((t, step(0.35))); t += 0.36
    c += [(31.65, creak(0.2, 0.4)), (32.4, chomp(0.7)), (35.25, creak(0.35, 0.5)), (35.4, impact(0.7)),
          (35.45, shimmer(0.22, 1.6)), (35.5, chord(0.2, 2.4)), (37.1, trombone(0.22)), (39.9, bell(0.2, 880))]
    return c

def heartbeat(g=0.35):
    a = thump(g * 0.9); out = np.zeros(int(0.6 * SR), np.float32)
    out[:len(a)] += a[:len(out)]; b = thump(g * 0.6); i = int(0.18 * SR); out[i:i + len(b)] += b[:len(out) - i]
    return out

def shift(cues, at, d):
    return [(t + d if t >= at else t, s) for t, s in cues]

def cues_riddle2():
    P, D = 18.3, 6.4
    c = shift(cues_riddle(), P, D)
    for k in range(5):  # 5..1
        c += [(P + 0.5 + k, tick(0.34, True)), (P + 0.5 + k, heartbeat(0.3 + 0.04 * k)), (P + 1.0 + k, tick(0.22, False))]
    c += [(P + 5.65, bell(0.25, 1320)), (P + 5.7, whoosh(0.2, 0.5))]
    return c

def cues_castle():
    c = [(0.25, whoosh(0.2)), (4.4, pop(0.18)), (7.0, pop(0.2))]
    for L in range(15):  # each brick level lands with a thunk + click
        t = 8.4 + L * 0.2
        c += [(t, thump(0.28)), (t + 0.02, tick(0.12, L % 2 == 0))]
    c += [(11.35, impact(0.55)), (11.5, chord(0.16, 2.0, 392.0)), (13.3, whoosh(0.25))]
    t = 14.2
    while t < 16.3: c.append((t, thump(0.45))); t += 0.28
    c += [(16.25, skid(0.45)), (16.3, impact(0.7))]
    for k in range(11):
        t0 = 16.45 + k * 0.16
        c += [(t0, pop(0.18)), (t0, whoosh(0.12, 0.6)), (t0 + 0.7, chomp(0.45))]
    t = 22.0
    while t < 24.9: c.append((t, thump(0.22))); t += 0.5
    c += [(24.9, chord(0.18, 2.4, 392.0)), (26.6, 0.1 * lp(noise(4.0), 0.03) * 8)]
    t = 26.8
    while t < 30.4: c.append((t, cricket(0.08))); t += 0.7
    c += [(30.5, whoosh(0.18)), (32.6, bell(0.22, 1175))]
    return c

def cues_boxes():
    c = [(0.3, whoosh(0.2))]
    for t0 in [5.15, 5.4, 5.65]: c += [(t0, impact(0.35)), (t0, pop(0.2))]
    P = 15.35
    for k in range(5):
        c += [(P + 0.85 + k, tick(0.34, True)), (P + 0.85 + k, heartbeat(0.3 + 0.04 * k)), (P + 1.35 + k, tick(0.22, False))]
    c += [(21.25, bell(0.25, 1320)), (21.3, whoosh(0.2, 0.5)), (22.4, pop(0.18)), (28.1, pop(0.3)), (28.1, shimmer(0.14, 0.8))]
    for t0 in [29.6, 35.3, 38.6]: c += [(t0, chord(0.16, 1.4, 440.0)), (t0, pop(0.25))]
    c += [(41.0, bell(0.22, 1175)), (41.8, whoosh(0.18))]
    return c

def cues_apples():
    c = [(0.3, whoosh(0.2)), (3.6, pop(0.22))]
    for t0 in [8.15, 8.45]: c += [(t0, whoosh(0.15, 0.4)), (t0 + 0.4, pop(0.2))]
    for t0 in [12.84, 15.75]: c += [(t0, impact(0.4)), (t0, pop(0.18))]
    P = 20.9
    for k in range(5):
        c += [(P + 0.5 + k, tick(0.34, True)), (P + 0.5 + k, heartbeat(0.3 + 0.04 * k)), (P + 1.0 + k, tick(0.22, False))]
    c += [(P + 5.55, bell(0.25, 1320)), (P + 5.6, whoosh(0.2, 0.5)), (27.6, pop(0.3)), (27.6, shimmer(0.16, 1.0)),
          (30.0, chord(0.14, 1.4, 440.0)), (34.7, chord(0.16, 1.6, 349.2)), (36.6, whoosh(0.18)), (41.0, bell(0.22, 1175))]
    return c

def cues_bears3():
    # Part 3: army returns, likes -> puppies, X stamps, puppy eyes, melt, CTA
    c = [(0.3, whoosh(0.22))]
    t = 0.5
    while t < 5.4: c.append((t, thump(0.4 if t < 3.7 else 0.5))); t += 0.5
    c += [(3.8, impact(0.6)), (5.55, skid(0.35)), (8.4, pop(0.2))]
    for k, t0 in enumerate([10.15, 10.35, 10.55, 10.75, 10.95]): c.append((t0, 0.22 * sine(600 + 150 * k, 0.12, 1400 + 200 * k) * env(int(0.12 * SR), 0.002, 0.04)))
    c += [(11.41, pop(0.25)), (12.36, impact(0.45)), (12.4, trombone(0.12)), (13.64, pop(0.25)), (14.59, impact(0.45))]
    c += [(19.3, shimmer(0.14, 0.8)), (21.2, chord(0.14, 2.2, 349.2))]
    for k in range(6): c.append((21.25 + k * 0.25, pop(0.12)))
    c += [(23.95, impact(0.7)), (25.9, whoosh(0.15, 0.8))]
    for k in range(14): c.append((26.0 + k * 0.17 + 0.05 * rng.random(), pop(0.1)))
    c += [(28.7, chord(0.16, 2.0, 392.0)), (31.0, bell(0.2, 1046)), (34.3, whoosh(0.18))]
    c += [(36.75, pop(0.25)), (37.96, pop(0.25)), (39.1, pop(0.25)), (40.5, chord(0.18, 2.4, 349.2)), (41.6, bell(0.22, 1175))]
    return c

def cues_bears4():
    # Part 4: army returns, +2 puppies, X stamps, cub walks out, puppy eyes, invitation, cub switches sides, CTA
    c = [(0.3, whoosh(0.22))]
    t = 0.5
    while t < 5.0: c.append((t, thump(0.4 if t < 3.7 else 0.5))); t += 0.5
    c += [(3.9, impact(0.6)), (5.1, skid(0.35)), (6.95, pop(0.2)), (7.25, pop(0.2))]
    for k, t0 in enumerate([8.6, 8.85]): c.append((t0, 0.22 * sine(600 + 150 * k, 0.12, 1400 + 200 * k) * env(int(0.12 * SR), 0.002, 0.04)))
    c += [(8.8, pop(0.16)), (9.05, pop(0.16))]
    c += [(10.22, pop(0.25)), (10.92, impact(0.45)), (10.96, trombone(0.12)), (11.62, pop(0.25)), (12.32, impact(0.45))]
    t = 13.7
    while t < 15.7: c.append((t, thump(0.18))); t += 0.4
    c += [(16.45, shimmer(0.16, 1.0)), (16.95, pop(0.16)), (18.66, impact(0.6)), (20.5, chord(0.12, 1.6, 392.0))]
    for k in range(4): c.append((22.74 + k * 0.3, pop(0.12)))
    c += [(24.84, pop(0.2)), (26.5, whoosh(0.18, 0.5))]
    t = 26.6
    while t < 27.6: c.append((t, thump(0.15))); t += 0.22
    c += [(27.75, pop(0.22)), (27.8, chord(0.14, 1.6, 440.0)), (28.58, impact(0.8)), (28.7, trombone(0.12))]
    c += [(30.3, chord(0.16, 2.2, 349.2)), (30.4, bell(0.2, 1046))]
    for k in range(6): c.append((30.54 + k * 0.45, pop(0.1)))
    c += [(33.6, whoosh(0.18))]
    c += [(37.07, pop(0.25)), (38.22, pop(0.25)), (39.32, pop(0.25)), (40.5, chord(0.18, 2.4, 349.2)), (41.6, bell(0.22, 1175))]
    return c

def cues_daughters():
    # fifth daughter: cards pop, wrong guesses, countdown, card flip reveal, recap bounces, coins, CTA
    c = [(0.3, whoosh(0.2))]
    for t0 in [8.18, 8.85, 9.51, 10.15]: c.append((t0, pop(0.22)))
    c += [(11.7, pop(0.28)), (11.7, whoosh(0.15, 0.4)), (14.2, pop(0.18))]
    for t0 in [15.24, 17.76]: c += [(t0, impact(0.4)), (t0, pop(0.18))]
    P = 23.1
    for k in range(5):
        c += [(P + 0.5 + k, tick(0.34, True)), (P + 0.5 + k, heartbeat(0.3 + 0.04 * k)), (P + 1.0 + k, tick(0.22, False))]
    c += [(P + 5.55, bell(0.25, 1320)), (P + 5.6, whoosh(0.2, 0.5)), (32.0, whoosh(0.18, 0.3)), (32.15, pop(0.3)), (32.15, shimmer(0.16, 1.0)),
          (32.3, chord(0.14, 1.4, 440.0))]
    for t0 in [32.77, 33.23, 33.77, 34.17]: c.append((t0, pop(0.14)))
    c += [(34.7, pop(0.22)), (34.7, shimmer(0.12, 0.8)), (37.6, chord(0.16, 1.6, 349.2)), (39.35, shimmer(0.14, 1.0)), (39.35, whoosh(0.18)), (44.6, bell(0.22, 1175))]
    return c

def cues_polar():
    # bear's walk: map legs draw, ?! pop, wrong guess, countdown, board flip to globe, globe legs, white bear pops in, CTA
    c = [(0.3, whoosh(0.2))]
    for t0 in [3.45, 5.35, 7.05]: c += [(t0, whoosh(0.12, 0.35)), (t0 + 1.1, pop(0.16))]
    c += [(8.95, pop(0.3)), (8.95, impact(0.25)), (14.3, pop(0.18)), (15.55, impact(0.4)), (15.55, pop(0.18))]
    P = 22.0
    for k in range(5):
        c += [(P + 0.5 + k, tick(0.34, True)), (P + 0.5 + k, heartbeat(0.3 + 0.04 * k)), (P + 1.0 + k, tick(0.22, False))]
    c += [(P + 5.55, bell(0.25, 1320)), (P + 5.6, whoosh(0.2, 0.5)), (31.25, whoosh(0.18, 0.3)), (31.4, pop(0.3)), (31.4, shimmer(0.16, 1.0)),
          (31.55, chord(0.14, 1.4, 440.0))]
    for t0 in [32.3, 33.85, 34.6]: c.append((t0, whoosh(0.1, 0.3)))
    c += [(35.5, pop(0.22)), (35.5, shimmer(0.12, 0.8)), (36.55, pop(0.3)), (36.55, shimmer(0.16, 1.0)), (36.7, chord(0.16, 1.6, 349.2)), (44.6, bell(0.22, 1175))]
    return c

def cues_gift():
    # setup rows pop, ? pulse, wrong guess, the 10c check (TOO MUCH stamp), countdown, flip, answer rows + ticks, CTA
    c = [(0.3, whoosh(0.2)), (4.0, whoosh(0.12, 0.3)), (5.4, pop(0.26)), (7.9, pop(0.26)), (9.6, pop(0.15)), (11.45, pop(0.18)),
         (12.85, impact(0.4)), (12.85, pop(0.18)), (14.2, pop(0.2)), (16.1, pop(0.2)), (17.9, impact(0.35)), (17.9, trombone(0.1))]
    P = 21.85
    for k in range(5):
        c += [(P + 0.5 + k, tick(0.34, True)), (P + 0.5 + k, heartbeat(0.3 + 0.04 * k)), (P + 1.0 + k, tick(0.22, False))]
    c += [(P + 5.55, bell(0.25, 1320)), (P + 5.6, whoosh(0.2, 0.5)), (28.4, pop(0.2)), (30.85, whoosh(0.18, 0.3)), (31.0, pop(0.3)), (31.0, shimmer(0.16, 1.0)),
          (31.2, pop(0.25)), (32.4, pop(0.25)), (34.1, bell(0.18, 988)), (35.6, bell(0.2, 1175)), (35.6, chord(0.14, 1.6, 440.0)), (37.45, chord(0.12, 1.4, 349.2)), (43.8, bell(0.22, 1175))]
    return c

def cues_bears5():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kbears5/timeline.json"))["lines"]]
    c = [(0.3, whoosh(0.22))]
    t = 0.5
    while t < L[2] - 0.4: c.append((t, thump(0.4 if t < 3.5 else 0.5))); t += 0.5
    c += [(L[1] + 0.1, impact(0.6)), (L[2] - 0.4, skid(0.35)), (L[2] + 1.3, pop(0.2)), (L[2] + 1.6, pop(0.2))]
    for k in range(6): c.append((L[3] + 0.15 + k * 0.2, pop(0.14)))
    c += [(L[4] + 0.3, pop(0.25)), (L[4] + 1.0, impact(0.4)), (L[4] + 1.04, trombone(0.1)), (L[4] + 1.7, pop(0.25)), (L[4] + 2.4, impact(0.4))]
    t = L[5] + 0.1
    while t < L[6] - 0.2: c.append((t, thump(0.2))); t += 0.45
    c += [(L[6] + 0.6, pop(0.3)), (L[6] + 1.0, shimmer(0.18, 1.2)), (L[6] + 1.05, chord(0.12, 1.6, 392.0))]
    for k in range(7): c.append((L[6] + 1.1 + k * 0.18, whoosh(0.06, 0.25)))
    c += [(L[7] + 0.1, impact(0.7)), (L[8] + 0.5, pop(0.15)), (L[9] + 0.4, bell(0.2, 1046)), (L[9] + 0.45, shimmer(0.2, 1.6)), (L[9] + 0.5, chord(0.14, 2.2, 349.2))]
    for k in range(6): c.append((L[9] + 0.6 + k * 0.4, pop(0.1)))
    c += [(L[9] + 1.6, pop(0.22)), (L[10], whoosh(0.18, 0.5)), (L[11] + 0.1, impact(0.6)), (L[11] + 0.2, trombone(0.12)), (L[12] + 1.6, pop(0.2))]
    c += [(L[13] + 0.05, pop(0.25)), (L[13] + 1.2, pop(0.25)), (L[13] + 2.3, pop(0.25)), (L[14], chord(0.18, 2.4, 349.2)), (L[14] + 1.0, bell(0.22, 1175))]
    return c

def cues_rooster():
    # barn draws, rooster pops, arrows, egg, wrong guess, ?!, countdown, flip to reveal card, 0 EGGS stamp, CTA
    c = [(0.3, whoosh(0.2)), (3.3, whoosh(0.14, 0.35)), (4.4, pop(0.22)), (6.45, whoosh(0.12, 0.35)), (7.75, whoosh(0.12, 0.35)),
         (9.9, pop(0.26)), (9.9, shimmer(0.1, 0.6)), (13.6, pop(0.18)), (16.27, impact(0.4)), (16.27, pop(0.18)), (17.1, pop(0.3))]
    P = 22.45
    for k in range(5):
        c += [(P + 0.5 + k, tick(0.34, True)), (P + 0.5 + k, heartbeat(0.3 + 0.04 * k)), (P + 1.0 + k, tick(0.22, False))]
    c += [(P + 5.55, bell(0.25, 1320)), (P + 5.6, whoosh(0.2, 0.5)), (29.0, pop(0.2)), (31.1, whoosh(0.18, 0.3)), (31.25, pop(0.3)), (31.25, shimmer(0.16, 1.0)),
          (31.4, chord(0.14, 1.4, 440.0)), (33.9, impact(0.35)), (33.9, pop(0.25)), (36.0, chord(0.14, 1.4, 349.2)), (42.6, bell(0.22, 1175))]
    return c

def cues_race():
    # board up, overtake whoosh, ? pulse, wrong guess, check rows, countdown, flip, relabels, CTA
    c = [(0.3, whoosh(0.2)), (4.1, whoosh(0.12, 0.3)), (7.7, whoosh(0.22, 0.8)), (8.5, pop(0.26)), (9.92, pop(0.15)), (12.21, pop(0.18)),
         (13.68, impact(0.4)), (13.68, pop(0.18)), (15.0, pop(0.22)), (16.9, impact(0.35)), (16.9, trombone(0.1))]
    P = 20.6
    for k in range(5):
        c += [(P + 0.5 + k, tick(0.34, True)), (P + 0.5 + k, heartbeat(0.3 + 0.04 * k)), (P + 1.0 + k, tick(0.22, False))]
    c += [(P + 5.55, bell(0.25, 1320)), (P + 5.6, whoosh(0.2, 0.5)), (27.17, pop(0.2)), (29.0, whoosh(0.18, 0.3)), (29.15, pop(0.3)), (29.15, shimmer(0.16, 1.0)),
          (29.5, pop(0.28)), (31.3, pop(0.25)), (32.9, bell(0.18, 988)), (34.0, bell(0.2, 1175)), (34.0, chord(0.14, 1.6, 440.0)), (35.75, chord(0.12, 1.4, 349.2)), (42.2, bell(0.22, 1175))]
    return c

def cues_months():
    # board up, 31/30 rows, ? pulse, wrong guess, check rows, countdown, flip, months tick through, CTA
    c = [(0.3, whoosh(0.2)), (4.26, pop(0.24)), (6.29, pop(0.24)), (8.09, pop(0.15)), (11.13, pop(0.18)),
         (13.22, impact(0.4)), (13.22, pop(0.18)), (14.5, pop(0.22)), (15.9, impact(0.3)), (15.9, trombone(0.1))]
    P = 19.39
    for k in range(5):
        c += [(P + 0.5 + k, tick(0.34, True)), (P + 0.5 + k, heartbeat(0.3 + 0.04 * k)), (P + 1.0 + k, tick(0.22, False))]
    c += [(P + 5.55, bell(0.25, 1320)), (P + 5.6, whoosh(0.2, 0.5)), (25.95, pop(0.2)), (27.6, whoosh(0.18, 0.3)), (27.75, pop(0.3)), (27.75, shimmer(0.16, 1.0))]
    for k in range(12): c.append((28.2 + k * 0.42, pop(0.12 + 0.01 * k)))
    c += [(33.4, bell(0.2, 1175)), (33.4, chord(0.14, 1.6, 440.0)), (36.3, chord(0.12, 1.4, 349.2)), (42.8, bell(0.22, 1175))]
    return c

def cues_fruit1():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kfruit1/timeline.json"))["lines"]]
    R = L[6] + 1.75
    c = [(0.05, impact(0.35)), (0.1, pop(0.25)), (L[1] - 0.15, whoosh(0.22, 0.6)), (L[1] + 0.2, chord(0.12, 1.4, 293.7)), (L[2] - 0.1, whoosh(0.1, 0.3)),
         (L[3] - 0.15, whoosh(0.1, 0.3))]
    for k in range(6): c.append((L[3] + k * 0.38, pop(0.1)))
    c += [(L[4] - 0.1, whoosh(0.1, 0.3)), (L[4] + 0.5, trombone(0.08)), (L[5] - 0.1, whoosh(0.1, 0.3)), (L[6] - 0.1, whoosh(0.1, 0.3)),
          (R - 0.3, whoosh(0.16, 0.5)), (R, impact(0.45)), (R, shimmer(0.18, 1.2)), (R + 0.1, chord(0.14, 1.6, 440.0)), (L[7] + 0.2, trombone(0.1)),
          (L[8], impact(0.5)), (L[8], pop(0.25)), (L[9] + 0.3, pop(0.18)), (L[10] - 0.1, impact(0.3)), (L[10] + 0.2, chord(0.12, 2.0, 293.7)),
          (L[11] - 0.1, whoosh(0.18, 0.5)), (L[11] + 0.3, pop(0.22)), (L[11] + 1.4, pop(0.22)), (L[11] + 2.6, pop(0.22)), (L[11] + 4.6, bell(0.22, 1175))]
    return c

def cues_tiny1():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/ktiny1/timeline.json"))["lines"]]
    c = [(0.0, impact(1.0)), (0.02, thump(0.8)), (L[1] - 0.1, whoosh(0.12, 0.3)), (L[2] - 0.1, whoosh(0.1, 0.3)), (L[3] - 0.1, whoosh(0.1, 0.3)),
         (L[4] - 0.2, pop(0.28)), (L[5] - 0.1, whoosh(0.14, 0.4))]
    t = L[5] - 0.1
    while t < L[5] + 3.6: c.append((t, step(0.18))); t += 0.22
    c += [(L[6] - 0.4, pop(0.3)), (L[6] - 0.4, shimmer(0.14, 0.8)), (L[7] + 0.2, whoosh(0.3, 0.9)), (L[7] + 1.2, thump(0.5)), (L[7] + 1.3, chord(0.14, 1.6, 523.3)),
          (L[8] - 0.1, whoosh(0.1, 0.3)), (L[9] - 0.1, pop(0.2)), (L[10], impact(0.35)), (L[10], trombone(0.12)),
          (L[11] - 0.4, whoosh(0.3, 0.6)), (L[11] - 0.1, impact(1.0)), (L[11] - 0.08, thump(0.8)), (L[11] + 1.5, chord(0.12, 2.0, 392.0)), (L[11] + 6.6, bell(0.22, 1175))]
    return c

def cues_odyssey():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kodyssey/timeline.json"))["lines"]]
    c = [(0.25, impact(0.9)), (0.3, whoosh(0.3, 1.2)), (3.6, impact(0.8)), (1.5, whoosh(0.15, 1.0)), (2.8, whoosh(0.12, 0.4)),
         (L[1] - 0.15, whoosh(0.15, 0.5)), (L[1] + 0.4, chord(0.12, 1.6, 293.7)), (L[1] + 2.4, pop(0.18)),
         (L[2] - 0.1, whoosh(0.15, 0.5)), (L[3] - 0.1, thump(0.6)), (L[3] + 0.1, impact(0.35)), (L[4] + 0.6, pop(0.2)),
         (L[5] + 0.5, whoosh(0.1, 0.4)), (L[5] + 2.2, impact(0.5)), (L[5] + 3.4, impact(0.6)), (L[6] + 0.3, pop(0.2)),
         (L[6] + 2.9, whoosh(0.3, 1.0)), (L[6] + 4.2, impact(0.9)), (L[6] + 4.3, chord(0.14, 2.0, 146.8)),
         (L[7] + 0.1, impact(0.8)), (L[7] + 1.25, whoosh(0.2, 0.6)), (L[7] + 2.5, shimmer(0.16, 1.4)), (L[8] - 0.1, whoosh(0.12, 0.4)),
         (L[9] - 0.1, whoosh(0.2, 0.7)), (L[9] + 0.3, chord(0.12, 2.0, 220.0)), (L[10] - 0.1, whoosh(0.1, 0.4)), (L[10] + 3.1, pop(0.18)),
         (L[11] - 0.1, whoosh(0.1, 0.4)), (L[11] + 1.6, trombone(0.08)), (L[11] + 2.6, whoosh(0.1, 0.3)), (L[11] + 3.9, whoosh(0.35, 0.9)),
         (L[11] + 4.9, impact(0.5)), (L[11] + 4.9, shimmer(0.2, 1.4)), (L[11] + 5.0, chord(0.16, 2.2, 293.7)),
         (L[12] - 0.15, whoosh(0.15, 0.6)), (L[12] + 0.3, bell(0.2, 1175)), (L[12] + 0.35, chord(0.16, 2.6, 349.2)), (L[13] + 3.0, bell(0.22, 1175))]
    return c

def cues_hole():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/khole/timeline.json"))["lines"]]
    J = L[3] + 1.4; FA = L[4] - 0.1; CE = L[5] + 0.6; PO = L[7] + 2.4
    c = [(0.1, pop(0.25)), (L[1] - 0.1, whoosh(0.2, 0.8)), (L[1] + 3.6, pop(0.3)), (L[1] + 3.6, trombone(0.08)), (L[2] - 0.1, whoosh(0.12, 0.4)),
         (L[3] - 0.1, pop(0.18)), (J, whoosh(0.4, 1.6)), (FA, whoosh(0.3, 1.6))]
    t = FA + 1.0
    while t < CE: c.append((t, whoosh(0.08 + 0.1 * (t - FA) / (CE - FA), 0.5))); t += 0.7
    c += [(CE, impact(0.5)), (CE, shimmer(0.18, 1.6)), (L[6] + 0.2, chord(0.12, 2.4, 440.0)), (L[6] + 1.5, shimmer(0.12, 1.2)),
          (L[7] - 0.1, whoosh(0.3, 1.4)), (PO, pop(0.35)), (PO, impact(0.4)), (PO + 0.1, chord(0.14, 1.6, 523.3)), (L[8] + 0.2, pop(0.15)),
          (L[9] + 0.3, whoosh(0.25, 1.0)), (L[9] + 2.3, whoosh(0.2, 1.0)), (L[9] + 4.3, whoosh(0.15, 1.0)), (L[10], chord(0.14, 2.0, 440.0)), (L[10] + 4.8, bell(0.22, 1175))]
    return c

def cues_odyssey1():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kodyssey1/timeline.json"))["lines"]]
    c = [x for x in cues_odyssey() if x[0] < L[7] - 0.2]
    c += [(L[7] + 0.1, impact(0.8)), (L[7] + 0.8, whoosh(0.2, 0.8)), (L[7] + 3.6, whoosh(0.3, 1.0)), (L[7] + 3.8, impact(0.6)), (L[7] + 4.0, trombone(0.08)),
          (L[7] + 5.8, chord(0.16, 2.4, 146.8)), (L[7] + 7.0, bell(0.22, 1175))]
    return c

def cues_ans(tl="/home/claude/vo/kans/timeline.json"):
    import json as _j
    L = [l["start"] for l in _j.load(open(tl))["lines"]]
    W3, W2, W1, MO = L[5] + 0.6, L[6] + 0.6, L[7] + 2.3, L[8] + 0.1
    c = [(0.1, pop(0.25)), (L[1] - 0.1, whoosh(0.15, 0.5)), (L[2] + 0.1, pop(0.3)), (L[2] + 1.15, impact(0.45)), (L[2] + 1.2, trombone(0.1)),
         (L[3] + 0.3, whoosh(0.25, 1.0)), (L[3] + 2.4, pop(0.35)), (L[3] + 2.4, shimmer(0.18, 1.4)), (L[3] + 2.5, chord(0.15, 2.0, 440.0)),
         (L[4] - 0.1, whoosh(0.2, 0.7))]
    for t0 in (W3, W2): c += [(t0, whoosh(0.15, 0.4)), (t0 + 0.5, thump(0.4)), (t0 + 0.55, bell(0.18, 988))]
    c += [(W1 - 0.6, whoosh(0.25, 0.6)), (W1 + 0.5, thump(0.5)), (W1 + 0.55, chord(0.18, 2.4, 523.3)), (W1 + 0.6, shimmer(0.2, 1.6)), (MO, pop(0.3))]
    for k in range(8): c.append((MO + 0.2 + k * 0.18, tick(0.12, True)))
    c += [(L[9], chord(0.12, 2.0, 349.2)), (L[9] + 5.0, bell(0.22, 1175))]
    return c

def cues_ans1225():
    return cues_ans("/home/claude/vo/kans1225/timeline.json")

def cues_qsheep():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kqsheep/timeline.json"))["lines"]]
    c = [(0.1, pop(0.25)), (L[1] - 0.1, whoosh(0.15, 0.5)), (L[2] + 0.2, whoosh(0.3, 1.2)), (L[2] + 0.3, thump(0.4)), (L[3] - 0.1, whoosh(0.15, 0.4)), (L[3] + 0.1, impact(0.4)),
         (L[3] + 0.2, shimmer(0.12, 1.0)), (L[4] - 0.1, whoosh(0.2, 0.6))]
    for k, d in enumerate((3.4, 3.8, 4.2)): c += [(L[4] + d + 0.45, thump(0.35)), (L[4] + d + 0.5, bell(0.16, 880 + 110 * k))]
    c += [(L[5], chord(0.12, 2.0, 392.0)), (L[5] + 3.6, bell(0.22, 1175))]
    return c

def cues_q1lily():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kq1lily/timeline.json"))["lines"]]
    c = [(0.1, pop(0.25)), (L[1] - 0.1, whoosh(0.15, 0.5)), (L[1] - 0.05, pop(0.2))]
    c += [(L[1] + 0.2 + i * 0.36, pop(0.14 + 0.02 * i)) for i in range(7)]
    c += [(L[2] - 0.1, whoosh(0.2, 0.7)), (L[2] + 0.15, shimmer(0.12, 1.0))]
    c += [(L[2] + 0.15 + k * 0.07, pop(0.06)) for k in range(12)]
    c += [(L[3] - 0.1, whoosh(0.15, 0.5)), (L[4] - 0.25, impact(0.4)), (L[4] - 0.1, shimmer(0.1, 1.0))]
    c += [(L[5] - 0.1, whoosh(0.2, 0.6)), (L[5] + 0.3, bell(0.14, 880)), (L[6] - 0.1, whoosh(0.2, 0.8))]
    c += [(L[6], chord(0.12, 2.0, 349.2)), (L[6] + 3.6, bell(0.22, 1175))]
    return c

def cues_qsnail():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kqsnail/timeline.json"))["lines"]]
    c = [(0.1, pop(0.25)), (L[1] - 0.1, whoosh(0.15, 0.5)), (L[1] - 0.05, pop(0.2))]
    c += [(L[2] - 0.1, whoosh(0.15, 0.5)), (L[2] + 0.1, pop(0.22))]
    c += [(L[2] + 0.35 + i * 0.27, pop(0.1 + 0.02 * i)) for i in range(6)]
    c += [(L[2] + 2.45, bell(0.12, 660)), (L[2] + 2.7, whoosh(0.2, 1.4))]
    c += [(L[3] - 0.1, whoosh(0.15, 0.5)), (L[3] + 0.05, shimmer(0.12, 1.0)), (L[4] - 0.25, impact(0.4)), (L[4] - 0.1, shimmer(0.1, 1.0))]
    c += [(L[5] - 0.1, whoosh(0.2, 0.6)), (L[5] + 0.3, bell(0.14, 880)), (L[6] - 0.1, whoosh(0.2, 0.8))]
    c += [(L[6], chord(0.12, 2.0, 349.2)), (L[6] + 3.6, bell(0.22, 1175))]
    return c

def cues_moon1():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kmoon1/timeline.json"))["lines"]]
    c = [(0.05, whoosh(0.2, 1.0)), (0.1, chord(0.1, 1.4, 293.7)), (1.5, impact(0.6)), (1.52, shimmer(0.14, 1.0))]
    c += [(L[1] - 0.1, whoosh(0.15, 0.5)), (L[1] + 2.5, whoosh(0.15, 0.5)), (L[1] + 3.2, pop(0.25))]
    c += [(L[2] - 0.1, pop(0.2)), (L[3] - 0.1, whoosh(0.15, 0.5)), (L[3] + 3.6, shimmer(0.12, 1.0)), (L[3] + 4.6, pop(0.25))]
    c += [(L[4] - 0.1, whoosh(0.15, 0.5)), (L[4] + 1.6, pop(0.25)), (L[4] + 2.5, whoosh(0.3, 2.0))]
    c += [(L[5] - 0.1, whoosh(0.15, 0.5)), (L[5] + 1.6, thump(0.4)), (L[5] + 1.65, bell(0.14, 988))]
    c += [(L[6] - 0.1, whoosh(0.15, 0.5)), (L[6] + 0.25, impact(0.4)), (L[6] + 4.2, pop(0.25))]
    c += [(L[7] - 0.1, chord(0.12, 2.0, 293.7)), (L[7] + 4.0, bell(0.2, 1175))]
    return c

def cues_ti1():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kti1/timeline.json"))["lines"]]
    c = [(0.05, chord(0.1, 1.6, 220.0)), (0.1, creak(0.25, 0.7)), (3.6, thump(0.4))]
    c += [(L[1] - 0.1, whoosh(0.2, 0.7)), (L[1] + 0.1, chord(0.12, 2.0, 293.7)), (L[1] + 1.0, step(0.3)), (L[1] + 2.0, step(0.3)), (L[1] + 3.0, step(0.3)), (L[1] + 6.6, thump(0.4))]
    c += [(L[2] - 0.15, whoosh(0.15, 0.5)), (L[3] - 0.1, whoosh(0.15, 0.5)), (L[3] + 1.6, impact(0.5)), (L[3] + 4.8, whoosh(0.15, 0.5)), (L[3] + 5.6, creak(0.35, 0.7)), (L[3] + 6.0, shimmer(0.14, 1.4))]
    c += [(L[4] - 0.1, whoosh(0.15, 0.5)), (L[4] + 0.3, pop(0.25)), (L[4] + 3.1, bell(0.18, 988)), (L[4] + 3.15, shimmer(0.14, 1.2))]
    c += [(L[5] - 0.1, whoosh(0.2, 0.6))] + [(L[5] + 0.4 + k * 0.28, step(0.35)) for k in range(10)] + [(L[5] + 3.5, whoosh(0.15, 0.5)), (L[5] + 4.3, pop(0.25))]
    c += [(L[6] - 0.1, whoosh(0.25, 1.2)), (L[6] + 0.5, pop(0.25)), (L[6] + 3.3, whoosh(0.15, 0.5)), (L[6] + 3.8, chirp(0.25)), (L[6] + 4.6, chirp(0.25))]
    c += [(L[7] - 0.1, whoosh(0.15, 0.5)), (L[7] + 2.4, step(0.3)), (L[7] + 3.4, creak(0.3, 0.6)), (L[7] + 4.3, thump(0.35))]
    c += [(L[8] - 0.1, chord(0.12, 2.5, 196.0)), (L[9] - 0.05, impact(0.6)), (L[9] + 2.6, pop(0.25)), (L[9] + 2.7, bell(0.2, 1175))]
    return c

def cues_ti2():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kti2/timeline.json"))["lines"]]
    c = [(0.05, chord(0.1, 1.6, 220.0)), (1.0, step(0.3)), (1.9, thump(0.35))]
    c += [(L[1] - 0.1, whoosh(0.2, 0.7)), (L[1] + 0.1, chord(0.12, 2.0, 293.7)), (L[1] + 3.0, whoosh(0.15, 0.5)), (L[2] - 0.1, whoosh(0.15, 0.5))]
    c += [(L[3] - 0.1, whoosh(0.2, 0.8)), (L[3] + 0.3, chord(0.1, 1.8, 329.6)), (L[3] + 2.4, whoosh(0.15, 0.5))]
    c += [(L[4] - 0.1, whoosh(0.15, 0.5)), (L[4] + 0.8, thump(0.35))] + [(L[4] + 1.0 + k * 0.2, step(0.3)) for k in range(8)]
    c += [(L[5] - 0.1, whoosh(0.15, 0.5)), (L[5] + 2.4, impact(0.5)), (L[5] + 2.45, trombone(0.08))]
    c += [(L[6] - 0.1, whoosh(0.15, 0.5)), (L[7] - 0.1, whoosh(0.15, 0.5)), (L[7] + 0.3, shimmer(0.14, 1.4)), (L[7] + 0.4, bell(0.16, 988))]
    c += [(L[8] - 0.1, whoosh(0.2, 0.7)), (L[9] - 0.1, whoosh(0.15, 0.5)), (L[9] + 0.8, creak(0.3, 1.2)), (L[9] + 2.85, impact(0.8)), (L[9] + 2.9, thump(0.6)), (L[9] + 3.5, impact(0.6))]
    c += [(L[10] - 0.1, chord(0.12, 2.5, 196.0))] + [(L[10] + 0.3 + k * 0.45, step(0.3)) for k in range(6)] + [(L[10] + 2.8, pop(0.25)), (L[10] + 2.9, bell(0.2, 1175))]
    return c

def cues_ti3():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kti3/timeline.json"))["lines"]]
    c = [(0.05, chord(0.1, 1.6, 220.0)), (0.1, thump(0.35)), (0.45, thump(0.3)), (0.8, thump(0.3)), (2.35, whoosh(0.2, 0.6))]
    c += [(L[1] - 0.1, whoosh(0.2, 0.7)), (L[1] + 0.1, chord(0.12, 2.0, 293.7)), (L[1] + 2.9, whoosh(0.15, 0.5))] + [(L[1] + 3.0 + k * 0.22, step(0.3)) for k in range(10)]
    c += [(L[1] + 5.6, whoosh(0.15, 0.5)), (L[1] + 5.8, bell(0.16, 988)), (L[1] + 6.0, trombone(0.07))]
    c += [(L[2] - 0.1, chord(0.1, 2.2, 196.0)), (L[3] - 0.1, whoosh(0.15, 0.5)), (L[3] + 1.1, impact(0.45)), (L[3] + 1.15, shimmer(0.12, 1.0)), (L[3] + 1.6, creak(0.3, 1.0))]
    c += [(L[4] - 0.1, whoosh(0.2, 0.7)), (L[4] + 1.6, bell(0.16, 880))]
    c += [(L[5] - 0.1, whoosh(0.15, 0.5))] + [(L[5] + 0.3 + k * 0.45, step(0.22)) for k in range(6)]
    c += [(L[6] - 0.1, pop(0.3)), (L[6] - 0.05, chirp(0.25)), (L[6] + 0.7, chirp(0.25))]
    c += [(L[7] - 0.1, whoosh(0.15, 0.5)), (L[7] + 1.3, shimmer(0.14, 1.2)), (L[7] + 1.35, bell(0.16, 988))]
    c += [(L[8] - 0.1, whoosh(0.15, 0.5))] + [(L[8] + 1.2 + k * 0.52, thump(0.3)) for k in range(3)]
    c += [(L[9] - 0.1, whoosh(0.15, 0.5)), (L[9] + 0.55, impact(0.4)), (L[9] + 0.6, trombone(0.1))]
    c += [(L[10] - 0.1, whoosh(0.2, 0.7)), (L[10] + 0.1, shimmer(0.18, 1.8)), (L[10] + 0.2, chord(0.12, 2.2, 329.6))]
    c += [(L[11] - 0.1, whoosh(0.2, 0.8)), (L[11] + 0.2, chord(0.1, 2.0, 293.7)), (L[11] + 3.0, whoosh(0.15, 0.5)), (L[11] + 3.2, creak(0.25, 0.7))]
    c += [(L[12] - 0.1, whoosh(0.15, 0.5)), (L[12] + 0.1, pop(0.3)), (L[12] + 0.15, bell(0.2, 1175)), (L[12] + 0.2, shimmer(0.14, 1.4))]
    return c

def cues_town2():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/ktown2/timeline.json"))["lines"]]
    c = [(0.0, pop(0.3)), (0.05, chord(0.1, 1.6, 392.0)), (0.9, trombone(0.06)), (L[1] - 0.1, whoosh(0.14, 0.6)), (L[2] - 0.1, whoosh(0.08, 0.3))]
    c += [(L[3] - 0.1, whoosh(0.14, 0.6)), (L[5] - 0.05, trombone(0.08)), (L[5], pop(0.25)), (L[6] - 0.1, whoosh(0.14, 0.6)), (L[8] - 0.05, trombone(0.08)), (L[8], pop(0.25))]
    c += [(L[9] - 0.1, whoosh(0.14, 0.6)), (L[9] + 3.0, whoosh(0.1, 0.4)), (L[10] - 0.1, whoosh(0.14, 0.6))] + [(L[10] + 0.3 + k * 0.33, step(0.3)) for k in range(4)]
    c += [(L[11] + 0.1, pop(0.2)), (L[11] + 1.75, pop(0.2)), (L[11] + 3.3, pop(0.2)), (L[12] + 0.1, trombone(0.07)), (L[12] + 1.0, pop(0.18)), (L[12] + 1.9, pop(0.16))]
    c += [(L[13] - 0.1, whoosh(0.14, 0.6)), (L[13] + 0.6, thump(0.3))] + [(L[13] + 0.8 + k * 0.18, pop(0.1)) for k in range(5)] + [(L[13] + 1.75, whoosh(0.2, 0.8)), (L[13] + 1.9, thump(0.35))]
    c += [(L[14] - 0.1, whoosh(0.14, 0.6)), (L[15] - 0.15, chord(0.1, 1.5, 440.0)), (L[16] - 0.1, whoosh(0.14, 0.6)), (L[16] + 1.7, pop(0.3)), (L[16] + 1.75, shimmer(0.15, 1.2))]
    c += [(L[17] - 0.1, whoosh(0.1, 0.4)), (L[19] - 0.15, trombone(0.1)), (L[19] - 0.1, pop(0.2)), (L[20] - 0.2, chord(0.12, 2.2, 392.0)), (L[20] - 0.1, pop(0.3))]
    return c

def cues_light1():
    c = [(0.05, chord(0.1, 2.0, 220.0))]
    for t in (0.6, 3.4, 7.3, 10.13, 22.0, 25.4, 28.2, 32.52): c += [(t, impact(0.8)), (t + 0.05, thump(0.7)), (t + 0.12, whoosh(0.3, 2.0))]
    for t0 in (2.23, 5.7, 9.33, 13.27, 16.86, 20.8, 29.52): c += [(t0 - 0.08, whoosh(0.2, 0.6))]
    c += [(18.6, whoosh(0.4, 2.0)), (13.4, shimmer(0.1, 1.4)), (21.0, chord(0.1, 2.5, 293.7)), (34.2, bell(0.18, 1175))]
    return c


def cues_waves():
    c = [(0.05, whoosh(0.3, 1.6)), (0.1, chord(0.1, 2.0, 220.0)), (3.4, whoosh(0.45, 1.2))]
    for t0 in (3.73, 9.73, 15.26, 24.44, 30.44, 36.44): c += [(t0 - 0.08, whoosh(0.22, 0.6))]
    for t in (8.53, 14.53, 20.06): c += [(t, impact(0.9)), (t + 0.05, thump(0.8)), (t + 0.1, whoosh(0.35, 2.2))]
    for t in (5.13, 7.13, 11.13, 13.13, 17.56, 19.76, 21.56, 23.16): c += [(t, impact(0.45)), (t + 0.1, whoosh(0.25, 1.4))]
    c += [(24.5, whoosh(0.35, 3.0)), (30.5, whoosh(0.4, 3.0)), (35.4, impact(0.6)), (35.9, whoosh(0.5, 2.0))]
    c += [(39.2, whoosh(0.4, 1.0)), (39.4, shimmer(0.14, 1.6)), (42.0, chord(0.12, 3.0, 293.7)), (45.5, bell(0.18, 1175))]
    return c

def cues_qhens():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kqhens/timeline.json"))["lines"]]
    c = [(0.1, pop(0.25)), (L[1] - 0.1, whoosh(0.15, 0.5))]
    c += [(L[1] + 0.9 + i * 0.22, pop(0.2)) for i in range(5)]
    c += [(L[2] - 0.1, whoosh(0.15, 0.5)), (L[2] + 1.35, whoosh(0.3, 1.2))]
    c += [(L[2] + 1.6 + 0.45 + k * 0.12, pop(0.08)) for k in range(14)]
    c += [(L[3] - 0.05, impact(0.4)), (L[3] + 0.1, shimmer(0.12, 1.0)), (L[4] - 0.1, whoosh(0.2, 0.6))]
    for k, d in enumerate((3.4, 3.8, 4.2)): c += [(L[4] + d + 0.45, thump(0.35)), (L[4] + d + 0.5, bell(0.16, 880 + 110 * k))]
    c += [(L[5], chord(0.12, 2.0, 349.2)), (L[5] + 3.6, bell(0.22, 1175))]
    return c

def cues_spin():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kspin/timeline.json"))["lines"]]
    c = [(0.05, whoosh(0.25, 1.4)), (0.1, chord(0.1, 1.6, 293.7)), (1.55, impact(0.9)), (1.6, thump(0.7))]
    c += [(L[1] - 0.1, whoosh(0.15, 0.5)), (L[1] + 3.1, whoosh(0.15, 0.5)), (L[1] + 3.6, pop(0.25)), (L[2] - 0.1, pop(0.2))]
    c += [(L[3] - 0.1, whoosh(0.12, 0.4)), (L[3] + 2.3, whoosh(0.5, 2.5)), (L[3] + 2.4, impact(0.5)), (L[3] + 3.4, whoosh(0.35, 2.0))]
    c += [(L[4] - 0.1, whoosh(0.15, 0.5)), (L[4] + 1.5, shimmer(0.12, 3.0)), (L[4] + 3.6, pop(0.25))]
    c += [(L[5] - 0.1, whoosh(0.15, 0.5)), (L[5] + 0.3, pop(0.25)), (L[5] + 0.4, bell(0.14, 988))]
    c += [(L[6] - 0.1, whoosh(0.15, 0.5)), (L[6] + 2.2, pop(0.25)), (L[7] - 0.1, chord(0.12, 2.0, 293.7)), (L[7] + 4.0, bell(0.2, 1175))]
    return c

def cues_tiny3():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/ktiny3/timeline.json"))["lines"]]
    LEAP, LAND, CURL, HATS, HATE = L[6] + 1.5, L[7] + 0.25, L[8] + 0.2, L[8] + 2.3, L[9] - 0.05
    c = [(0.0, pop(0.3)), (0.05, chord(0.1, 1.6, 349.2)), (2.3, whoosh(0.12, 0.4)), (2.7, trombone(0.06)),
         (L[1] - 0.1, whoosh(0.1, 0.3)), (L[2] - 0.1, whoosh(0.1, 0.3)), (L[3] - 0.1, whoosh(0.12, 0.4)), (L[4] - 0.05, pop(0.25)), (L[4] + 0.1, bell(0.14, 1319)),
         (L[5] - 0.1, whoosh(0.1, 0.3)), (L[6] - 0.1, whoosh(0.12, 0.4)), (L[6] + 0.1, shimmer(0.12, 1.2)), (LEAP - 0.4, heartbeat(0.3)),
         (LEAP, whoosh(0.4, 1.4)), (LAND, thump(0.35)), (LAND + 0.05, pop(0.2)), (L[8] - 0.1, whoosh(0.1, 0.3)), (CURL + 1.8, snore(0.1, 1.2)),
         (HATS, whoosh(0.25, 1.0)), (HATE, pop(0.4)), (HATE + 0.02, bell(0.2, 1175)), (L[9] + 0.1, chord(0.14, 2.0, 523.3)), (L[9] + 0.15, shimmer(0.16, 1.4)),
         (L[10] - 0.1, whoosh(0.15, 0.5)), (L[10] + 5.6, bell(0.22, 1175))]
    return c

def cues_odyssey3():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kodyssey3/timeline.json"))["lines"]]
    DIS, ARG, PICK, SHOT, REV, FLEE = L[4] + 1.4, L[4] + 4.2, L[7] + 1.9, L[8] + 0.35, L[9] - 0.25, L[10] + 0.3
    T0 = [2.6, L[1] - 0.1, L[1] + 2.6, L[2] - 0.1, L[3] - 0.1, L[3] + 3.4, L[4] - 0.1, ARG - 0.6, L[5] - 0.1, L[6] - 0.3, L[7] - 0.1, L[8] - 0.1, L[9] - 0.35, L[10] - 0.1, L[11] - 0.1]
    c = [(0.05, chord(0.12, 2.2, 293.7)), (0.1, whoosh(0.2, 1.2))]
    c += [(t - 0.1, whoosh(0.1, 0.35)) for t in T0]
    c += [(L[1] + 0.5, shimmer(0.1, 1.6)), (DIS, shimmer(0.16, 1.4)), (DIS, pop(0.3)), (ARG, bell(0.12, 1319)), (L[5] + 0.3, chord(0.1, 1.6, 220.0)),
          (L[6] + 0.1, creak(0.18, 0.8)), (PICK + 0.2, creak(0.2, 0.9)), (SHOT, whoosh(0.4, 0.9))]
    c += [(SHOT + 0.8 * (i + 1.4) / 13.5, tick(0.12)) for i in range(12)]
    c += [(SHOT + 0.85, impact(0.5)), (REV, shimmer(0.16, 1.6)), (REV, pop(0.35)), (L[9] + 0.2, chord(0.14, 2.4, 293.7)), (FLEE, whoosh(0.3, 1.0)),
          (L[11] - 0.1, chord(0.14, 2.6, 293.7)), (L[11] + 0.1, bell(0.2, 1175))]
    return c

def cues_town1():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/ktown1/timeline.json"))["lines"]]
    c = [(0.0, pop(0.3)), (0.05, chord(0.1, 1.6, 392.0)), (L[1] - 0.1, whoosh(0.14, 0.6)), (L[2] - 0.1, whoosh(0.08, 0.3)), (L[2] + 2.6, trombone(0.06)),
         (L[4] - 0.1, whoosh(0.08, 0.3)), (L[4] + 0.2, shimmer(0.14, 0.8)), (L[4] + 0.25, pop(0.3)), (L[5] - 0.05, whoosh(0.3, 1.2)),
         (L[7] + 0.2, shimmer(0.14, 0.8)), (L[7] + 0.25, pop(0.3)), (L[8] - 0.05, whoosh(0.3, 1.2)), (L[9] - 0.1, whoosh(0.1, 0.4)), (L[9] + 3.4, trombone(0.07)),
         (L[10] - 0.1, whoosh(0.1, 0.3)), (L[11] + 0.3, pop(0.35)), (L[12] + 0.2, pop(0.5)), (L[12] + 0.25, chord(0.14, 1.6, 261.6)), (L[12] + 0.5, whoosh(0.35, 1.6)),
         (L[13] + 0.6, whoosh(0.5, 2.0)), (L[14] + 0.3, whoosh(0.3, 1.6)), (L[14] + 2.0, whoosh(0.25, 1.4)), (L[15], heartbeat(0.3)), (L[16] - 0.1, whoosh(0.2, 0.6))]
    c += [(L[16] + 2.3 + i * 0.35, pop(0.18)) for i in range(7)]
    c += [(L[17] - 1.0, chord(0.14, 2.2, 523.3)), (L[17] - 0.9, shimmer(0.14, 1.4)), (L[18] + 1.2, shimmer(0.14, 0.8)), (L[18] + 1.25, pop(0.45)),
          (L[19] - 0.1, whoosh(0.35, 1.8)), (L[19] + 0.1, trombone(0.12)), (L[20] - 0.1, whoosh(0.1, 0.4)), (L[20] + 3.4, bell(0.2, 1175))]
    return c

def cues_ans2():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kans1226/timeline.json"))["lines"]]
    W3, W2, W1, MO = L[6] + 0.55, L[7] + 0.55, L[8] + 0.85, L[9] + 0.15
    c = [(0.1, pop(0.25)), (L[1] - 0.1, whoosh(0.15, 0.5)), (L[2] + 0.25, pop(0.3)), (L[2] + 1.55, impact(0.45)), (L[2] + 1.6, trombone(0.1)),
         (L[3] + 0.8, pop(0.35)), (L[3] + 0.8, shimmer(0.18, 1.4)), (L[3] + 0.9, chord(0.15, 2.0, 440.0)), (L[4] + 2.6, whoosh(0.3, 1.2)), (L[5] - 0.1, whoosh(0.2, 0.7))]
    c += [(L[4] + 0.3 + i * 0.22, pop(0.18)) for i in range(5)]
    for t0 in (W3, W2): c += [(t0, whoosh(0.15, 0.4)), (t0 + 0.5, thump(0.4)), (t0 + 0.55, bell(0.18, 988))]
    c += [(W1 - 0.6, whoosh(0.25, 0.6)), (W1 + 0.5, thump(0.5)), (W1 + 0.55, chord(0.18, 2.4, 523.3)), (W1 + 0.6, shimmer(0.2, 1.6)), (MO, pop(0.3)),
          (L[10], chord(0.12, 2.0, 349.2)), (L[10] + 4.8, bell(0.22, 1175))]
    return c

def cues_tiny2():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/ktiny2/timeline.json"))["lines"]]
    C = L[7]
    c = [(0.0, pop(0.3)), (0.05, chord(0.1, 1.6, 349.2)), (2.3, whoosh(0.12, 0.4)), (2.9, pop(0.12)), (3.6, pop(0.1)),
         (L[1] - 0.1, whoosh(0.1, 0.3)), (L[2] - 0.1, whoosh(0.1, 0.3)), (L[3] - 0.15, whoosh(0.15, 0.4)), (L[3] + 0.2, thump(0.35)),
         (L[4] - 0.1, pop(0.22)), (L[5] - 0.15, whoosh(0.12, 0.5)), (L[5] + 0.1, shimmer(0.1, 1.6)), (L[6] - 0.1, heartbeat(0.3)), (L[6] + 0.6, heartbeat(0.3)),
         (C, pop(0.4)), (C, whoosh(0.35, 0.8)), (C + 0.05, bell(0.15, 1568)), (C + 0.2, whoosh(0.25, 1.8)), (C + 1.0, trombone(0.08)),
         (C + 2.1, pop(0.35)), (C + 2.12, bell(0.2, 1175)), (L[9] - 0.05, trombone(0.12)), (L[10] - 0.1, whoosh(0.15, 0.5)),
         (L[10] + 0.25, shimmer(0.18, 1.4)), (L[10] + 0.3, chord(0.14, 2.0, 523.3)), (L[10] + 6.6, whoosh(0.12, 0.4)), (L[10] + 7.6, bell(0.22, 1175))]
    return c

def cues_odyssey2():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kodyssey2/timeline.json"))["lines"]]
    OPEN = L[3] + 0.2; PIGS = L[4] + 4.4; UNPIG = L[6] + 2.4; STRIKE = L[9] + 7.6
    T0 = [0, 2.9, 6.0, 8.6, 11.15, 13.1, 14.6, 16.5, 19.4, 22.2, 23.1, 25.4, 27.6, 30.6, 33.0, 35.55, 38.0, 41.6, 44.6, 47.0, 51.0]
    c = [(0.05, chord(0.12, 2.0, 293.7)), (0.1, whoosh(0.2, 0.9))]
    c += [(t - 0.12, whoosh(0.1, 0.35)) for t in T0[1:]]
    c += [(L[1] + 1.0, creak(0.15, 0.6)), (OPEN - 0.05, pop(0.4)), (OPEN, impact(0.8)), (OPEN, whoosh(0.5, 1.6)), (OPEN + 0.8, whoosh(0.4, 1.6)), (T0[6] + 0.3, impact(0.5)),
          (PIGS - 1.0, shimmer(0.14, 1.0)), (PIGS, pop(0.45)), (PIGS + 0.05, bell(0.16, 1568)), (L[5], trombone(0.1)), (L[6] + 0.3, shimmer(0.12, 1.4)),
          (UNPIG, pop(0.4)), (UNPIG + 0.05, chord(0.14, 1.6, 523.3)), (L[7] + 0.1, shimmer(0.12, 2.0)), (L[7] + 2.5, bell(0.12, 1319)), (L[7] + 4.5, creak(0.18, 0.7)),
          (L[8] - 0.05, impact(0.3)), (T0[16] + 0.4, impact(0.6)), (T0[16] + 0.4, chord(0.12, 2.2, 146.8)), (T0[16] + 1.2, whoosh(0.3, 1.6)),
          (T0[17] + 0.3, shimmer(0.12, 1.4)), (STRIKE - 0.05, impact(1.0)), (STRIKE, thump(0.9)), (STRIKE + 0.1, whoosh(0.4, 1.0)),
          (T0[19] + 0.3, chord(0.12, 2.6, 220.0)), (T0[20] + 1.0, shimmer(0.14, 1.8)), (L[10] + 4.6, bell(0.22, 1175))]
    return c

def cues_ans3():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kans1227/timeline.json"))["lines"]]
    W3, W2, W1, MO = L[6] + 0.9, L[7] + 0.85, L[8] + 1.0, L[9] + 0.15
    D0 = L[1] + 0.3
    c = [(0.1, pop(0.25)), (L[1] - 0.1, whoosh(0.15, 0.5)), (L[1] + 2.4, shimmer(0.15, 1.2)), (L[1] + 2.3, whoosh(0.12, 0.4)), (L[1] + 3.9, whoosh(0.12, 0.4)),
         (L[1] + 4.2, pop(0.3)), (L[2] + 0.2, pop(0.3)), (L[2] + 1.55, impact(0.45)), (L[2] + 1.6, trombone(0.1)),
         (L[3] + 1.0, pop(0.35)), (L[3] + 1.0, shimmer(0.18, 1.4)), (L[3] + 1.1, chord(0.15, 2.0, 440.0)),
         (L[4] - 0.1, whoosh(0.15, 0.5)), (L[4] + 0.9, pop(0.3)), (L[4] + 0.95, shimmer(0.14, 1.0)), (L[4] + 1.95, whoosh(0.15, 0.5)), (L[5] - 0.1, whoosh(0.2, 0.7))]
    c += [(D0 + i * 0.3, pop(0.14 + i * 0.015)) for i in range(7)]
    for t0 in (W3, W2): c += [(t0, whoosh(0.15, 0.4)), (t0 + 0.5, thump(0.4)), (t0 + 0.55, bell(0.18, 988))]
    c += [(W1 - 0.6, whoosh(0.25, 0.6)), (W1 + 0.5, thump(0.5)), (W1 + 0.55, chord(0.18, 2.4, 523.3)), (W1 + 0.6, shimmer(0.2, 1.6)), (MO, pop(0.3)),
          (L[10], chord(0.12, 2.0, 349.2)), (L[10] + 4.8, bell(0.22, 1175))]
    return c

def cues_ans4():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kans1228/timeline.json"))["lines"]]
    W3, W2, W1, MO = L[6] + 0.9, L[7] + 0.85, L[8] + 1.0, L[9] + 0.15
    CL0, SL0, NT = L[1] + 2.45, L[1] + 4.05, L[1] + 3.9
    C0, CD, D8, D0, D1 = L[4] + 0.35, 0.74, L[4] + 5.8, L[4] + 6.1, L[4] + 8.4
    c = [(0.1, pop(0.25))]
    c += [(t, whoosh(0.15, 0.5)) for t in (L[1] - 0.1, L[1] + 2.2, L[1] + 6.1, L[2] - 0.1, L[3] - 0.1, L[4] - 0.1, D8 - 0.1, L[5] - 0.1)]
    c += [(CL0 + i * 0.28, pop(0.1 + 0.02 * i)) for i in range(4)] + [(NT, bell(0.12, 660)), (SL0, whoosh(0.18, 1.3)), (L[1] + 6.3, pop(0.3))]
    c += [(L[2] + 0.2, pop(0.3)), (L[2] + 1.5, impact(0.45)), (L[2] + 1.55, trombone(0.1))]
    c += [(L[3] + 0.75, pop(0.35)), (L[3] + 0.75, shimmer(0.18, 1.4)), (L[3] + 0.85, chord(0.15, 2.0, 440.0))]
    c += [(C0 + k * CD, pop(0.1 + 0.012 * k)) for k in range(7)] + [(C0 + k * CD + 0.42, whoosh(0.06, 0.3)) for k in range(7)]
    c += [(D8, bell(0.14, 784))] + [(D0 + i * 0.5, pop(0.14 + 0.03 * i)) for i in range(5)]
    c += [(D1 - 0.15, whoosh(0.2, 0.5)), (D1, impact(0.4)), (D1 + 0.05, shimmer(0.2, 1.6)), (D1 + 0.1, chord(0.16, 2.0, 523.3))]
    for t0 in (W3, W2): c += [(t0, whoosh(0.15, 0.4)), (t0 + 0.5, thump(0.4)), (t0 + 0.55, bell(0.18, 988))]
    c += [(W1 - 0.6, whoosh(0.25, 0.6)), (W1 + 0.5, thump(0.5)), (W1 + 0.55, chord(0.18, 2.4, 523.3)), (W1 + 0.6, shimmer(0.2, 1.6)), (MO, pop(0.3)),
          (L[10], chord(0.12, 2.0, 349.2)), (L[10] + 4.8, bell(0.22, 1175))]
    return c

def cues_ans5():
    import json as _j
    L = [l["start"] for l in _j.load(open("/home/claude/vo/kans1229/timeline.json"))["lines"]]
    W3, W2, W1, MO = L[6] + 0.9, L[7] + 0.85, L[8] + 1.0, L[9] + 0.15
    S1, S6, E1, E3 = L[1] + 0.35, L[1] + 2.6, L[4], L[4] + 6.38
    strikes = [S1 + i * (S6 - S1) / 5 for i in range(6)] + [E1 + 0.2 + i * 0.4 for i in range(6)] + [E3 + 0.1 + i * 0.17 for i in range(12)]
    c = [(0.1, pop(0.25))]
    c += [(t, whoosh(0.15, 0.5)) for t in (L[1] - 0.1, S6 + 0.15, L[2] - 0.1, L[3] - 0.1, L[4] - 0.1, E3 - 0.7, E3 + 0.05, L[5] - 0.1)]
    c += [(t, bell(0.16, 523.3)) for t in strikes]
    c += [(L[1] + 3.1, pop(0.3)), (L[2] + 0.2, pop(0.3)), (L[2] + 1.6, impact(0.45)), (L[2] + 1.65, trombone(0.1))]
    c += [(L[3] + 0.9, pop(0.35)), (L[3] + 0.9, shimmer(0.18, 1.4)), (L[3] + 1.0, chord(0.15, 2.0, 440.0))]
    c += [(E1 + 0.6 + i * 0.4, pop(0.12)) for i in range(5)]
    c += [(E3 + 2.0, shimmer(0.2, 1.6)), (E3 + 2.05, chord(0.16, 2.0, 523.3))]
    for t0 in (W3, W2): c += [(t0, whoosh(0.15, 0.4)), (t0 + 0.5, thump(0.4)), (t0 + 0.55, bell(0.18, 988))]
    c += [(W1 - 0.6, whoosh(0.25, 0.6)), (W1 + 0.5, thump(0.5)), (W1 + 0.55, chord(0.18, 2.4, 523.3)), (W1 + 0.6, shimmer(0.2, 1.6)), (MO, pop(0.3)),
          (L[10], chord(0.12, 2.0, 349.2)), (L[10] + 4.8, bell(0.22, 1175))]
    return c

CONF = {
    "ans5": ("/home/claude/vo/kans1229/vo.wav", "ans5", cues_ans5, 0.28),
    "light1": ("/home/claude/vo/klight1/vo.wav", "light1", cues_light1, 0.3),
    "ans4": ("/home/claude/vo/kans1228/vo.wav", "ans4", cues_ans4, 0.28),
    "ans3": ("/home/claude/vo/kans1227/vo.wav", "ans3", cues_ans3, 0.28),
    "waves": ("/home/claude/vo/kwaves/vo.wav", "waves", cues_waves, 0.3),
    "ti1": ("/home/claude/vo/kti1/vo.wav", "ti1", cues_ti1, 0.3),
    "ti2": ("/home/claude/vo/kti2/vo.wav", "ti2", cues_ti2, 0.3),
    "ti3": ("/home/claude/vo/kti3/vo.wav", "ti3", cues_ti3, 0.3),
    "town2": ("/home/claude/vo/ktown2/vo.wav", "town2", cues_town2, 0.3),
    "moon1": ("/home/claude/vo/kmoon1/vo.wav", "moon1", cues_moon1, 0.28),
    "q1lily": ("/home/claude/vo/kq1lily/vo.wav", "q1lily", cues_q1lily, 0.28),
    "qsnail": ("/home/claude/vo/kqsnail/vo.wav", "qsnail", cues_qsnail, 0.28),
    "ans2": ("/home/claude/vo/kans1226/vo.wav", "ans2", cues_ans2, 0.28),
    "town1": ("/home/claude/vo/ktown1/vo.wav", "town1", cues_town1, 0.3),
    "odyssey3": ("/home/claude/vo/kodyssey3/vo.wav", "odyssey3", cues_odyssey3, 0.3),
    "tiny3": ("/home/claude/vo/ktiny3/vo.wav", "tiny3", cues_tiny3, 0.3),
    "spin": ("/home/claude/vo/kspin/vo.wav", "spin", cues_spin, 0.28),
    "qhens": ("/home/claude/vo/kqhens/vo.wav", "qhens", cues_qhens, 0.28),
    "ans1225": ("/home/claude/vo/kans1225/vo.wav", "ans1225", cues_ans1225, 0.28),
    "odyssey2": ("/home/claude/vo/kodyssey2/vo.wav", "odyssey2", cues_odyssey2, 0.3),
    "tiny2": ("/home/claude/vo/ktiny2/vo.wav", "tiny2", cues_tiny2, 0.3),
    "qsheep": ("/home/claude/vo/kqsheep/vo.wav", "qsheep", cues_qsheep, 0.28),
    "ans": ("/home/claude/vo/kans/vo.wav", "ans", cues_ans, 0.28),
    "odyssey1": ("/home/claude/vo/kodyssey1/vo.wav", "odyssey", cues_odyssey1, 0.3),
    "odyssey": ("/home/claude/vo/kodyssey/vo.wav", "odyssey", cues_odyssey, 0.3),
    "hole": ("/home/claude/vo/khole/vo.wav", "hole", cues_hole, 0.28),
    "fruit1": ("/home/claude/vo/kfruit1/vo.wav", "fruit1", cues_fruit1, 0.3),
    "tiny1": ("/home/claude/vo/ktiny1/vo.wav", "tiny1", cues_tiny1, 0.3),
    "race": ("/home/claude/vo/krace/vo.wav", "race", cues_race, 0.28),
    "months": ("/home/claude/vo/kmonths/vo.wav", "months", cues_months, 0.28),
    "rooster": ("/home/claude/vo/krooster/vo.wav", "rooster", cues_rooster, 0.28),
    "gift": ("/home/claude/vo/kgift/vo.wav", "gift", cues_gift, 0.28),
    "bears5": ("/home/claude/vo/kbears5/vo.wav", "bears5", cues_bears5, 0.3),
    "polar": ("/home/claude/vo/kpolar/vo.wav", "polar", cues_polar, 0.28),
    "bears4": ("/home/claude/vo/kbears4/vo.wav", "bears4", cues_bears4, 0.3),
    "daughters": ("/home/claude/vo/kdaughters/vo.wav", "daughters", cues_daughters, 0.28),
    "bears3": ("/home/claude/vo/kbears3/vo.wav", "bears3", cues_bears3, 0.3),
    "apples": ("/home/claude/vo/kapples/vo.wav", "apples", cues_apples, 0.28),
    "boxes": ("/home/claude/vo/kboxes/vo.wav", "boxes", cues_boxes, 0.28),
    "castle": ("/home/claude/vo/kcastle/vo.wav", "castle", cues_castle, 0.3),
    "bears": ("/home/claude/vo/kbears2/vo.wav", "bears", lambda: cues_bears(), 0.32),
    "riddle": ("/home/claude/vo/kriddle_v2/vo.wav", "riddle", cues_riddle2, 0.28),
}

# ---------------- mix ----------------
def main():
    name = sys.argv[1]
    vpath, mname, cuef, mus_gain = CONF[name]
    vo = load(vpath)
    music = load(f"/home/claude/aud/{mname}/audio/music.wav")
    n = len(vo)
    music = np.pad(music, (0, max(0, n - len(music))))[:n]
    sfx = np.zeros(n, np.float32)
    for t0, s in cuef():
        i = int(t0 * SR)
        if i >= n: continue
        m = min(len(s), n - i); sfx[i:i + m] += s[:m]
    # duck the music under the voice (envelope follower, 60 ms attack / 400 ms release)
    a = np.abs(vo); hop = 480
    lev = np.array([a[k:k + hop].max() for k in range(0, n, hop)])
    on = (lev > 0.02).astype(np.float32)
    sm = np.zeros_like(on); s = 0.0
    for k, v in enumerate(on):
        s += (0.6 if v > s else 0.12) * (v - s); sm[k] = s
    duck = np.repeat(1 - 0.62 * sm, hop)[:n]
    mix = 1.0 * vo + mus_gain * music * duck + 0.9 * sfx
    mix = np.clip(mix, -1, 1).astype(np.float32)
    raw = f"/home/claude/aud/{name}/mix_raw.wav"
    with wave.open(raw, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", str(SR), "-ac", "2",
                    f"/home/claude/aud/{name}/mix.wav"], check=True)
    print(name, "mixed", n / SR, "s")

if __name__ == "__main__":
    main()
