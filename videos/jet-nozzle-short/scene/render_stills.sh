#!/bin/bash
# bash render_stills.sh <python with bpy> <scratch dir> [first|key]    full-size stills, then the words
set -e; cd "$(dirname "$0")"; F=/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf
if [ "${3:-first}" = first ]; then $1 still.py first $2/first_full.png 1080x1920 32; $1 ../../traffic-jam-short/scene/finish.py $2/first_full.png ../stills/first_frame.jpg "BENDS WITHOUT|BENDING?" "BENDING?" .075 .107 $F; fi
if [ "${3:-key}" = key ]; then $1 still.py key $2/key_full.png 1080x1920 32; $1 ../../traffic-jam-short/scene/finish.py $2/key_full.png ../stills/key_moment.jpg "3 RINGS SPIN" "SPIN" .10 .125 $F; fi
