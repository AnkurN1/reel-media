#!/usr/bin/env python3
"""ASS captions from the voice timeline: sentence chunks timed by character share. usage: subs.py name"""
import json, re, sys
GIFT_P = 21.85

name = sys.argv[1]
tl = json.load(open(f"/home/claude/vo/{ {'bears': 'kbears2', 'castle': 'kcastle', 'riddle': 'kriddle_v2', 'boxes': 'kboxes', 'bears3': 'kbears3', 'bears4': 'kbears4', 'apples': 'kapples', 'daughters': 'kdaughters', 'polar': 'kpolar', 'rooster': 'krooster', 'gift': 'kgift', 'bears5': 'kbears5', 'race': 'krace', 'months': 'kmonths', 'fruit1': 'kfruit1', 'tiny1': 'ktiny1', 'odyssey': 'kodyssey', 'hole': 'khole', 'odyssey1': 'kodyssey1'}[name] }/timeline.json"))
COL = {"odys": "&H0058D8FF", "cyclops": "&H0090F0A0", "peach": "&H008FB0FF", "banana": "&H0040E0FF", "lemon": "&H0060F0E0", "blue": "&H00FFC090", "mayor": "&H00FFB070", "nana": "&H00F0A8D8", "bo": "&H0060E090", "narr": "&H00FFFFFF", "traveler": "&H0058D8FF", "guard": "&H008F8FFF", "general": "&H006FB0FF", "puppy": "&H00F0C8A8"}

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
if name in ("bears4",):
    P = "{\\an5\\pos(540,1430)\\fad(120,100)}"
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(3.5)},Top,,0,0,0,,{{\\fad(100,150)}}PART 4: THE SECRET WEAPON\n")
    out.append(f"Dialogue: 1,{ts(6.4)},{ts(8.5)},Top,,0,0,0,,{P}2 LIKES = +2 PUPPIES\n")
    out.append(f"Dialogue: 1,{ts(8.6)},{ts(9.9)},Top,,0,0,0,,{P}6 + 2 = 8 PUPPIES!\n")
    out.append(f"Dialogue: 1,{ts(10.0)},{ts(11.6)},Top,,0,0,0,,{P}0 COMMENTS = NO MECH\n")
    out.append(f"Dialogue: 1,{ts(11.65)},{ts(13.3)},Top,,0,0,0,,{P}0 SHARES = NO JET\n")
    out.append(f"Dialogue: 1,{ts(26.4)},{ts(28.3)},Top,,0,0,0,,{P}LIKE = +1 PUPPY\n")
    out.append(f"Dialogue: 1,{ts(37.0)},{ts(43.3)},Top,,0,0,0,,{P}LIKE  COMMENT  SHARE\\NPART 5 IS COMING\n")
if name in ("riddle", "boxes", "apples", "daughters", "polar", "rooster", "gift", "race", "months"):
    P, D = (20.6, 5.9) if name == "race" else (19.39, 5.9) if name == "months" else tl["think"] if name == "riddle" else (15.7, 6.1) if name == "boxes" else (23.1, 5.9) if name == "daughters" else (22.0, 5.9) if name == "polar" else (22.45, 5.9) if name == "rooster" else (GIFT_P, 5.9) if name == "gift" else (20.9, 5.9)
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
if name == "gift":
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(3.8)},Top,,0,0,0,,{{\\fad(100,150)}}9 OUT OF 10\\NGET THIS WRONG\n")
    out.append(f"Dialogue: 1,{ts(9.6)},{ts(11.3)},Top,,0,0,0,,{{\\fad(100,150)}}HOW MUCH IS THE BOW?\n")
    out.append(f"Dialogue: 1,{ts(17.9)},{ts(19.7)},Top,,0,0,0,,{{\\fad(100,150)\\c&H003B3BFF&}}$1.20 = TOO MUCH!\n")
    out.append(f"Dialogue: 1,{ts(19.8)},{ts(21.7)},Top,,0,0,0,,{{\\fad(150,150)}}COMMENT YOUR ANSWER\\NBEFORE THE TIMER ENDS\n")
    out.append(f"Dialogue: 1,{ts(28.4)},{ts(30.7)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}5 CENTS!\n")
    out.append(f"Dialogue: 1,{ts(35.6)},{ts(38.8)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}$1.05 + 5\u00a2 = $1.10\n")
    out.append(f"Dialogue: 1,{ts(38.9)},{ts(46.1)},Top,,0,0,0,,{{\\fad(150,150)}}SAID 10\u00a2? COMMENT\\NSEND TO A FRIEND  FOLLOW\n")
