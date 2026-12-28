#!/usr/bin/env python3
"""mix.py <videos/slug> <cuts comma list> [bell times comma list] -> mix.wav = vo + soft music + SFX"""
import sys, numpy as np, wave
sys.path.insert(0, '/home/claude/reel-media/pipeline/aud')
import mixer as M
SR = M.SR
d = sys.argv[1]
vo = M.load(f"{d}/vo.wav"); dur = len(vo) / SR + 0.1
out = np.zeros(int(dur * SR), np.float32); out[:len(vo)] += vo
def put(t, x, g=1.0):
    i = int(max(0, t) * SR); x = x[:max(0, len(out) - i)]; out[i:i + len(x)] += g * x
def pluck(f, d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    return ((np.sin(2*np.pi*f*t) + 0.3*np.sin(4*np.pi*f*t)) * np.exp(-t/0.16) * np.minimum(1, t/0.004)).astype(np.float32)
bells = [float(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else []
beat = 60 / 108; prog = [(261.6, 329.6, 392.0), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7)]
for k in range(int(dur / (beat / 2))):
    t = k * beat / 2; ch = prog[(k // 8) % 4]
    g = 0.02 if any(b - 0.3 < t < b + 1.0 for b in bells) else 0.055
    put(t, pluck(ch[[0, 2, 1, 2][k % 4]]), g)
    if k % 4 == 0: put(t, pluck(ch[0] / 2, 0.7), g * 1.6)
    if k % 2 == 1: put(t, M.noise(0.03) * np.exp(-np.arange(int(0.03*SR))/SR/0.008).astype(np.float32), g * 0.25)
for c in [float(x) for x in sys.argv[2].split(',')]:
    if c > 0.2: put(c - 0.2, M.whoosh(0.09, 0.35))
    put(c + 0.05, M.pop(0.13))
for b in bells: put(b, M.bell(0.3, 520))
out = np.clip(out, -0.98, 0.98)
with wave.open(f"{d}/mix.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
