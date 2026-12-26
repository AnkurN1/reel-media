#!/usr/bin/env python3
"""Kokoro multi-voice VO builder (replaces Piper). Locked-in cast, reused for every reel.

usage:
  kvo.py <script.json> <outdir>                 natural timing (new films)
  kvo.py <script.json> <outdir> --fit <timeline.json>   fit each line into an existing film's slot
script.json: {"lead":0.4,"tail":1.5,"lines":[{"who":"narr","text":"...","gap":0.35}, ...]}
Writes vo.wav (48k mono), timeline.json, env.json (30 fps mouth envelope per speaker).
"""
import json, sys, os, math, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

SR, FPS = 48000, 30
# the locked cast: voice, kokoro speed, pitch shift (1 = none)
CAST = {
    "milo":     ("am_puck",    1.12, 1.0),  # In This Town: the kid narrator
    "narr":     ("af_heart",  1.0, 1.0),   # warm storyteller (Kokoro's top-graded voice)
    "general":  ("am_michael", 0.95, 1.0),  # bear general: natural male voice, warmed with EQ (no pitch shift)
    "puppy":    ("af_bella",  1.05, 1.0),  # small bright puppy (light lift only)
    "traveler": ("am_michael", 1.0, 1.0),   # hero: the locked male voice
    "guard":    ("am_fenrir", 0.95, 1.0),   # guard: deeper natural male, distinct from the hero
    # snip_farming 2026-12-24 series (same locked voices, new roles)
    "peach":    ("af_bella",  1.0, 1.0),    # Fruit: Peaches (queen bee)
    "banana":   ("am_michael", 1.05, 1.0),  # Fruit: Banana Bob (clown)
    "lemon":    ("am_fenrir", 0.95, 1.0),   # Fruit: Lemon (brutal truths)
    "blue":     ("af_heart",  0.92, 1.0),   # Fruit: Blue (shy blueberry, soft)
    "odys":     ("am_michael", 0.95, 1.0),  # Odyssey recap: Odysseus
    "cyclops":  ("am_fenrir", 0.82, 1.0),   # Odyssey recap: the Cyclops (slow, deep)
    "crew":     ("am_fenrir", 1.02, 1.0),   # Odyssey recap: a crewman
    "mayor":    ("am_michael", 1.0, 1.0),   # Tiny Town: Mayor Pip
    "nana":     ("af_heart",  0.9, 1.0),    # Tiny Town: Nana Dot
    "bo":       ("af_bella",  1.08, 1.0),   # Tiny Town: kid Bo
    "mochi":    ("af_bella",  1.2, 1.0),    # Tiny Town: Mochi's tiny sneeze (locked voice, no pitch shift)
}
K = Kokoro("/home/claude/kokoro/kokoro-v1.0.onnx", "/home/claude/kokoro/voices-v1.0.bin")


def tts(who, text, speed_mul=1.0):
    v, sp, pitch = CAST[who]
    a, sr = K.create(text, voice=v, speed=max(0.6, min(1.6, sp * speed_mul)), lang="en-gb" if v[0] == "b" else "en-us")
    tmp = "/tmp/_k.wav"; sf.write(tmp, a, sr)
    af = []
    if abs(pitch - 1) > 1e-3:
        af.append(f"asetrate={int(sr * pitch)},aresample={SR},atempo={1 / pitch:.5f}")
    if v.startswith(("am_", "bm_")):
        af.append("equalizer=f=140:t=q:w=1:g=3")
    af += [f"aresample={SR}", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
           "loudnorm=I=-18:TP=-2:LRA=7", f"aresample={SR}"]
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", tmp, "-af", ",".join(af), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()


def stretch(x, ratio):
    """time-stretch x so its length is len(x)/ratio (ratio>1 = faster)"""
    if abs(ratio - 1) < 0.01: return x
    tmp = "/tmp/_s.wav"; sf.write(tmp, x, SR)
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", tmp, "-af", f"atempo={ratio:.5f}", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()


def main():
    script = json.load(open(sys.argv[1])); out = sys.argv[2]
    fit = json.load(open(sys.argv[sys.argv.index("--fit") + 1])) if "--fit" in sys.argv else None
    os.makedirs(out, exist_ok=True)
    lines, clips = [], []
    t = script.get("lead", 0.4)
    for i, ln in enumerate(script["lines"]):
        a = tts(ln["who"], ln["text"])
        if fit:
            slot = fit["lines"][i]; target = slot["end"] - slot["start"]
            r = (len(a) / SR) / target
            if abs(r - 1) > 0.04:  # re-speak at a natural speed nearer the slot, then trim the rest with a tiny stretch
                a = tts(ln["who"], ln["text"], speed_mul=max(0.8, min(1.25, r)))
                a = stretch(a, (len(a) / SR) / target)
            n = int(round(target * SR)); a = np.pad(a, (0, max(0, n - len(a))))[:n]
            t = slot["start"]
        lines.append({"i": i, "who": ln["who"], "text": ln["text"], "start": round(t, 3), "end": round(t + len(a) / SR, 3)})
        clips.append((t, a))
        t += len(a) / SR + ln.get("gap", 0.35)
    total = fit["total"] if fit else t - script["lines"][-1].get("gap", 0.35) + script.get("tail", 1.5)
    vo = np.zeros(int(math.ceil(total * SR)) + SR, np.float32)
    for t0, a in clips:
        i = int(round(t0 * SR)); vo[i:i + len(a)] += a[:len(vo) - i]
    vo = vo[:int(round(total * SR))]
    sf.write(f"{out}/vo.wav", vo, SR, subtype="PCM_16")
    nf = int(math.ceil(total * FPS)) + 2; env = {}
    hop = SR // FPS
    for ln, (t0, a) in zip(lines, clips):
        vals = [float(np.sqrt(np.mean(a[k:k + hop] ** 2))) if len(a[k:k + hop]) else 0 for k in range(0, len(a), hop)]
        mx = max(vals) or 1; arr = env.setdefault(ln["who"], [0.0] * nf); f0 = int(round(t0 * FPS))
        for k, v in enumerate(vals):
            if 0 <= f0 + k < nf: arr[f0 + k] = round(min(1.0, v / (0.6 * mx)), 3)
    json.dump({"total": round(total, 3), "lines": lines}, open(f"{out}/timeline.json", "w"), indent=1)
    json.dump({"fps": FPS, "env": env}, open(f"{out}/env.json", "w"))
    print(f"{out}: {total:.2f}s")
    for ln in lines: print(f"  {ln['start']:6.2f}-{ln['end']:6.2f} {ln['who']:8s} {ln['text']}")


if __name__ == "__main__":
    main()