if name == "bears5":
    nm = json.load(open("/home/claude/vo/bears5_numbers.json")); Lt = [l["start"] for l in tl["lines"]]
    P = "{\\an5\\pos(540,1430)\\fad(120,100)}"
    lk, cm, sh, M = nm["likes"], nm["comments"], nm["shares"], nm["puppies"]
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(3.9)},Top,,0,0,0,,{{\\fad(100,150)}}PART 5: GRANDMA BEAR\n")
    out.append(f"Dialogue: 1,{ts(Lt[2] + 0.1)},{ts(Lt[3] - 0.05)},Top,,0,0,0,,{P}{lk} LIKE{'S' if lk != 1 else ''} = +{lk} PUPP{'IES' if lk != 1 else 'Y'}\n")
    out.append(f"Dialogue: 1,{ts(Lt[3])},{ts(Lt[4] - 0.05)},Top,,0,0,0,,{P}8 + {lk} = {M} PUPPIES!\n")
    out.append(f"Dialogue: 1,{ts(Lt[4] + 0.1)},{ts(Lt[4] + 1.6)},Top,,0,0,0,,{P}{cm} COMMENT{'S' if cm != 1 else ''} = {'MECH!' if cm else 'NO MECH'}\n")
    out.append(f"Dialogue: 1,{ts(Lt[4] + 1.65)},{ts(Lt[5] - 0.1)},Top,,0,0,0,,{P}{sh} SHARE{'S' if sh != 1 else ''} = {'JET!' if sh else 'NO JET'}\n")
    out.append(f"Dialogue: 1,{ts(Lt[9] + 1.5)},{ts(Lt[9] + 4.0)},Top,,0,0,0,,{P}LIKE = +1 PUPPY\n")
    out.append(f"Dialogue: 1,{ts(Lt[13])},{ts(tl['total'] - 0.1)},Top,,0,0,0,,{P}LIKE  COMMENT  SHARE\\NPART 6 IS COMING\n")
if name == "rooster":
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(3.1)},Top,,0,0,0,,{{\\fad(100,150)}}ONLY 1 IN 10 GET THIS RIGHT\n")
    out.append(f"Dialogue: 1,{ts(11.2)},{ts(13.4)},Top,,0,0,0,,{{\\fad(100,150)}}WHICH WAY DOES\\NTHE EGG ROLL?\n")
    out.append(f"Dialogue: 1,{ts(17.1)},{ts(22.3)},Top,,0,0,0,,{{\\fad(150,150)}}COMMENT YOUR ANSWER\\NBEFORE THE TIMER ENDS\n")
    out.append(f"Dialogue: 1,{ts(29.0)},{ts(31.0)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}ROOSTERS DON'T\\NLAY EGGS!\n")
    out.append(f"Dialogue: 1,{ts(36.0)},{ts(37.5)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}NO EGG AT ALL!\n")
    out.append(f"Dialogue: 1,{ts(37.6)},{ts(44.8)},Top,,0,0,0,,{{\\fad(150,150)}}LIKE IF YOU GOT IT\\NSEND TO A FRIEND  FOLLOW\n")
