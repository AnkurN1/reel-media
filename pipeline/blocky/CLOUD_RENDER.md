# Running the blocky skill in a cloud session (no GPU), proven 28 Dec 2026
1. Copy the skill's template/ to a studio folder; npm install --ignore-scripts; npm rebuild esbuild;
   pip install --break-system-packages numpy imageio-ffmpeg opencv-python-headless
2. Voice: python3 pipeline/vo/kvo.py (voice "milo"); words: pipeline/blocky/words_from_timeline.py
3. Speed: set "scale": 1.5 in final.json; in src/engine/post/pipeline.ts use samples: 2 and turn the AO pass off.
4. Render with --gl=swangle --browser-executable=<chrome-headless-shell> --concurrency=1 --muted in chunks of 150 frames
   (one long render leaks memory and slows to a crawl). About 40 minutes for 40 s of video.
5. Join with ffmpeg concat, scale 1080x1920 lanczos, audio loudnorm I=-14 with apad=whole_dur=<seconds> (not -shortest).
Night scenes: matte objects with glow 0, or they bloom into white squares.
