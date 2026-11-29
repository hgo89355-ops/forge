#!/bin/bash
# Mix voice + SFX + music (ducked under the voice), then encode the rendered frames into the final MP4.
# usage: ./make_video.sh FRAMES_DIR OUT.mp4
set -e
FR=$1; OUT=$2
ffmpeg -v error -y -i ${VOICE:-audio/voice.wav} -i ${SFX:-audio/sfx.wav} -filter_complex \
 "[0:a]aresample=48000,volume=1.0[v];[1:a]volume=0.38[s];[v][s]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map "[a]" -ar 48000 audio/mix.wav
ffmpeg -v error -y -framerate 30 -i "$FR/%05d.jpg" -i audio/mix.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
