set -e
R=/home/claude/a3d/renders; A=/home/claude/aud/waves; O=/home/claude/a3d/final; mkdir -p $O
ffmpeg -y -v error -i $R/boat/test.mp4 -i $R/platA/test.mp4 -i $R/platB/test.mp4 -i $R/naz/test.mp4 -i $R/lit1/test.mp4 -i $R/lit2/test.mp4 -filter_complex "\
[0:v]split=3[b0][b1][b2];\
[b0]trim=0:3.733,setpts=PTS-STARTPTS[s0];\
[1:v]trim=0:6.0,setpts=PTS-STARTPTS[s1];\
[2:v]trim=0:5.533,setpts=PTS-STARTPTS[s2];\
[3:v]trim=0:9.167,setpts=PTS-STARTPTS[s3];\
[4:v]trim=0:6.0,setpts=PTS-STARTPTS[s4];\
[5:v]trim=0:6.0,setpts=PTS-STARTPTS[s5];\
[b1]trim=1.0:8.0,setpts=PTS-STARTPTS[s6];\
[b2]trim=0:3.467,setpts=PTS-STARTPTS[s7];\
[s0][s1][s2][s3][s4][s5][s6][s7]concat=n=8:v=1:a=0,fps=30,scale=1080:1920:flags=lanczos,subtitles=$A/subs.ass:fontsdir=/usr/share/fonts/truetype/google-fonts[v]" \
 -map "[v]" -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p $O/v.mp4
I=$(ffmpeg -hide_banner -i $A/mix.wav -af loudnorm=print_format=json -f null - 2>&1 | python3 -c "import sys,json;t=sys.stdin.read();d=json.loads(t[t.rindex('{'):]);print(d['input_i'],d['input_tp'])")
read ii tp <<< "$I"; g=$(python3 -c "print(round(min(-14-$ii, -1.2-$tp),2))")
ffmpeg -y -v error -i $O/v.mp4 -i $A/mix.wav -map 0:v -map 1:a -af "volume=${g}dB" -c:v libx264 -preset veryfast -b:v 13M -maxrate 15M -bufsize 26M -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $O/waves_final.mp4
ffmpeg -hide_banner -i $O/waves_final.mp4 -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input Integrated|Input True Peak"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate -show_entries format=duration -of compact $O/waves_final.mp4; ls -la $O/waves_final.mp4
