#!/bin/bash
# usage: CLIP=heist ./make_clip.sh FRAMES_DIR OUT.mp4  — cut the long video's mixed audio to the clip's ranges + 1.6 s card tail
set -e
FR=$1; OUT=$2
R=$(python3 -c "
import re;s=open('clip.html').read();m=re.search(r\"$CLIP: (\[\[.*?\]\])\",s);print(m.group(1))")
F=$(python3 -c "
import json;R=json.loads('$R');p=[]
for i,(a,b) in enumerate(R): p.append(f'[0]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={b-a-0.05:.3f}:d=0.05[a{i}]')
print(';'.join(p)+';'+''.join(f'[a{i}]' for i in range(len(R)))+f'concat=n={len(R)}:v=0:a=1,apad=pad_dur=2.2[o]')")
ffmpeg -v error -y -i ../v3/audio/mix.wav -filter_complex "$F" -map "[o]" -ar 48000 /tmp/claude-0/clip_$CLIP.wav
ffmpeg -v error -y -framerate 30 -i "$FR/%05d.jpg" -i /tmp/claude-0/clip_$CLIP.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
