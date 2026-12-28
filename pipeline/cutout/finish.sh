#!/bin/bash
# finish.sh <slug> <cut times> [bell times]  -> videos/<slug>/out/final.mp4 (-14 LUFS) + check sheet + glitch scan
set -e
V=videos/$1
python3 mix.py $V "$2" $3
ffmpeg -v error -y -i $V/out/$1.mp4 -i $V/mix.wav -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 19 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -af "loudnorm=I=-13:TP=-2:LRA=11,alimiter=limit=0.79:level=false" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart $V/out/final.mp4
ffmpeg -i $V/out/final.mp4 -af ebur128=peak=true,silencedetect=n=-40dB:d=1.5 -vn -f null - 2>&1 | grep -E "silence_start|  I:|Peak:" | tail -3
ffprobe -v error -show_entries format=duration,size -of compact $V/out/final.mp4
rm -rf /tmp/g_$1; mkdir -p /tmp/g_$1; ffmpeg -v error -i $V/out/final.mp4 -vf scale=54:96 /tmp/g_$1/%05d.png
python3 /home/claude/studio3d/glitch_scan2.py /tmp/g_$1 /tmp/g_$1.json | tail -1
ffmpeg -v error -y -i $V/out/final.mp4 -vf "fps=1/2.6,scale=270:480,tile=6x2" -frames:v 1 $V/out/check.jpg
