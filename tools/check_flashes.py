"""Find broken pictures (flashes) in a finished Short.  python check_flashes.py video.mp4
Lists every big jump between neighbouring frames. Each one must be a planned cut; a jump in and a jump back within a second is a flash (traffic, 2026-12-30: 9 frames with a black road)."""
import sys, subprocess, numpy as np
W, H = 90, 160; r = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H},fps=24', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(r, np.uint8).reshape(-1, H, W).astype(float); d = np.abs(np.diff(f, axis=0)).mean((1, 2)); lim = max(10, 6*np.median(d)); j = [i+1 for i in np.where(d > lim)[0]]
print(len(f), 'frames; jumps at', [(k, round(k/24, 2), round(d[k-1], 1)) for k in j]); print('POSSIBLE FLASH:', [(a, b) for a, b in zip(j, j[1:]) if b-a < 24] or 'none')
