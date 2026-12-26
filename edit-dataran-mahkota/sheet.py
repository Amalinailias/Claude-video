# overlay frames (times mode) composited over the tone-mapped footage at those times -> contact sheet (checks only)
import json, os, subprocess, sys
from PIL import Image
tf, times, prox, out = sys.argv[1], [float(x) for x in sys.argv[2].split(',')], sys.argv[3], sys.argv[4]
m = json.load(open(os.path.join(tf, 'meta.json'))); T = m['times']
TM = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=rgb24"
def grab(clip, st, w=1080, h=1920):
    f = os.path.join(prox, clip + '.mov')
    if not os.path.exists(f): return Image.new('RGB', (w, h), (60, 60, 70))
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{st:.3f}', '-i', f, '-frames:v', '1', '-vf', TM + f',scale={w}:{h}', '-f', 'rawvideo', '-'], capture_output=True)
    if len(r.stdout) < w * h * 3: return Image.new('RGB', (w, h), (60, 60, 70))
    return Image.frombytes('RGB', (w, h), r.stdout[:w * h * 3])
tiles = []
for i, t in enumerate(times):
    bg = Image.new('RGB', (1080, 1920), (40, 40, 40))
    for t0, t1, clip, src, rate in T['broll']:
        if t0 <= t < t1: bg = grab(clip, src + (t - t0) * rate); break
    for p in T.get('pip', []):
        if p[0] <= t < p[1]:
            x, y, w, h = p[4:8]; bg.paste(grab(p[2], p[3] + t - p[0], 1080, 1920).resize((w, h)), (x, y))
    ov = Image.open(os.path.join(tf, f't_{i:03d}.png')).convert('RGBA')
    bg = bg.convert('RGBA'); bg.alpha_composite(ov.resize(bg.size))
    tiles.append(bg.convert('RGB').resize((360, 640)))
n = len(tiles); cols = min(n, 7); rows = (n + cols - 1) // cols
s = Image.new('RGB', (cols * 365, rows * 645), 'white')
for i, im in enumerate(tiles): s.paste(im, ((i % cols) * 365, (i // cols) * 645))
s.save(out, quality=85)