if name == "race":
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(3.9)},Top,,0,0,0,,{{\\fad(100,150)}}ONLY 1 IN 10\\NGET THIS RIGHT\n")
    out.append(f"Dialogue: 1,{ts(9.92)},{ts(12.1)},Top,,0,0,0,,{{\\fad(100,150)}}WHAT PLACE ARE YOU IN?\n")
    out.append(f"Dialogue: 1,{ts(18.56)},{ts(20.5)},Top,,0,0,0,,{{\\fad(150,150)}}COMMENT YOUR ANSWER\\NBEFORE THE TIMER ENDS\n")
    out.append(f"Dialogue: 1,{ts(27.17)},{ts(28.9)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}2ND PLACE!\n")
    out.append(f"Dialogue: 1,{ts(31.3)},{ts(34.4)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}THEY DROP TO 3RD\n")
    out.append(f"Dialogue: 1,{ts(36.05)},{ts(44.0)},Top,,0,0,0,,{{\\fad(150,150)}}SAID 1ST? LIKE IF YOU GOT IT\\NSEND TO A FRIEND  FOLLOW\n")
if name == "months":
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(4.0)},Top,,0,0,0,,{{\\fad(100,150)}}ONLY 1 IN 10\\NGET THIS RIGHT\n")
    out.append(f"Dialogue: 1,{ts(8.09)},{ts(11.0)},Top,,0,0,0,,{{\\fad(100,150)}}HOW MANY MONTHS\\NHAVE 28 DAYS?\n")
    out.append(f"Dialogue: 1,{ts(17.34)},{ts(19.3)},Top,,0,0,0,,{{\\fad(150,150)}}COMMENT YOUR ANSWER\\NBEFORE THE TIMER ENDS\n")
    out.append(f"Dialogue: 1,{ts(25.95)},{ts(28.6)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}ALL 12!\n")
    out.append(f"Dialogue: 1,{ts(33.4)},{ts(36.4)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}EVERY MONTH HAS A DAY 28\n")
    out.append(f"Dialogue: 1,{ts(36.5)},{ts(44.7)},Top,,0,0,0,,{{\\fad(150,150)}}SAID ONE? LIKE IF YOU GOT IT\\NSEND TO A FRIEND  FOLLOW\n")
if name == "fruit1":
    Lt = [l["start"] for l in tl["lines"]]
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(Lt[1])},Top,,0,0,0,,{{\\fad(100,150)}}EP 1: THE MISSING CROWN\n")
    out.append(f"Dialogue: 1,{ts(Lt[1])},{ts(Lt[2] - 0.1)},Top,,0,0,0,,{{\\fad(150,150)}}ORCHARD HEIGHTS\n")
    out.append(f"Dialogue: 1,{ts(Lt[9])},{ts(Lt[10] - 0.1)},Top,,0,0,0,,{{\\fad(150,150)}}WHO'S GUILTY? COMMENT \U0001F447\n".replace("\U0001F447", ""))
    out.append(f"Dialogue: 1,{ts(Lt[11])},{ts(tl['total'] - 0.1)},Top,,0,0,0,,{{\\fad(150,150)}}WHO SHOULD LEAVE?\\NCOMMENT A FRUIT  FOLLOW FOR EP 2\n")
if name == "tiny1":
    Lt = [l["start"] for l in tl["lines"]]
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(Lt[1] + 1.0)},Top,,0,0,0,,{{\\fad(100,150)}}TINY TOWN EP 1\n")
    out.append(f"Dialogue: 1,{ts(Lt[6])},{ts(Lt[7] + 1.8)},Top,,0,0,0,,{{\\fad(150,150)}}WOULD YOU HAVE TRIED YARN?\\NCOMMENT \n")
    out.append(f"Dialogue: 1,{ts(Lt[11] + 2.6)},{ts(tl['total'] - 0.1)},Top,,0,0,0,,{{\\fad(150,150)}}WHAT SHOULD MOCHI DO NEXT?\\NCOMMENT  FOLLOW\n")
