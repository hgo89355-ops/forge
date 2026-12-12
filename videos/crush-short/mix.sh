#!/bin/bash
# Voice-only mix (no sfx) + composite: BASE (frames dir of jpgs, or an mp4) under the transparent overlay PNGs. Usage: ./mix.sh BASE OVDIR END out.mp4
set -e; B=$1; O=$2; END=$3; OUT=$4
ffmpeg -y -v error -i audio/voice.wav -af "aresample=48000,apad,atrim=0:$END,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 audio/mix.wav
if [ -d "$B" ]; then BIN=(-framerate 30 -i "$B/%05d.jpg"); else BIN=(-i "$B"); fi
ffmpeg -y -v error "${BIN[@]}" -framerate 30 -i "$O/%05d.png" -i audio/mix.wav -filter_complex \
 "[0:v]fps=30,scale=1080:1920:flags=lanczos,setsar=1[b];[b][1:v]overlay=0:0:format=auto[v]" -map "[v]" -map 2:a -t $END -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
