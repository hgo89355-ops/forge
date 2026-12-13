#!/bin/bash
# Assemble crush Short v4: frames (FRAMES/####.jpg, 540x960) -> 1080x1920 + captions; audio = voice (starts 1.35 s)
# + code-made sfx (squeak, thud, class laugh) + music bed from the voice on. Usage: ./assemble.sh FRAMES out.mp4
set -e; cd "$(dirname "$0")"; F=$1; OUT=$2; END=12.9
ffmpeg -y -v error -i audio/voice.wav -i sfx.wav -i music.wav -filter_complex \
 "[0:a]aresample=48000,apad,atrim=0:$END[v];[1:a]aresample=48000,volume=0.7,apad,atrim=0:$END[s];[2:a]aresample=48000,volume=0.15,adelay=1300,apad,atrim=0:$END[m];[v][s][m]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 mix.wav
ffmpeg -y -v error -framerate 30 -i "$F/%04d.jpg" -i mix.wav -filter_complex \
 "[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,setsar=1,subtitles=captions.ass[v]" -map "[v]" -map 1:a -t $END \
 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
