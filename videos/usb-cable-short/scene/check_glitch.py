"""compare the full frames with a tiny second render: a painting error shows up as an outlier.  python check_glitch.py FULL_DIR TINY_DIR"""
import subprocess, sys, numpy as np
def l(d):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', d+'/%04d.png', '-vf', 'scale=54:96:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(-1, 96, 54, 3).astype(float)
a, b = l(sys.argv[1]), l(sys.argv[2]); e = np.abs(a-b).mean((1, 2, 3)); m = np.median(e); print('frames', len(a), 'usual difference', m.round(2), 'largest', e.max().round(2), 'at', int(e.argmax()), 'glitches', [int(i) for i in np.where(e > 3*m+2)[0]], 'darkest frame', a.mean((1, 2, 3)).min().round(0), 'of 255')
