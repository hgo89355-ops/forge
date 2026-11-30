#!/bin/bash
# Trim a finished video to TRIM seconds (0 = keep all), then speed it up by SPEED (pitch kept). Owner 2026-11-30: Shorts at 1.05×.
# usage: tools/speed.sh IN.mp4 OUT.mp4 [SPEED=1.05] [TRIM=0]
set -e
IN=$1; OUT=$2; SP=${3:-1.05}; TR=${4:-0}
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN"); [ "$TR" != "0" ] && D=$TR
FO=$(python3 -c "print(round($D/$SP-0.12,3))")
ffmpeg -v error -y -t "$D" -i "$IN" -filter_complex "[0:v]setpts=PTS/$SP[v];[0:a]atempo=$SP,afade=t=out:st=$FO:d=0.12[a]" -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
