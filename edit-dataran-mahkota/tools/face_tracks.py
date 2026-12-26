# link per-sample face detections into tracks; keep real faces (persist + score), drop texture false alarms
# out: {clip: [[t0, t1, [[t, cx, cy, size], ...]], ...]} in pixels of the 2160x3840 frame (size = padded square side)
import sys, os, glob, json
fdir, out = sys.argv[1:3]
SKIP = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else set()   # clips with no real people (mural/sign/tea box)
res = {}
for jf in sorted(glob.glob(os.path.join(fdir, 'IMG_*.json'))):
    name = os.path.basename(jf)[:-5]
    if name in SKIP: continue
    samples = json.load(open(jf))
    tracks = []                                     # each: list of (t, cx, cy, w, h, s)
    for t, boxes in samples:
        for x, y, w, h, s in boxes:
            cx, cy = x + w / 2, y + h / 2
            best = None
            for tr in tracks:
                lt, lx, ly, lw, lh, _ = tr[-1]
                if 0 < t - lt <= 0.5 and abs(cx - lx) < 1.2 * max(w, lw) + 60 and abs(cy - ly) < 1.2 * max(h, lh) + 60 and 0.5 < w / lw < 2:
                    d = abs(cx - lx) + abs(cy - ly)
                    if best is None or d < best[0]: best = (d, tr)
            if best: best[1].append((t, cx, cy, w, h, s))
            else: tracks.append([(t, cx, cy, w, h, s)])
    keep = []
    for tr in tracks:
        ss = [p[5] for p in tr]
        if max(ss) >= 0.8 or (len(tr) >= 3 and sum(ss) / len(ss) >= 0.66):
            keep.append([round(tr[0][0] - 0.2, 2), round(tr[-1][0] + 0.2, 2), [[p[0], round(p[1]), round(p[2]), round(max(p[3], p[4]) * 1.6)] for p in tr]])
    res[name] = keep
    print(f'{name}: {len(keep)} face tracks (of {len(tracks)} raw)')
json.dump(res, open(out, 'w'))
