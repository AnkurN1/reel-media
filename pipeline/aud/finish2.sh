#!/bin/bash
# finish2.sh name framesdir : frames + mix + captions (+ hflip for riddle) -> name/final.mp4
n=$1; fr=$2; cd /home/claude/aud
vf="subtitles=$n/subs.ass:fontsdir=/usr/share/fonts/truetype/google-fonts"
[ "$n" = riddle ] && vf="hflip,$vf"
nice ffmpeg -y -v error -framerate 30 -i $fr/%05d.png -i $n/mix.wav -map 0:v:0 -map 1:a:0 \
  -vf "$vf" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $n/final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $n/final.mp4
