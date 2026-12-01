#!/bin/bash
# Portal Part 1 v3: SFX only (owner: no music) → loudnorm −14 → mp4.  usage: ./mix.sh FRAMES OUT.mp4
set -e; FR=$1; OUT=$2; END=41.4
ffmpeg -v error -y -i audio/sfx.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -t $END audio/mix.wav
ffmpeg -v error -y -framerate 30 -i "$FR/%05d.jpg" -i audio/mix.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
