#!/bin/bash
# Mix + encode: frames dir, END seconds, output mp4.  voice 1.0 + sfx 0.4 + pad 0.12, loudnorm -14 LUFS.
# Usage: ./mix.sh /tmp/claude-0/frames_pick4 28.06 pick_v4.mp4
set -e; F=$1; END=$2; OUT=$3
ffmpeg -y -v error -i audio/voice.wav -i audio/sfx.wav -i audio/pad.wav -filter_complex \
 "[0:a]aresample=48000,apad[v];[1:a]aresample=48000,volume=0.4[s];[2:a]aresample=48000,volume=0.12[p];[v][s][p]amix=inputs=3:normalize=0:duration=longest,atrim=0:$END,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 audio/mix.wav
ffmpeg -y -v error -framerate 30 -i "$F/%05d.jpg" -i audio/mix.wav -t $END -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
