# track a number plate with CSRT from one hand-placed box, both directions, over a source-time range
# usage: plate_track.py <proxy.mov> <t_start> <t_end> <t_init> <x,y,w,h> <out.json> [--check out.jpg]
# out.json gets one track appended: [t0, t1, [[t, cx, cy, w, h], ...]] in 1080x1920 proxy px
import sys, os, json, subprocess, numpy as np, cv2
mov, ts, te, ti = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
box = tuple(int(v) for v in sys.argv[5].split(','))
out = sys.argv[6]
W, H, FPS = 1080, 1920, 30
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{ts:.3f}', '-i', mov, '-t', f'{te - ts + 0.05:.3f}', '-vf', f'fps={FPS}',
                      '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
times = [ts + i / FPS for i in range(len(fr))]
i0 = int(round((ti - ts) * FPS))
res = {}
def run(order):
    tr = cv2.TrackerCSRT_create(); tr.init(fr[order[0]], box)
    res[order[0]] = box
    for i in order[1:]:
        ok, b = tr.update(fr[i])
        if not ok: print('lost at', round(times[i], 3)); break
        res[i] = tuple(int(round(v)) for v in b)
run(list(range(i0, len(fr))))
run(list(range(i0, -1, -1)))
ks = [[round(times[i], 3), round(b[0] + b[2] / 2, 1), round(b[1] + b[3] / 2, 1), b[2], b[3]] for i, b in sorted(res.items())]
# smooth centres a little (CSRT jitters by a pixel or two)
a = np.array([k[1:] for k in ks], np.float32)
if len(a) > 4:
    k = np.ones(5) / 5
    for c in range(4): a[2:-2, c] = np.convolve(a[:, c], k, 'valid')
ks = [[k[0]] + [round(float(v), 1) for v in r] for k, r in zip(ks, a)]
data = json.load(open(out)) if os.path.exists(out) else {}
clip = os.path.splitext(os.path.basename(mov))[0]
data.setdefault(clip, []).append([ks[0][0] - 0.02, ks[-1][0] + 0.02, ks])
json.dump(data, open(out, 'w'))
print(clip, 'track', ks[0][0], '->', ks[-1][0], len(ks), 'frames')
if '--check' in sys.argv:
    chk = sys.argv[sys.argv.index('--check') + 1]
    sel = np.linspace(0, len(ks) - 1, 6).astype(int)
    tiles = []
    for j in sel:
        t, cx, cy, w, h = ks[j]; i = int(round((t - ts) * FPS))
        x0, y0 = int(max(0, cx - 120)), int(max(0, cy - 80))
        im = fr[i][y0:y0 + 160, x0:x0 + 240].copy()
        cv2.rectangle(im, (int(cx - w / 2 - x0), int(cy - h / 2 - y0)), (int(cx + w / 2 - x0), int(cy + h / 2 - y0)), (0, 255, 0), 1)
        im = cv2.resize(cv2.copyMakeBorder(im, 0, 160 - im.shape[0], 0, 240 - im.shape[1], cv2.BORDER_CONSTANT), (360, 240))
        cv2.putText(im, f'{t:.2f}', (4, 20), 0, 0.6, (0, 255, 255), 2); tiles.append(im)
    cv2.imwrite(chk, np.hstack(tiles))
