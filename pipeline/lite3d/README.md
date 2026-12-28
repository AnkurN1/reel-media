# 3d-animator-lite reels (owner asked 27 Dec 2026)

Engine: https://github.com/codesiddhant/3d-animator-lite (three.js + shaders: sea, sky, storm, light). Its LICENCE forbids
sharing/uploading the skill's files, even modified ones, so NEVER commit them here. Clone it fresh each run to /home/claude/ext/
(put shot folders in /home/claude/a3d/shots/, copy the example .js files a shot needs into its folder). Only our own files live
here: platform.js (our gas platform, drop-in for the lighthouse example's island()), assemble.sh, the captions.

What the skill can't do: no people/animals/faces, no text, no sound, one shot each. So use it for character-free CURIOSITY reels
(sea / weather / space-like scenes), several shots cut together + our VO (kvo.py narr), ASS captions + fact titles, mixer.py music/SFX.

Speed on the cloud box (no GPU): ~6.7 s per frame at 720x1280 with --n=1 (no motion blur); two renders at once are NOT faster.
A 47 s reel = ~1,400 frames = ~2.5 h. Run one queue under nohup; render.mjs resumes where it stopped, but ANY edit to a shot's
code restarts that shot. --n<16 writes <out>/test.mp4 (not film.mp4). Vertical works: --size=720x1280, finish upscales to 1080x1920.

Local changes made to the example copies (redo them by hand, don't copy code from here):
- SECONDS read from q ('s'), so each shot's length matches its narration line.
- lighthouse example used for Nazaré as is (look x 33, fov 44 for vertical); for the platform: import platform.js instead of
  island.js, uWarm x14, shaft() returns 0 (no lighthouse beam), breaker hits at radius 15 round the legs.
- paper-boat example as the giant-wave shot: HEIGHT 22, cooler sky/sunlight, camera height x HEIGHT/14, a 'far' fixed camera
  ([35+0.6t, 60-1.6t, 3, -6, 9] and variant 2 [60+0.8t, 34-t, 1.6, 2, 13]), TOP and LEAP from q ('top'), a separate render
  length q 'len' with a long loop s=20. The giant wave looks right only from ~8 s to ~2 s before its crest reaches the camera.
- Lightning flashes are flagged by glitch_scan2 (3 frames each); they are intended.

## Making a full curiosity reel (the afternoon run, ~3.5 h in total)
1. `git clone --depth 1 https://github.com/codesiddhant/3d-animator-lite.git /home/claude/ext/3d-animator-lite`, `cd skills/3d-animator-lite && npm install`
   (Chrome is at /usr/bin/google-chrome). Read its SKILL.md and examples (paper-boat, lighthouse, red-umbrella, lanterns).
2. Pick a topic that suits the engine (RUNBOOK list), verify facts with web search, write the narration `vo/k_<name>.json` (narr,
   40-50 s, line 1 = the hook question, last line = comment/send/follow CTA), run kvo.py. Plan one shot per line (two angles for
   lines over ~9 s); each shot's length = its line's slot.
3. Build shots in /home/claude/a3d/shots/<shot>/ from the nearest example (copy the files it imports into the folder). Vertical:
   --size=540x960 --n=1 for checks, look at every sheet, fix, then posters at 720x1280.
4. Render ONE queue under nohup (`--video --n=1 --size=720x1280 --q=... --out=<dir>`), check each test.mp4 as it lands.
5. Captions: mkvoenv.py -> CAPS -> ASS (see waves_subs.ass: captions at y 1640 below the subject, gold title + white subtitle
   at the top for each fact). Music/SFX: `uv run $BEATS <name> --synth ...`, cues_<name> in aud/mixer.py (whoosh at cuts,
   impact+thump on lightning/hits). Assemble with assemble.sh (trim/concat, 1080x1920 lanczos, subtitles, loudness -14).
6. QA_GATE.md (lightning flashes are expected glitch-scan flags), host, schedule for the NEXT day 08:00 +05:30 on snip_farming
   with a story at 08:20, record in state.json curiosity_done, message the owner.

## Cinematic inserts for cartoon reels (morning run)
Render one shot of 3-5 s (`--q="s=<len>"` or a len/loop pair) at 720x1280 --n=1, scale to 1080x1920 and concat it into the
cartoon reel at a cut (before the first cartoon shot of a new place works best), with a whoosh on the cut. Keep the narration
running over it. Max ~250 frames per run.

## Lightning reel (29 Dec) - lighthouse example made parametric (redo by hand in the copy, never commit it)
In shots/lh/shot.js: q 's' = seconds; 'k' = strike times "0.6,3.4" or 'none' (FLICKER keys built per strike, clamp t, no modulo);
'b' = bolt "x,z"; 'fs' = flash strength (0.3-0.4 when the bolt is near, else it burns white; bolt colour uses min(1, f*2.5));
'cam' + 'cam2' = start/end camera "ex_ey_ez_lx_ly_lz_fov" lerped with x*x*(3-2x) (engine smooth() takes 3 args - using it
with one gives NaN and BLACK frames); water loop kept at 8. Lamp angle uses 8 s. Shot params: q_render.sh; cut list: assemble_light1.sh.
Speed was ~6-9 s/frame at 720x1280 --n=1 (1,224 frames took ~2 h 20 min).
