#!/bin/bash
# frames + voice + soft sounds -> intro_v1.mp4   (WORK has f/ vo11.wav swish.wav thump.wav)
W=${1:-/home/user/w/out/intro}; D=$(cd "$(dirname "$0")" && pwd); rm -rf $W/c
python3 $D/captions.py $W/f $W/c 24 1.1 $D/intro_words.json
ffmpeg -v error -y -framerate 24 -i $W/c/%04d.jpg -i $W/vo11.wav -i $W/swish.wav -i $W/thump.wav -filter_complex "[2]adelay=2330:all=1[a];[3]adelay=4215:all=1,volume=.55[b];[1][a][b]amix=inputs=3:normalize=0,aformat=channel_layouts=stereo[m]" -map 0:v -map "[m]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -t 5 $W/intro_v1.mp4
