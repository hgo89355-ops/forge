#!/bin/bash
# assemble.sh PYTHON FRAMES_DIR OUT.mp4   frames (anim.py) + words and arrows + voice + sounds.  Stops if a frame is missing.
set -e; P=$1; F=$2; O=$3; D=$(cd "$(dirname "$0")" && pwd); cd $D; $P motion.py; N=$($P -c 'import motion; print(motion.N)'); H=$(ls $F/*.png | wc -l); [ $N = $H ] || { echo "frames: $H of $N"; exit 1; }
POS=$F.json $P anim.py $F.x 540x960 4 > /dev/null; rm -rf $F.words; $P overlay.py $F $F.words $F.json 720; $P sounds.py $F.wav
ffmpeg -v error -y -framerate 24 -i $F.words/%04d.jpg -i $F.wav -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $O; ls -la $O
