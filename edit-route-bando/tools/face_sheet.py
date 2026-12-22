# draw the scanned face boxes on a few sampled frames of each clip (tone-mapped) -> one sheet per clip (checks only)
import sys, json, subprocess, numpy as np
from PIL import Image, ImageDraw
prox, fj, out, k = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 4
TM = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=rgb24"
S = json.load(open(fj)); idx = np.linspace(0, len(S) - 1, k).round().astype(int)
tiles = []
for i in idx:
    t, boxes = S[i]
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', prox, '-frames:v', '1', '-vf', TM, '-f', 'rawvideo', '-'], capture_output=True)
    im = Image.frombytes('RGB', (1080, 1920), r.stdout[:1080 * 1920 * 3]); d = ImageDraw.Draw(im)
    for x, y, w, h, s in boxes:
        d.rectangle([x / 2, y / 2, (x + w) / 2, (y + h) / 2], outline=(255, 0, 0) if s >= 0.75 else (255, 255, 0), width=3)
        d.text((x / 2, y / 2 - 12), f'{s:.2f} {w}', fill=(255, 255, 0))
    d.text((10, 10), f't={t}', fill=(255, 255, 255))
    tiles.append(im.resize((540, 960)))
sh = Image.new('RGB', (545 * len(tiles), 960), 'white')
for j, im in enumerate(tiles): sh.paste(im, (j * 545, 0))
sh.save(out, quality=85)
