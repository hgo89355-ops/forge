#!/bin/bash
# assemble.sh PYTHON FRAMES_DIR OUT.mp4 [FPS]   frames + captions + voice + effects
P=$1; F=$2; O=$3; R=${4:-12}; D=$(cd "$(dirname "$0")" && pwd); rm -rf $F.cap
$P $D/captions.py $F $F.cap 720 && $P $D/sounds.py $F.wav && ffmpeg -v error -y -framerate $R -i $F.cap/%04d.jpg -i $F.wav -c:v libx264 -crf 21 -preset medium -pix_fmt yuv420p -r 24 -c:a aac -b:a 192k -movflags +faststart $O && ls -la $O
