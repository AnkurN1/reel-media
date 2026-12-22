#!/usr/bin/env python3
"""ASS captions from the voice timeline: sentence chunks timed by character share. usage: subs.py name"""
import json, re, sys

name = sys.argv[1]
tl = json.load(open(f"/home/claude/vo/{ {'bears': 'kbears2', 'castle': 'kcastle', 'riddle': 'kriddle_v2', 'boxes': 'kboxes', 'bears3': 'kbears3', 'bears4': 'kbears4', 'apples': 'kapples', 'daughters': 'kdaughters', 'polar': 'kpolar'}[name] }/timeline.json"))
COL = {"narr": "&H00FFFFFF", "traveler": "&H0058D8FF", "guard": "&H008F8FFF", "general": "&H006FB0FF", "puppy": "&H00F0C8A8"}

def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Big,Poppins,600,&H00FFFFFF,&H00FFFFFF,&H00261724,&H80000000,-1,0,0,0,100,100,0,0,1,14,6,5,0,0,0,1
Style: Top,Poppins,74,&H0058D8FF,&H00FFFFFF,&H00261724,&H80000000,-1,0,0,0,100,100,0,0,1,8,3,8,60,60,250,1
Style: Cap,Poppins,82,&H00FFFFFF,&H00FFFFFF,&H00261724,&H80000000,-1,0,0,0,100,100,0,0,1,8,3,2,80,80,250,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
out = [head]
for ln in tl["lines"]:
    parts = [p.strip() for p in re.split(r"(?<=[.?!])\s+", ln["text"]) if p.strip()]
    total = sum(len(p) for p in parts)
    t = ln["start"]; span = ln["end"] - ln["start"]
    for k, p in enumerate(parts):
        d = span * len(p) / total
        tail = 0.25 if k == len(parts) - 1 else 0.0
        col = COL.get(ln["who"], "&H00FFFFFF")
        out.append(f"Dialogue: 0,{ts(t)},{ts(t + d + tail)},Cap,,0,0,0,,{{\\c{col}}}{p}\n")
        t += d
if name == "castle":
    out.append(f"Dialogue: 1,{ts(5.0)},{ts(8.25)},Top,,0,0,0,,{{\\fad(150,100)}}200 VIEWS\n")
    n = 0; t = 8.35
    while t < 11.4:
        n = min(200, int(round(200 * (t - 8.35) / 3.0)))
        out.append(f"Dialogue: 1,{ts(t)},{ts(t + 0.1)},Top,,0,0,0,,VIEWS = BRICKS: {n}\n"); t += 0.1
    out.append(f"Dialogue: 1,{ts(11.4)},{ts(12.5)},Top,,0,0,0,,{{\\fscx120\\fscy120\\t(0,200,\\fscx100\\fscy100)}}200 BRICKS!\n")
if name == "bears3":
    out.append(f"Dialogue: 1,{ts(9.4)},{ts(11.3)},Top,,0,0,0,,{{\\fad(120,100)}}5 LIKES = 5 PUPPIES\n")
    out.append(f"Dialogue: 1,{ts(11.36)},{ts(13.55)},Top,,0,0,0,,{{\\fad(120,100)}}0 COMMENTS = NO MECH\n")
    out.append(f"Dialogue: 1,{ts(13.6)},{ts(15.8)},Top,,0,0,0,,{{\\fad(120,100)}}0 SHARES = NO JET\n")
    out.append(f"Dialogue: 1,{ts(36.7)},{ts(42.9)},Top,,0,0,0,,{{\\fad(150,150)}}LIKE  COMMENT  SHARE\\NPART 4 IS COMING\n")
