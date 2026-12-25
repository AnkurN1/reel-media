#!/bin/bash
# finish.sh <video.mp4> <mix.wav> <out.mp4> : upscale 720x1280 -> 1080x1920, mux audio normalised to ~-14 LUFS
set -e
v=$1; a=$2; o=$3
I=$(ffmpeg -hide_banner -i $a -af loudnorm=print_format=json -f null - 2>&1 | python3 -c "import sys,json,re;t=sys.stdin.read();d=json.loads(t[t.rindex('{'):]);print(d['input_i'],d['input_tp'])")
read ii tp <<< "$I"
g=$(python3 -c "print(round(min(-14-$ii, -1.2-$tp),2))")
ffmpeg -y -v error -i $v -i $a -map 0:v:0 -map 1:a:0 -vf "scale=1080:1920:flags=lanczos" -af "volume=${g}dB" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $o
echo "gain $g dB"; ffmpeg -hide_banner -i $o -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input Integrated|Input True Peak"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate -show_entries format=duration -of compact $o
