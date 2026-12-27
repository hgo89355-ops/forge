"""Put the Short together.  python assemble.py <dir> <out.mp4> [stills]
stills mode: <dir>/<shot>.jpg with a slow push-in (a draft to judge story, timing, sound). Normal mode: <dir>/<shot>/f_####.jpg rendered frames. Run edit.py <voice> first."""
import json, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); D, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]); ST = 'stills' in sys.argv; R2 = 'step2' in sys.argv      # step2 = rough render of every 2nd frame; os.chdir(H)
E = json.load(open('build/edl.json')); F = E['fps']; inp, fl = [], []
for i, (k, n) in enumerate(E['shots']):
    if ST:
        p = f'{D}/{k}.jpg'; inp += ['-loop', '1', '-framerate', str(F), '-t', f'{n / F:.4f}', '-i', p]
        fl.append(f"[{i}:v]scale=2160:3840,zoompan=z='1+0.05*on/{n}':x='iw/2-(iw/zoom/2)':y='ih*0.42-(ih/zoom*0.42)':d=1:s=1080x1920:fps={F},setsar=1,trim=end_frame={n},setpts=PTS-STARTPTS[v{i}]")
    elif os.path.exists(f'{D}/{k}.mp4'):       # finished clips, one per shot (render_full.sh / helper.sh)
        have = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f'{D}/{k}.mp4'], capture_output=True, text=True).stdout.strip(' ,\n')); assert have == n, f'{k}: {have} frames, needs {n}'
        inp += ['-i', f'{D}/{k}.mp4']; fl.append(f'[{i}:v]scale=1080:1920:flags=lanczos,setsar=1,trim=end_frame={n},setpts=PTS-STARTPTS[v{i}]')
    elif R2:
        inp += ['-framerate', str(F / 2), '-pattern_type', 'glob', '-i', f'{D}/{k}/f_*.jpg']; fl.append(f'[{i}:v]scale=1080:1920:flags=lanczos,setsar=1,fps={F},trim=end_frame={n},setpts=PTS-STARTPTS[v{i}]')
    else:
        have = len([f for f in os.listdir(f'{D}/{k}') if f.endswith('.jpg')]); assert have >= n, f'{k}: {have} frames, needs {n}'
        inp += ['-framerate', str(F), '-i', f'{D}/{k}/f_%04d.jpg']; fl.append(f'[{i}:v]scale=1080:1920:flags=lanczos,setsar=1,trim=end_frame={n},setpts=PTS-STARTPTS[v{i}]')
m = len(E['shots']); fl.append(''.join(f'[v{i}]' for i in range(m)) + f'concat=n={m}:v=1[c];[c]subtitles=build/captions.ass[o]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inp, '-i', 'build/mix.wav', '-filter_complex', ';'.join(fl), '-map', '[o]', '-map', f'{m}:a', '-t', f"{E['end']:.3f}", '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT], check=True)
print(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=width,height,nb_frames', '-of', 'csv=p=0', OUT], capture_output=True, text=True).stdout)
got = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', OUT], capture_output=True, text=True).stdout.strip(' ,\n')); need = sum(n for k, n in E['shots'])
assert got == need, f'only {got} of {need} pictures arrived: pictures of one shot saved in different formats? (2026-12-27: posters were 4:4:4, the rest 4:2:0, and ffmpeg silently dropped half the video)'
