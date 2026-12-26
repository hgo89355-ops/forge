"""python posters/lay.py <frames dir> <art dir> <out dir>: puts the rendered posters (clear PNGs) over finished frames."""
import glob, os, sys, numpy as np
from PIL import Image
a, b, c = sys.argv[1:4]; os.makedirs(c, exist_ok=True)
for f in sorted(glob.glob(f'{b}/f_*.png') + glob.glob(f'{b}/f_*.webp')):
    n = os.path.splitext(os.path.basename(f))[0] + '.jpg'; p = np.asarray(Image.open(f).convert('RGBA'), float) / 255; o = np.asarray(Image.open(f'{a}/{n}').convert('RGB'), float) / 255; k = p[..., 3:]
    Image.fromarray(((p[..., :3] * k + o * (1 - k)) * 255 + .5).astype(np.uint8)).save(f'{c}/{n}', quality=96, subsampling=0)