if name == "odyssey":
    Lt = [l["start"] for l in tl["lines"]]
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(Lt[1] - 0.1)},Top,,0,0,0,,{{\\fad(100,150)}}THE ODYSSEY\\NIN 60 SECONDS\n")
    out.append(f"Dialogue: 1,{ts(Lt[4])},{ts(Lt[5] + 1.2)},Top,,0,0,0,,{{\\fscx120\\fscy120\\t(0,200,\\fscx100\\fscy100)}}\"NOBODY\"\n")
    out.append(f"Dialogue: 1,{ts(Lt[8])},{ts(Lt[8] + 3.3)},Top,,0,0,0,,{{\\fad(150,150)}}WOULD YOU LISTEN?\\NCOMMENT \n")
    out.append(f"Dialogue: 1,{ts(Lt[11] + 4.0)},{ts(Lt[12] - 0.2)},Top,,0,0,0,,{{\\fscx130\\fscy130\\t(0,200,\\fscx100\\fscy100)\\c&H0058FF7F&}}12 AXES. 1 ARROW.\n")
    out.append(f"Dialogue: 1,{ts(Lt[13])},{ts(tl['total'] - 0.1)},Top,,0,0,0,,{{\\fad(150,150)}}WHICH MOVIE NEXT?\\NCOMMENT  FOLLOW\n")
if name == "hole":
    Lt = [l["start"] for l in tl["lines"]]
    P = "{\\an5\\pos(540,1430)\\fad(120,100)}"
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(Lt[1] - 0.1)},Top,,0,0,0,,{{\\fad(100,150)}}WHAT IF YOU JUMPED\\NTHROUGH THE EARTH?\n")
    out.append(f"Dialogue: 1,{ts(Lt[1] + 3.6)},{ts(Lt[2] - 0.1)},Top,,0,0,0,,{P}DEEPEST HOLE EVER: 12 KM\n")
    out.append(f"Dialogue: 1,{ts(Lt[4] + 0.5)},{ts(Lt[5] - 0.1)},Top,,0,0,0,,{P}DEPTH: 2,900 KM  MANTLE\n")
    out.append(f"Dialogue: 1,{ts(Lt[5] + 0.2)},{ts(Lt[5] + 3.2)},Top,,0,0,0,,{P}SPEED: ~28,000 KM/H\n")
    out.append(f"Dialogue: 1,{ts(Lt[5] + 3.3)},{ts(Lt[6] - 0.1)},Top,,0,0,0,,{P}CORE: ~5,200\u00b0C\n")
    out.append(f"Dialogue: 1,{ts(Lt[6] + 1.5)},{ts(Lt[7] - 0.1)},Top,,0,0,0,,{P}GRAVITY: 0\n")
    out.append(f"Dialogue: 1,{ts(Lt[7] + 0.3)},{ts(Lt[8] - 0.1)},Top,,0,0,0,,{P}TIME: ~40 MINUTES\n")
    out.append(f"Dialogue: 1,{ts(Lt[6])},{ts(Lt[6] + 1.4)},Top,,0,0,0,,{{\\fad(150,150)}}WOULD YOU JUMP? COMMENT\n")
    out.append(f"Dialogue: 1,{ts(Lt[10])},{ts(tl['total'] - 0.1)},Top,,0,0,0,,{{\\fad(150,150)}}WOULD YOU JUMP?\\NCOMMENT  SEND  FOLLOW\n")
if name == "odyssey1":
    Lt = [l["start"] for l in tl["lines"]]
    out.append(f"Dialogue: 1,{ts(0.05)},{ts(Lt[1] - 0.1)},Top,,0,0,0,,{{\\fad(100,150)}}THE ODYSSEY\\NPART 1\n")
    out.append(f"Dialogue: 1,{ts(Lt[4])},{ts(Lt[5] + 1.2)},Top,,0,0,0,,{{\\fscx120\\fscy120\\t(0,200,\\fscx100\\fscy100)}}\"NOBODY\"\n")
    out.append(f"Dialogue: 1,{ts(Lt[6] + 3.0)},{ts(Lt[7] - 0.1)},Top,,0,0,0,,{{\\fad(150,150)}}WOULD YOU HAVE SHOUTED\\NYOUR NAME? COMMENT\n")
    out.append(f"Dialogue: 1,{ts(Lt[7] + 2.0)},{ts(tl['total'] - 0.1)},Top,,0,0,0,,{{\\fad(150,150)}}PART 2 COMING\\NFOLLOW SO YOU DON'T MISS IT\n")
open(f"/home/claude/aud/{name}/subs.ass", "w").write("".join(out))
print(name, len(out) - 1, "captions")
