#!/bin/bash
# Portal Part 1 mix: SFX + music bed (beat drop on the first equation at 41.0 s). Music: quiet on the walk, OUT for the
# house/room (wind + portal hum carry the tension), back in space, full from the drop. usage: ./mix.sh FRAMES OUT.mp4
set -e; FR=$1; OUT=$2; END=49.6; DROP=41.0; OFF=$(python3 -c "print(43.58-$DROP)")
VOL="if(lt(t,6.8),0.20,if(lt(t,7.3),0.20*(7.3-t)/0.5,if(lt(t,24.4),0,if(lt(t,25.6),0.16*(t-24.4)/1.2,if(lt(t,$DROP),0.16,0.26)))))"
ffmpeg -v error -y -i audio/sfx.wav -i audio/bed1_long.wav -filter_complex \
 "[1:a]atrim=start=$OFF,asetpts=PTS-STARTPTS,volume='$VOL':eval=frame,afade=t=out:st=$(python3 -c "print($END-0.4)"):d=0.4[m];[0:a]volume=0.9[s];[s][m]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map "[a]" -ar 48000 -t $END audio/mix.wav
ffmpeg -v error -y -framerate 30 -i "$FR/%05d.jpg" -i audio/mix.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