if name == "bears4":
    P = "{\\an5\\pos(540,1200)\\fad(120,100)}"
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(3.5)},Top,,0,0,0,,{{\\fad(100,150)}}PART 4: THE SECRET WEAPON\n")
    out.append(f"Dialogue: 1,{ts(6.4)},{ts(8.5)},Top,,0,0,0,,{P}2 LIKES = +2 PUPPIES\n")
    out.append(f"Dialogue: 1,{ts(8.6)},{ts(9.9)},Top,,0,0,0,,{P}6 + 2 = 8 PUPPIES!\n")
    out.append(f"Dialogue: 1,{ts(10.0)},{ts(11.6)},Top,,0,0,0,,{P}0 COMMENTS = NO MECH\n")
    out.append(f"Dialogue: 1,{ts(11.65)},{ts(13.3)},Top,,0,0,0,,{P}0 SHARES = NO JET\n")
    out.append(f"Dialogue: 1,{ts(26.4)},{ts(28.3)},Top,,0,0,0,,{P}LIKE = +1 PUPPY\n")
    out.append(f"Dialogue: 1,{ts(37.0)},{ts(43.3)},Top,,0,0,0,,{P}LIKE  COMMENT  SHARE\\NPART 5 IS COMING\n")
if name in ("riddle", "boxes", "apples", "daughters", "polar"):
    P, D = tl["think"] if name == "riddle" else (15.7, 6.1) if name == "boxes" else (23.1, 5.9) if name == "daughters" else (22.0, 5.9) if name == "polar" else (20.9, 5.9)
    out.append(f"Dialogue: 1,{ts(P + 0.1)},{ts(P + D - 0.4)},Top,,0,0,0,,{{\\fad(150,150)}}PAUSE AND THINK\n")
    for k in range(5):
        t0 = P + 0.5 + k
        out.append(f"Dialogue: 2,{ts(t0)},{ts(t0 + 0.95)},Big,,0,0,0,,{{\\an5\\pos(200,840)\\fscx150\\fscy150\\t(0,180,\\fscx100\\fscy100)\\fad(0,120)\\c&H{'0058D8FF' if k < 3 else '003B3BFF'}&}}{5 - k}\n")
if name == "apples":
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(3.1)},Top,,0,0,0,,{{\\fad(100,150)}}9 OUT OF 10 GET THIS WRONG\n")
    out.append(f"Dialogue: 1,{ts(27.6)},{ts(30.0)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}YOU HAVE 2!\n")
    out.append(f"Dialogue: 1,{ts(30.0)},{ts(32.2)},Top,,0,0,0,,{{\\fad(100,100)}}1 LEFT ON THE TABLE\n")
    out.append(f"Dialogue: 1,{ts(32.2)},{ts(34.6)},Top,,0,0,0,,{{\\fad(100,100)}}2 IN YOUR HANDS\n")
if name == "daughters":
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(3.4)},Top,,0,0,0,,{{\\fad(100,150)}}ONLY 1 IN 10 GET THIS RIGHT\n")
    out.append(f"Dialogue: 1,{ts(11.0)},{ts(12.9)},Top,,0,0,0,,{{\\fad(100,150)}}5TH DAUGHTER = ?\n")
    out.append(f"Dialogue: 1,{ts(32.0)},{ts(34.6)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}IT'S MARY!\n")
    out.append(f"Dialogue: 1,{ts(34.6)},{ts(37.4)},Top,,0,0,0,,{{\\fad(100,100)}}\"MARY'S father...\"\n")
if name == "polar":
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(3.0)},Top,,0,0,0,,{{\\fad(100,150)}}9 OUT OF 10 GET THIS WRONG\n")
    out.append(f"Dialogue: 1,{ts(10.9)},{ts(13.0)},Top,,0,0,0,,{{\\fad(100,150)}}WHAT COLOUR IS THE BEAR?\n")
    out.append(f"Dialogue: 1,{ts(28.6)},{ts(31.0)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}THE NORTH POLE!\n")
    out.append(f"Dialogue: 1,{ts(36.6)},{ts(38.6)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}IT'S WHITE!\n")
open(f"/home/claude/aud/{name}/subs.ass", "w").write("".join(out))
print(name, len(out) - 1, "captions")
