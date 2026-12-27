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
