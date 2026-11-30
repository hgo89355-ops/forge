#!/bin/bash
# Adds the music bed (ducked under the voice) to a finished video, with the bed's beat drop landing on PUNCH seconds.
# usage: tools/mix_music.sh IN.mp4 OUT.mp4 PUNCH [BED=audio/music/bed1_long.wav] [DROP=43.58] [VOL=0.22]
set -e
IN=$1; OUT=$2; PUNCH=$3; BED=${4:-audio/music/bed1_long.wav}; DROP=${5:-43.58}; VOL=${6:-0.22}
OFF=$(python3 -c "print(max(0, $DROP - $PUNCH))")
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
ffmpeg -v error -y -i "$IN" -i "$BED" -filter_complex \
 "[1:a]atrim=start=$OFF,asetpts=PTS-STARTPTS,volume=$VOL,afade=t=out:st=$(python3 -c "print($D-0.25)"):d=0.25[m];[0:a]asplit=2[v][k];[m][k]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=300[md];[v][md]amix=inputs=2:normalize=0,alimiter=limit=0.89[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t "$D" -movflags +faststart "$OUT"
echo "music offset $OFF s → drop at $PUNCH s"
