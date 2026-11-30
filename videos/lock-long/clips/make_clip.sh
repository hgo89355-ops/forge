#!/bin/bash
# usage: ./make_clip.sh NAME   — build audio + data (build.py), render 9:16 frames, encode renders/clip-NAME.mp4
set -e; cd "$(dirname "$0")"; N=$1; PY=${PY:-/home/user/tts-venv/bin/python}
$PY build.py $N
END=$(node -e "global.window={};require('./data/$N.js');console.log((window.CLIP_DATA.dur+0.3).toFixed(3))")
FR=/tmp/claude-0/frames_$N; rm -rf $FR
CLIP=$N node tools/render.cjs $FR 0 $END 4
mkdir -p renders
ffmpeg -v error -y -framerate 30 -i "$FR/%05d.jpg" -i audio/$N.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart renders/clip-$N.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 renders/clip-$N.mp4
