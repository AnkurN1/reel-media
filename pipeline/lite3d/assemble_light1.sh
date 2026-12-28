set -e
R=/home/claude/a3d/renders; A=/home/claude/aud/light1; O=/home/claude/a3d/final; mkdir -p $O
ffmpeg -y -v error -i $R/v1/test.mp4 -i $R/v2/test.mp4 -i $R/v3/test.mp4 -i $R/v4/test.mp4 -i $R/boat/test.mp4 -i $R/v5/test.mp4 -i $R/v6/test.mp4 -filter_complex "\
[0:v]trim=0:5.7,setpts=PTS-STARTPTS[s0];[1:v]trim=0:3.633,setpts=PTS-STARTPTS[s1];[2:v]trim=0:3.933,setpts=PTS-STARTPTS[s2];\
[3:v]trim=0:3.6,setpts=PTS-STARTPTS[s3];[4:v]trim=1.9:5.833,setpts=PTS-STARTPTS[s4];[5:v]trim=0:8.733,setpts=PTS-STARTPTS[s5];[6:v]trim=0:6.867,setpts=PTS-STARTPTS[s6];\
[s0][s1][s2][s3][s4][s5][s6]concat=n=7:v=1:a=0,fps=30,scale=1080:1920:flags=lanczos,subtitles=$A/subs.ass:fontsdir=/usr/share/fonts/truetype/google-fonts[v]" \
 -map "[v]" -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p $O/v.mp4
I=$(ffmpeg -hide_banner -i $A/mix.wav -af loudnorm=print_format=json -f null - 2>&1 | python3 -c "import sys,json;t=sys.stdin.read();d=json.loads(t[t.rindex('{'):]);print(d['input_i'],d['input_tp'])")
read ii tp <<< "$I"; g=$(python3 -c "print(round(min(-14-$ii, -1.2-$tp),2))")
ffmpeg -y -v error -i $O/v.mp4 -i $A/mix.wav -map 0:v -map 1:a -af "volume=${g}dB" -c:v libx264 -preset veryfast -b:v 13M -maxrate 15M -bufsize 26M -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $O/light1_final.mp4
echo ok > $O/done
