#!/bin/bash
# final_join.sh SCIPY_PYTHON (captions use python3 with Pillow) CLIPS_DIR WORK OUT.mp4   all finished pieces + captions + voice + sounds, 1080x1920, 30 a second. Stops if a picture is missing.
set -e; P=$1; C=$2; K=$3; O=$4; D=$(cd "$(dirname "$0")" && pwd); export FPS=30; cd $D; N=$($P -c 'import timing; print(timing.N)' | tail -1); rm -rf $K; mkdir -p $K/f
ls $C/f*.mp4 | xargs -P4 -I{} sh -c 'b=$(basename {} .mp4); ffmpeg -v error -y -threads 1 -i {} -start_number $(echo ${b#f} | sed "s/^0*\(.\)/\1/") '$K'/f/%04d.png'
H=$(ls $K/f | wc -l); [ $H = $N ] && [ -f $K/f/$(printf %04d $((N-1))).png ] || { echo "pictures: $H of $N"; exit 1; }
for i in 0 1 2 3; do mkdir -p $K/i$i; done; for p in $K/f/*.png; do n=$(basename $p .png); ln -s $p $K/i$((10#$n%4))/; done
for i in 0 1 2 3; do NAMES=1 python3 captions.py $K/i$i $K/c 1080 > /dev/null & done; wait; [ $(ls $K/c | wc -l) = $N ]
$P sounds.py $K/mix.wav; ffmpeg -v error -y -framerate 30 -i $K/c/%04d.jpg -i $K/mix.wav -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart $O; ls -la $O
