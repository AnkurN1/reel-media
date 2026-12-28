"""words.json for the blocky engine from a kvo.py timeline.json (spreads each line's words by length).
usage: python3 words_from_timeline.py timeline.json words.json"""
import json, sys
T = json.load(open(sys.argv[1])); out = []
for l in T["lines"]:
    ws = l["text"].split(); n = [len(w) + 2 + (3 if w[-1] in ",.?!" else 0) for w in ws]; t = l["start"]
    for w, k in zip(ws, n):
        d = (l["end"] - l["start"]) * k / sum(n); out.append({"w": w, "t": round(t, 3), "end": round(t + d, 3)}); t += d
json.dump({"speech_end": out[-1]["end"] + 0.05, "words": out}, open(sys.argv[2], "w"))
