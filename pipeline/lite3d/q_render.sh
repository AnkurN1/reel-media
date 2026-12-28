cd /home/claude/ext/3d-animator-lite/skills/3d-animator-lite
R="node render.mjs --video --n=1 --size=720x1280"
O=/home/claude/a3d/renders; mkdir -p $O
run() { n=$1; shift; [ -s $O/$n/test.mp4 ] && return; until $R --out=$O/$n "$@" > $O/$n.log 2>&1; do sleep 5; done; }
run v1 --q="s=5.8&k=0.6,3.4&b=-40,-260&fs=0.35" /home/claude/a3d/shots/lh
run v2 --q="s=3.7&k=1.6&b=-60,-300&fs=0.4&cam=12_8_-60_36_20_-132_40&cam2=16_9_-70_36_22_-132_38" /home/claude/a3d/shots/lh
run v3 --q="s=4&k=0.8&b=-50,-200&fs=0.3&cam=0_6_0_-30_14_-200_44&cam2=0_5.6_-6_-30_13_-200_42" /home/claude/a3d/shots/lh
run v4 --q="s=3.6&k=none&cam=0_6_0_0_0_-40_40&cam2=2_5.5_-4_2_0_-44_40" /home/claude/a3d/shots/lh
run boat --q="x=1" /home/claude/a3d/shots/boat
run v5 --q="s=8.8&k=1.2,4.6,7.4&fs=0.3&cam=0_6_0_10_24_-130_50&cam2=3_6.5_-3_12_24_-130_48" /home/claude/a3d/shots/lh
run v6 --q="s=6.9&k=3.0&b=-150,-520&fs=0.5" /home/claude/a3d/shots/lh
echo done > $O/all.done
