"""python tools/pacing_metrics.py VIDEO [transcript.txt] — objective pace numbers for one video:
words/min (from the timed transcript), speech share, shot cuts/min (ffmpeg scene changes), mean visual change per second,
and the longest stretch with almost no visual change ("static"). Prints one JSON line."""
import json, re, subprocess, sys, numpy as np
V = sys.argv[1]; TR = sys.argv[2] if len(sys.argv) > 2 else None
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', V], capture_output=True, text=True).stdout)
out = {'video': V.split('/')[-1][:50], 'dur_s': round(dur, 1)}
if TR:
    txt = open(TR).read(); words = len(re.findall(r"[A-Za-z0-9']+", re.sub(r'\[[^\]]*\]', '', txt)))
    out.update(words=words, wpm=round(words / dur * 60), wps=round(words / dur, 2))
# scene cuts
r = subprocess.run(['ffmpeg', '-i', V, '-vf', "select='gt(scene,0.3)',showinfo", '-f', 'null', '-'], capture_output=True, text=True).stderr
cuts = [float(x) for x in re.findall(r'pts_time:([0-9.]+)', r)]
gaps = np.diff([0] + cuts + [dur])
out.update(cuts=len(cuts), cuts_per_min=round(len(cuts) / dur * 60, 1), avg_shot_s=round(float(np.mean(gaps)), 1), longest_shot_s=round(float(gaps.max()), 1))
# visual change per second: mean abs diff of 64x36 grey frames sampled at 5 fps
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', V, '-vf', 'fps=5,scale=64:36,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, 36, 64).astype(np.float32)
d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))   # per 0.2 s
per_s = d[: len(d) // 5 * 5].reshape(-1, 5).mean(1)
static = per_s < 0.6; best = run = 0
for s in static: run = run + 1 if s else 0; best = max(best, run)
out.update(motion_mean=round(float(per_s.mean()), 2), static_s_total=int(static.sum()), longest_static_s=int(best))
# speech share (voice activity from the mix: frames above -35 dB)
r = subprocess.run(['ffmpeg', '-i', V, '-af', 'silencedetect=n=-35dB:d=0.4', '-f', 'null', '-'], capture_output=True, text=True).stderr
sil = sum(float(x) for x in re.findall(r'silence_duration: ([0-9.]+)', r)); out['silence_s'] = round(sil, 1)
print(json.dumps(out))
