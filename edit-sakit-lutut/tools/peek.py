# quick layout check: overlay PNGs (render.js 'times' mode) over SDR-tonemapped proxy frames, as a contact sheet
import json, subprocess, sys, os
import numpy as np
from PIL import Image
d, prox, out = sys.argv[1], sys.argv[2], sys.argv[3]
m = json.load(open(os.path.join(d, 'meta.json')))
T = m['times']; times = m['frames'] if 'frames' in m else None
ts = [float(x) for x in sys.argv[4].split(',')]
tiles = []
for k, t in enumerate(ts):
    seg = [b for b in T['broll'] if b[0] <= t < b[1]][-1]
    st = seg[3] + (t - seg[0]) * seg[4]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{st:.3f}', '-i', f'{prox}/{seg[2]}.mov', '-frames:v', '1', '-vf',
                          'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=rgb24,scale=540:960',
                          '-f', 'rawvideo', '-'], capture_output=True).stdout
    bg = Image.frombytes('RGB', (540, 960), raw).convert('RGBA')
    ov = Image.open(os.path.join(d, f't_{k:03d}.png')).convert('RGBA').resize((540, 960), Image.LANCZOS)
    bg.alpha_composite(ov); tiles.append(bg.convert('RGB'))
W = Image.new('RGB', (540 * len(tiles), 960))
for k, im in enumerate(tiles): W.paste(im, (540 * k, 0))
W.save(out, quality=88)
