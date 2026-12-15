"""Mix each intro: generated clip audio (bed) + code-made SFX + temp narrator line.
usage: python3 mix.py A|B|C [video_in] [out]"""
import subprocess, sys
k = sys.argv[1]; vin = sys.argv[2]; out = sys.argv[3]
HOLD = {'A': 0.4, 'B': 0.6, 'C': 0.6}[k]          # hold last frame so the voice can finish
# (file, start_s, gain)
SFX = {
 'A': [('sfx/whoosh.wav', 1.85, 0.9)],
 'B': [('sfx/flutter.wav', 0.45, 0.6), ('sfx/thud.wav', 1.35, 1.0)],
 'C': [('sfx/heartbeat.wav', 0.0, 0.8)],
}[k]
VO = (f'vo_{k}.wav', {'A': 0.25, 'B': 0.3, 'C': 0.35}[k])
# bed: the clip's own audio. C = muffled (low-pass) like time slowing; A/B = normal, ducked under voice
bed = {'A': 'volume=1.6', 'B': 'volume=0.9', 'C': 'lowpass=f=600,lowpass=f=600,volume=6,aecho=0.8:0.6:60:0.3'}[k]
ins = ['-i', vin]; f = [f"[0:a]{bed},apad[bed]"]; labels = []
for i, (fn, t, g) in enumerate(SFX, 1):
    ins += ['-i', fn]; ms = int(t*1000)
    f.append(f"[{i}:a]volume={g},adelay={ms}|{ms},aformat=channel_layouts=stereo[s{i}]"); labels.append(f"[s{i}]")
n = len(SFX)+1; ins += ['-i', VO[0]]; ms = int(VO[1]*1000)
f.append(f"[{n}:a]aresample=48000,volume=1.6,adelay={ms}|{ms},aformat=channel_layouts=stereo,apad,asplit=2[vo][sc]")
f.append("[bed]aformat=channel_layouts=stereo[bed2]")
f.append("[bed2][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=250[bedd]")
f.append(f"[bedd]{''.join(labels)}[vo]amix=inputs={len(labels)+2}:normalize=0,alimiter=limit=0.95[a]")
f.append(f"[0:v]tpad=stop_mode=clone:stop_duration={HOLD}[v]")
cmd = ['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', ';'.join(f), '-map', '[v]', '-map', '[a]',
       '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', str(4.04+HOLD), out]
subprocess.run(cmd, check=True); print('wrote', out)
